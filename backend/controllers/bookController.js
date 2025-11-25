import { validationResult } from 'express-validator'
import Book from '../models/Book.js'
import { catchAsync, createError } from '../middleware/errorHandler.js'

// Get all books for the current user
export const getAllBooks = catchAsync(async (req, res, next) => {
  // Check for validation errors
  const errors = validationResult(req)
  if (!errors.isEmpty()) {
    return res.status(400).json({
      status: 'error',
      message: 'Validation failed',
      errors: errors.array()
    })
  }

  const {
    status,
    author,
    title,
    genre,
    page = 1,
    limit = 20,
    sort = 'createdAt',
    order = 'desc'
  } = req.query

  // Build filter object
  const filter = { userId: req.user.id }
  
  if (status) filter.status = status
  if (author) filter.author = new RegExp(author, 'i')
  if (title) filter.title = new RegExp(title, 'i')
  if (genre) filter.genre = new RegExp(genre, 'i')

  // Build sort object
  const sortOrder = order === 'asc' ? 1 : -1
  const sortObj = { [sort]: sortOrder }

  // Calculate pagination
  const skip = (parseInt(page) - 1) * parseInt(limit)

  // Execute query with pagination
  const books = await Book.find(filter)
    .sort(sortObj)
    .skip(skip)
    .limit(parseInt(limit))
    .lean()

  // Get total count for pagination
  const total = await Book.countDocuments(filter)
  const totalPages = Math.ceil(total / parseInt(limit))

  res.status(200).json({
    status: 'success',
    results: books.length,
    pagination: {
      page: parseInt(page),
      limit: parseInt(limit),
      total,
      totalPages,
      hasNextPage: parseInt(page) < totalPages,
      hasPrevPage: parseInt(page) > 1
    },
    data: {
      books
    }
  })
})

// Get single book
export const getBook = catchAsync(async (req, res, next) => {
  // Check for validation errors
  const errors = validationResult(req)
  if (!errors.isEmpty()) {
    return res.status(400).json({
      status: 'error',
      message: 'Validation failed',
      errors: errors.array()
    })
  }

  const book = await Book.findOne({
    _id: req.params.id,
    userId: req.user.id
  })

  if (!book) {
    return next(createError('Book not found', 404))
  }

  res.status(200).json({
    status: 'success',
    data: {
      book
    }
  })
})

// Create new book
export const createBook = catchAsync(async (req, res, next) => {
  // Check for validation errors
  const errors = validationResult(req)
  if (!errors.isEmpty()) {
    return res.status(400).json({
      status: 'error',
      message: 'Validation failed',
      errors: errors.array()
    })
  }

  // Add user ID to book data
  const bookData = {
    ...req.body,
    userId: req.user.id
  }

  // If file was uploaded, use the uploaded file URL
  // If file was uploaded, create a local URL for it
  if (req.file) {
    const baseUrl = `${req.protocol}://${req.get('host')}`
    bookData.coverImageURL = `${baseUrl}/uploads/${req.file.filename}`
  }


  // Create book
  const book = await Book.create(bookData)

  // Log the creation
  console.log(`📚 New book added by ${req.user.email}: ${book.title}`)

  res.status(201).json({
    status: 'success',
    message: 'Book created successfully',
    data: {
      book
    }
  })
})

// Update book
export const updateBook = catchAsync(async (req, res, next) => {
  // Check for validation errors
  const errors = validationResult(req)
  if (!errors.isEmpty()) {
    return res.status(400).json({
      status: 'error',
      message: 'Validation failed',
      errors: errors.array()
    })
  }

  // Find book and ensure it belongs to the current user
  const book = await Book.findOne({
    _id: req.params.id,
    userId: req.user.id
  })

  if (!book) {
    return next(createError('Book not found', 404))
  }

  // Prepare update data
  const updateData = { ...req.body }

  // If file was uploaded, use the uploaded file URL
  // If file was uploaded, create a local URL for it
  if (req.file) {
    const baseUrl = `${req.protocol}://${req.get('host')}`
    updateData.coverImageURL = `${baseUrl}/uploads/${req.file.filename}`
  }


  // Update book
  const updatedBook = await Book.findByIdAndUpdate(
    req.params.id,
    updateData,
    {
      new: true,
      runValidators: true
    }
  )

  res.status(200).json({
    status: 'success',
    message: 'Book updated successfully',
    data: {
      book: updatedBook
    }
  })
})

