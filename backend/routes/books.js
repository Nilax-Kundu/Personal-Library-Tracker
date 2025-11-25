import express from 'express'
import { body, query, param } from 'express-validator'
import {
  getAllBooks,
  getBook,
  createBook,
  updateBook,
  deleteBook,
  getBookStats,
  searchBooks,
  uploadBookCover
} from '../controllers/bookController.js'
import { protect } from '../middleware/auth.js'
import { uploadSingle } from '../middleware/upload.js'

const router = express.Router()

// All routes are protected
router.use(protect)

// Validation rules
const createBookValidation = [
  body('title')
    .trim()
    .notEmpty()
    .withMessage('Book title is required')
    .isLength({ max: 200 })
    .withMessage('Title must be less than 200 characters'),
  
  body('author')
    .trim()
    .notEmpty()
    .withMessage('Author is required')
    .isLength({ max: 100 })
    .withMessage('Author name must be less than 100 characters'),
  
  body('genre')
    .optional()
    .trim()
    .isLength({ max: 50 })
    .withMessage('Genre must be less than 50 characters'),
  
  body('status')
    .optional()
    .isIn(['to-read', 'reading', 'read'])
    .withMessage('Status must be: to-read, reading, or read'),
  
    //Temporart\y local image handling
  body('coverImageURL')
    .optional(),
  
  body('rating')
    .optional()
    .isInt({ min: 1, max: 5 })
    .withMessage('Rating must be between 1 and 5'),
  
  body('pageCount')
    .optional()
    .isInt({ min: 1 })
    .withMessage('Page count must be a positive number'),
  
  body('isbn')
    .optional()
    .trim()
    .matches(/^(?:ISBN(?:-1[03])?:? )?(?=[0-9X]{10}$|(?=(?:[0-9]+[- ]){3})[- 0-9X]{13}$|97[89][0-9]{10}$|(?=(?:[0-9]+[- ]){4})[- 0-9]{17}$)(?:97[89][- ]?)?[0-9]{1,5}[- ]?[0-9]+[- ]?[0-9]+[- ]?[0-9X]$/)
    .withMessage('Please provide a valid ISBN'),
  
  body('notes')
    .optional()
    .trim()
    .isLength({ max: 1000 })
    .withMessage('Notes must be less than 1000 characters')
]

const updateBookValidation = [
  body('title')
    .optional()
    .trim()
    .notEmpty()
    .withMessage('Book title cannot be empty')
    .isLength({ max: 200 })
    .withMessage('Title must be less than 200 characters'),
  
  body('author')
    .optional()
    .trim()
    .notEmpty()
    .withMessage('Author cannot be empty')
    .isLength({ max: 100 })
    .withMessage('Author name must be less than 100 characters'),
  
  body('genre')
    .optional()
    .trim()
    .isLength({ max: 50 })
    .withMessage('Genre must be less than 50 characters'),
  
  body('status')
    .optional()
    .isIn(['to-read', 'reading', 'read'])
    .withMessage('Status must be: to-read, reading, or read'),
  
    //Temporary local image handling (no URL validation needed)
  body('coverImageURL')
    .optional(),
  
  body('rating')
    .optional()
    .isInt({ min: 1, max: 5 })
    .withMessage('Rating must be between 1 and 5'),
  
  body('pageCount')
    .optional()
    .isInt({ min: 1 })
    .withMessage('Page count must be a positive number'),
  
  body('isbn')
    .optional()
    .trim()
    .matches(/^(?:ISBN(?:-1[03])?:? )?(?=[0-9X]{10}$|(?=(?:[0-9]+[- ]){3})[- 0-9X]{13}$|97[89][0-9]{10}$|(?=(?:[0-9]+[- ]){4})[- 0-9]{17}$)(?:97[89][- ]?)?[0-9]{1,5}[- ]?[0-9]+[- ]?[0-9]+[- ]?[0-9X]$/)
    .withMessage('Please provide a valid ISBN'),
  
  body('notes')
    .optional()
    .trim()
    .isLength({ max: 1000 })
    .withMessage('Notes must be less than 1000 characters')
]

const queryValidation = [
  query('status')
    .optional()
    .isIn(['to-read', 'reading', 'read'])
    .withMessage('Status must be: to-read, reading, or read'),
  
  query('author')
    .optional()
    .trim()
    .isLength({ min: 1 })
    .withMessage('Author query cannot be empty'),
  
  query('title')
    .optional()
    .trim()
    .isLength({ min: 1 })
    .withMessage('Title query cannot be empty'),
  
  query('genre')
    .optional()
    .trim()
    .isLength({ min: 1 })
    .withMessage('Genre query cannot be empty'),
  
  query('page')
    .optional()
    .isInt({ min: 1 })
    .withMessage('Page must be a positive number'),
  
  query('limit')
    .optional()
    .isInt({ min: 1, max: 100 })
    .withMessage('Limit must be between 1 and 100'),
  
  query('sort')
    .optional()
    .isIn(['title', 'author', 'createdAt', 'updatedAt', 'status', 'rating'])
    .withMessage('Sort field must be: title, author, createdAt, updatedAt, status, or rating'),
  
  query('order')
    .optional()
    .isIn(['asc', 'desc'])
    .withMessage('Order must be: asc or desc')
]

const paramValidation = [
  param('id')
    .isMongoId()
    .withMessage('Invalid book ID')
]

// Routes
router.get('/', queryValidation, getAllBooks)
router.get('/stats', getBookStats)
router.get('/search', queryValidation, searchBooks)
router.post('/', uploadSingle('coverImage'), createBookValidation, createBook)

router.get('/:id', paramValidation, getBook)
router.put('/:id', paramValidation, uploadSingle('coverImage'), updateBookValidation, updateBook)
router.delete('/:id', paramValidation, deleteBook)
            
// Upload cover image for existing book
router.post('/:id/upload-cover', paramValidation, uploadSingle('coverImage'), uploadBookCover)

export default router
