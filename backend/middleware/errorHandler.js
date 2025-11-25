import mongoose from 'mongoose'

// Development error response
const sendErrorDev = (err, res) => {
  res.status(err.statusCode).json({
    status: err.status,
    error: err,
    message: err.message,
    stack: err.stack
  })
}

// Production error response
const sendErrorProd = (err, res) => {
  // Operational, trusted error: send message to client
  if (err.isOperational) {
    res.status(err.statusCode).json({
      status: err.status,
      message: err.message
    })
  } else {
    // Programming or other unknown error: don't leak error details
    console.error('ERROR 💥', err)
    
    res.status(500).json({
      status: 'error',
      message: 'Something went wrong!'
    })
  }
}

// Handle MongoDB CastError
const handleCastErrorDB = (err) => {
  const message = `Invalid ${err.path}: ${err.value}`
  return createAppError(message, 400)
}

// Handle MongoDB duplicate fields
const handleDuplicateFieldsDB = (err) => {
  const value = err.message.match(/(["'])(\\?.)*?\1/)[0]
  const message = `Duplicate field value: ${value}. Please use another value!`
  return createAppError(message, 400)
}

// Handle MongoDB validation errors
const handleValidationErrorDB = (err) => {
  const errors = Object.values(err.errors).map(el => el.message)
  const message = `Invalid input data. ${errors.join('. ')}`
  return createAppError(message, 400)
}

// Handle JWT errors
const handleJWTError = () =>
  createAppError('Invalid token. Please log in again!', 401)

const handleJWTExpiredError = () =>
  createAppError('Your token has expired! Please log in again.', 401)

// Create AppError class
class AppError extends Error {
  constructor(message, statusCode) {
    super(message)
    
    this.statusCode = statusCode
    this.status = `${statusCode}`.startsWith('4') ? 'fail' : 'error'
    this.isOperational = true
    
    Error.captureStackTrace(this, this.constructor)
  }
}

const createAppError = (message, statusCode) => new AppError(message, statusCode)

// Global error handling middleware
export const errorHandler = (err, req, res, next) => {
  err.statusCode = err.statusCode || 500
  err.status = err.status || 'error'

  if (process.env.NODE_ENV === 'development') {
    sendErrorDev(err, res)
  } else {
    let error = { ...err }
    error.message = err.message

    // Handle specific types of errors
    if (err instanceof mongoose.Error.CastError) error = handleCastErrorDB(error)
    if (err.code === 11000) error = handleDuplicateFieldsDB(error)
    if (err instanceof mongoose.Error.ValidationError) error = handleValidationErrorDB(error)
    if (err.name === 'JsonWebTokenError') error = handleJWTError()
    if (err.name === 'TokenExpiredError') error = handleJWTExpiredError()

    sendErrorProd(error, res)
  }
}

// Async error handling wrapper
export const catchAsync = (fn) => {
  return (req, res, next) => {
    fn(req, res, next).catch(next)
  }
}

// Create custom error
export const createError = createAppError

export default AppError