// Delete book
export const deleteBook = catchAsync(async (req, res, next) => {
  // Check for validation errors
  const errors = validationResult(req)
  if (!errors.isEmpty()) {
    return res.status(400).json({
      status: 'error',
      message: 'Validation failed',
      errors: errors.array()
    })
  }

  // Find and delete book (ensure it belongs to the current user)
  const book = await Book.findOneAndDelete({
    _id: req.params.id,
    userId: req.user.id
  })

  if (!book) {
    return next(createError('Book not found', 404))
  }

  // Log the deletion
  console.log(`🗑️  Book deleted by ${req.user.email}: ${book.title}`)

  res.status(200).json({
    status: 'success',
    message: 'Book deleted successfully'
  })
})

// Get book statistics for current user
export const getBookStats = catchAsync(async (req, res, next) => {
  const userId = req.user.id

  // Get basic stats
  const stats = await Book.getUserStats(userId)

  // Get genre distribution
  const genreStats = await Book.aggregate([
    { $match: { userId: req.user._id } },
    {
      $group: {
        _id: '$genre',
        count: { $sum: 1 }
      }
    },
    { $sort: { count: -1 } },
    { $limit: 10 }
  ])

  // Get reading activity over time (last 12 months)
  const oneYearAgo = new Date()
  oneYearAgo.setFullYear(oneYearAgo.getFullYear() - 1)

  const monthlyActivity = await Book.aggregate([
    {
      $match: {
        userId: req.user._id,
        createdAt: { $gte: oneYearAgo }
      }
    },
    {
      $group: {
        _id: {
          year: { $year: '$createdAt' },
          month: { $month: '$createdAt' }
        },
        count: { $sum: 1 }
      }
    },
    { $sort: { '_id.year': 1, '_id.month': 1 } }
  ])

  // Get recent activity (last 10 books)
  const recentBooks = await Book.find({ userId: req.user.id })
    .sort({ createdAt: -1 })
    .limit(10)
    .select('title author status createdAt')

  res.status(200).json({
    status: 'success',
    data: {
      stats,
      genreDistribution: genreStats,
      monthlyActivity,
      recentBooks
    }
  })
})

// Search books
export const searchBooks = catchAsync(async (req, res, next) => {
  const errors = validationResult(req)
  if (!errors.isEmpty()) {
    return res.status(400).json({
      status: 'error',
      message: 'Validation failed',
      errors: errors.array(),
    })
  }

  const { q = '', status, page = 1, limit = 20 } = req.query

  // Base filter for user
  const filter = { userId: req.user.id }

  // Add status filter if provided and not "all"
  if (status && status !== 'all') filter.status = status

  // Add text search if query present
  const searchTerm = q.trim()
  if (searchTerm.length > 0) {
    filter.$or = [
      { title: { $regex: searchTerm, $options: 'i' } },
      { author: { $regex: searchTerm, $options: 'i' } },
      { genre: { $regex: searchTerm, $options: 'i' } },
      { notes: { $regex: searchTerm, $options: 'i' } },
    ]
  }

  const skip = (parseInt(page) - 1) * parseInt(limit)

  // Fetch books
  const books = await Book.find(filter)
    .sort({ createdAt: -1 })
    .skip(skip)
    .limit(parseInt(limit))

  // Count total for pagination
  const total = await Book.countDocuments(filter)
  const totalPages = Math.ceil(total / parseInt(limit))

  res.status(200).json({
    status: 'success',
    results: books.length,
    searchTerm,
    pagination: {
      page: parseInt(page),
      limit: parseInt(limit),
      total,
      totalPages,
      hasNextPage: parseInt(page) < totalPages,
      hasPrevPage: parseInt(page) > 1,
    },
    data: { books },
  })
})


// Upload cover image for existing book
export const uploadBookCover = catchAsync(async (req, res, next) => {
  // Check for validation errors
  const errors = validationResult(req)
  if (!errors.isEmpty()) {
    return res.status(400).json({
      status: 'error',
      message: 'Validation failed',
      errors: errors.array()
    })
  }

  if (!req.file) {
    return next(createError('No image file uploaded', 400))
  }

  // Find book and ensure it belongs to the current user
  const book = await Book.findOne({
    _id: req.params.id,
    userId: req.user.id
  })

  if (!book) {
    return next(createError('Book not found', 404))
  }

  // Generate full local URL
  const baseUrl = `${req.protocol}://${req.get('host')}`
  book.coverImageURL = `${baseUrl}/uploads/${req.file.filename}`
  await book.save()


  res.status(200).json({
    status: 'success',
    message: 'Cover image uploaded successfully',
    data: {
      book,
      coverImageURL: book.coverImageURL
    }
  })
})
