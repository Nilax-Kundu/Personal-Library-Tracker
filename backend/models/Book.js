import mongoose from 'mongoose'
import validator from 'validator'

const bookSchema = new mongoose.Schema({
  title: {
    type: String,
    required: [true, 'Book title is required'],
    trim: true,
    maxlength: [200, 'Title must be less than 200 characters']
  },
  author: {
    type: String,
    required: [true, 'Author is required'],
    trim: true,
    maxlength: [100, 'Author name must be less than 100 characters']
  },
  genre: {
    type: String,
    trim: true,
    maxlength: [50, 'Genre must be less than 50 characters'],
    default: 'Other'
  },
  status: {
    type: String,
    required: [true, 'Reading status is required'],
    enum: {
      values: ['to-read', 'reading', 'read'],
      message: 'Status must be either: to-read, reading, or read'
    },
    default: 'to-read'
  },
  coverImageURL: {
    type: String,
    default: null,
    validate: {
      validator: function(v) {
        return (
          !v ||
          /^https?:\/\/.+/i.test(v)
        )
      },
      message: 'Cover image must be a valid URL string'
    }
  },
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: [true, 'User ID is required'],
    index: true
  },
  dateStarted: {
    type: Date,
    default: null
  },
  dateFinished: {
    type: Date,
    default: null
  },
  rating: {
    type: Number,
    min: [1, 'Rating must be at least 1'],
    max: [5, 'Rating must be at most 5'],
    default: null
  },
  notes: {
    type: String,
    maxlength: [1000, 'Notes must be less than 1000 characters'],
    default: ''
  },
  isbn: {
    type: String,
    trim: true,
    validate: {
      validator: function(v) {
        return !v || /^(?:ISBN(?:-1[03])?:? )?(?=[0-9X]{10}$|(?=(?:[0-9]+[- ]){3})[- 0-9X]{13}$|97[89][0-9]{10}$|(?=(?:[0-9]+[- ]){4})[- 0-9]{17}$)(?:97[89][- ]?)?[0-9]{1,5}[- ]?[0-9]+[- ]?[0-9]+[- ]?[0-9X]$/.test(v)
      },
      message: 'Please provide a valid ISBN'
    }
  },
  pageCount: {
    type: Number,
    min: [1, 'Page count must be at least 1'],
    default: null
  }
}, {
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true }
})

// Compound index for better query performance
bookSchema.index({ userId: 1, status: 1 })
bookSchema.index({ userId: 1, createdAt: -1 })
bookSchema.index({ userId: 1, title: 'text', author: 'text' })

// Virtual for reading duration (if applicable)
bookSchema.virtual('readingDuration').get(function() {
  if (this.dateStarted && this.dateFinished) {
    const diffTime = Math.abs(this.dateFinished - this.dateStarted)
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24))
    return diffDays
  }
  return null
})

// Pre-save middleware to automatically set dates based on status
bookSchema.pre('save', function(next) {
  const now = new Date()
  
  // If status changed to 'reading' and no start date, set it
  if (this.status === 'reading' && !this.dateStarted && this.isModified('status')) {
    this.dateStarted = now
    this.dateFinished = null // Clear finish date if moving back to reading
  }
  
  // If status changed to 'read' and no finish date, set it
  if (this.status === 'read' && !this.dateFinished && this.isModified('status')) {
    this.dateFinished = now
    // Set start date if not already set
    if (!this.dateStarted) {
      this.dateStarted = now
    }
  }
  
  // If status changed to 'to-read', clear dates
  if (this.status === 'to-read' && this.isModified('status')) {
    this.dateStarted = null
    this.dateFinished = null
  }
  
  next()
})

// Static method to get user's book statistics
bookSchema.statics.getUserStats = async function(userId) {
  const stats = await this.aggregate([
    { $match: { userId: new mongoose.Types.ObjectId(userId) } },
    {
      $group: {
        _id: '$status',
        count: { $sum: 1 }
      }
    }
  ])
  
  const result = {
    total: 0,
    'to-read': 0,
    'reading': 0,
    'read': 0
  }
  
  stats.forEach(stat => {
    result[stat._id] = stat.count
    result.total += stat.count
  })
  
  return result
}

// Static method to search books for a user
bookSchema.statics.searchUserBooks = function(userId, searchTerm) {
  return this.find({
    userId,
    $or: [
      { title: { $regex: searchTerm, $options: 'i' } },
      { author: { $regex: searchTerm, $options: 'i' } },
      { genre: { $regex: searchTerm, $options: 'i' } }
    ]
  }).sort({ createdAt: -1 })
}

const Book = mongoose.model('Book', bookSchema)

export default Book
