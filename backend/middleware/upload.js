import multer from 'multer'
import path from 'path'
import fs from 'fs'
import { fileURLToPath } from 'url'

const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)

// Ensure uploads directory exists
const uploadsDir = path.join(__dirname, '../uploads')
if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir, { recursive: true })
}

// Configure multer for local storage
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, uploadsDir)
  },
  filename: (req, file, cb) => {
    // Create unique filename: userId_timestamp_originalname
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9)
    const extension = path.extname(file.originalname)
    const filename = `${req.user.id}_${uniqueSuffix}${extension}`
    cb(null, filename)
  }
})

// File filter function
const fileFilter = (req, file, cb) => {
  // Check if file is an image
  if (file.mimetype.startsWith('image/')) {
    cb(null, true)
  } else {
    cb(new Error('Not an image! Please upload only images.'), false)
  }
}

// Configure multer
const upload = multer({
  storage,
  fileFilter,
  limits: {
    fileSize: parseInt(process.env.MAX_FILE_SIZE) || 5 * 1024 * 1024, // 5MB default
    files: 1 // Only allow 1 file at a time
  }
})

// Middleware for single file upload
export const uploadSingle = (fieldName) => {
  return (req, res, next) => {
    const uploadMiddleware = upload.single(fieldName)
    
    uploadMiddleware(req, res, (err) => {
      if (err instanceof multer.MulterError) {
        if (err.code === 'LIMIT_FILE_SIZE') {
          return res.status(400).json({
            status: 'error',
            message: 'File too large. Maximum size is 5MB.'
          })
        }
        if (err.code === 'LIMIT_FILE_COUNT') {
          return res.status(400).json({
            status: 'error',
            message: 'Too many files. Only 1 file is allowed.'
          })
        }
        return res.status(400).json({
          status: 'error',
          message: `Upload error: ${err.message}`
        })
      } else if (err) {
        return res.status(400).json({
          status: 'error',
          message: err.message
        })
      }
      
      // Add file URL to request if file was uploaded
      if (req.file) {
        req.fileUrl = `${req.protocol}://${req.get('host')}/uploads/${req.file.filename}`
      }
      
      next()
    })
  }
}

// Middleware for multiple file upload (if needed)
export const uploadMultiple = (fieldName, maxCount = 5) => {
  return upload.array(fieldName, maxCount)
}

// Helper function to delete uploaded file
export const deleteFile = (filename) => {
  try {
    const filePath = path.join(uploadsDir, filename)
    if (fs.existsSync(filePath)) {
      fs.unlinkSync(filePath)
      return true
    }
    return false
  } catch (error) {
    console.error('Error deleting file:', error)
    return false
  }
}

// Helper function to get file URL
export const getFileUrl = (req, filename) => {
  return `${req.protocol}://${req.get('host')}/uploads/${filename}`
}

// Cleanup middleware to delete file if request fails
export const cleanupOnError = (req, res, next) => {
  const originalSend = res.send
  
  res.send = function(data) {
    // If error response and file was uploaded, delete it
    if (res.statusCode >= 400 && req.file) {
      deleteFile(req.file.filename)
    }
    originalSend.call(this, data)
  }
  
  next()
}

export default upload
