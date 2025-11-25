import mongoose from 'mongoose'
import bcrypt from 'bcryptjs'
import validator from 'validator'

const userSchema = new mongoose.Schema({
  username: {
    type: String,
    required: [true, 'Username is required'],
    unique: true,
    trim: true,
    minlength: [3, 'Username must be at least 3 characters long'],
    maxlength: [30, 'Username must be less than 30 characters']
  },
  email: {
    type: String,
    required: [true, 'Email is required'],
    unique: true,
    lowercase: true,
    trim: true,
    validate: [validator.isEmail, 'Please provide a valid email address']
  },
  passwordHash: {
    type: String,
    required: [true, 'Password is required'],
    minlength: [6, 'Password must be at least 6 characters long'],
    select: false // Don't include password in queries by default
  },
  avatar: {
    type: String,
    default: null,
    validate: {
      validator: function(v) {
        return !v || validator.isURL(v)
      },
      message: 'Avatar must be a valid URL'
    }
  },
  refreshToken: {
    type: String,
    select: false
  },
  isActive: {
    type: Boolean,
    default: true
  },
  lastLogin: {
    type: Date,
    default: null
  }
}, {
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true }
})

// Virtual for user's books
userSchema.virtual('books', {
  ref: 'Book',
  localField: '_id',
  foreignField: 'userId'
})

// Virtual for book counts
userSchema.virtual('bookStats').get(function() {
  return {
    total: this.books?.length || 0,
    read: this.books?.filter(book => book.status === 'read').length || 0,
    reading: this.books?.filter(book => book.status === 'reading').length || 0,
    toRead: this.books?.filter(book => book.status === 'to-read').length || 0
  }
})

// Index for better performance
userSchema.index({ email: 1 })
userSchema.index({ username: 1 })

// Pre-save middleware to hash password
userSchema.pre('save', async function(next) {
  // Only hash the password if it has been modified (or is new)
  if (!this.isModified('passwordHash')) return next()

  try {
    // Hash the password with cost of 12
    const salt = await bcrypt.genSalt(12)
    this.passwordHash = await bcrypt.hash(this.passwordHash, salt)
    next()
  } catch (error) {
    next(error)
  }
})

// Instance method to check password
userSchema.methods.comparePassword = async function(candidatePassword) {
  try {
    return await bcrypt.compare(candidatePassword, this.passwordHash)
  } catch (error) {
    throw new Error('Password comparison failed')
  }
}

// Instance method to get public profile
userSchema.methods.getPublicProfile = function() {
  const userObject = this.toObject()
  delete userObject.passwordHash
  delete userObject.refreshToken
  delete userObject.__v
  return userObject
}

// Static method to find by email or username
userSchema.statics.findByEmailOrUsername = function(identifier) {
  return this.findOne({
    $or: [
      { email: identifier.toLowerCase() },
      { username: identifier }
    ]
  }).select('+passwordHash')
}

const User = mongoose.model('User', userSchema)

export default User
