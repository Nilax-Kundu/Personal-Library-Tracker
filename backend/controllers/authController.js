import { validationResult } from 'express-validator'
import User from '../models/User.js'
import { createSendToken, signToken } from '../middleware/auth.js'
import { catchAsync, createError } from '../middleware/errorHandler.js'

// Register new user
export const register = catchAsync(async (req, res, next) => {
  // Check for validation errors
  const errors = validationResult(req)
  if (!errors.isEmpty()) {
    return res.status(400).json({
      status: 'error',
      message: 'Validation failed',
      errors: errors.array()
    })
  }

  const { username, email, password } = req.body

  // Check if user already exists
  const existingUser = await User.findOne({
    $or: [{ email }, { username }]
  })

  if (existingUser) {
    const field = existingUser.email === email ? 'email' : 'username'
    return next(createError(`User with this ${field} already exists`, 400))
  }

  // Create new user
  const newUser = await User.create({
    username,
    email,
    passwordHash: password // Will be hashed by pre-save middleware
  })

  // Log the registration
  console.log(`✅ New user registered: ${newUser.email}`)

  // Send token response
  createSendToken(newUser, 201, res, 'User registered successfully')
})

// Login user
export const login = catchAsync(async (req, res, next) => {
  // Check for validation errors
  const errors = validationResult(req)
  if (!errors.isEmpty()) {
    return res.status(400).json({
      status: 'error',
      message: 'Validation failed',
      errors: errors.array()
    })
  }

  const { email, password } = req.body

  // Find user by email and include password for comparison
  const user = await User.findByEmailOrUsername(email)

  // Check if user exists and password is correct
  if (!user || !(await user.comparePassword(password))) {
    return next(createError('Incorrect email or password', 401))
  }

  // Check if user is active
  if (!user.isActive) {
    return next(createError('Your account has been deactivated', 401))
  }

  // Update last login
  user.lastLogin = new Date()
  await user.save({ validateBeforeSave: false })

  // Log the login
  console.log(`🔐 User logged in: ${user.email}`)

  // Send token response
  createSendToken(user, 200, res, 'Logged in successfully')
})

// Logout user
export const logout = catchAsync(async (req, res, next) => {
  // Clear refresh token from database
  await User.findByIdAndUpdate(req.user.id, { refreshToken: null })

  // Clear refresh token cookie
  res.cookie('refreshToken', '', {
    expires: new Date(Date.now() + 10 * 1000),
    httpOnly: true
  })

  res.status(200).json({
    status: 'success',
    message: 'Logged out successfully'
  })
})

// Get current user profile
export const getProfile = catchAsync(async (req, res, next) => {
  // User is available from protect middleware
  const user = await User.findById(req.user.id).populate({
    path: 'books',
    select: 'title author status createdAt'
  })

  res.status(200).json({
    status: 'success',
    data: {
      user: user.getPublicProfile()
    }
  })
})

// Update user profile
export const updateProfile = catchAsync(async (req, res, next) => {
  // Check for validation errors
  const errors = validationResult(req)
  if (!errors.isEmpty()) {
    return res.status(400).json({
      status: 'error',
      message: 'Validation failed',
      errors: errors.array()
    })
  }

  const { username, email, avatar } = req.body

  // Build update object
  const updateData = {}
  if (username) updateData.username = username
  if (email) updateData.email = email
  if (avatar) updateData.avatar = avatar

  // If file was uploaded, use the uploaded file URL
  if (req.fileUrl) {
    updateData.avatar = req.fileUrl
  }

  // Check if email or username already exists (if being updated)
  if (email || username) {
    const existingUser = await User.findOne({
      $and: [
        { _id: { $ne: req.user.id } },
        {
          $or: [
            ...(email ? [{ email }] : []),
            ...(username ? [{ username }] : [])
          ]
        }
      ]
    })

    if (existingUser) {
      const field = existingUser.email === email ? 'email' : 'username'
      return next(createError(`User with this ${field} already exists`, 400))
    }
  }

  // Update user
  const updatedUser = await User.findByIdAndUpdate(
    req.user.id,
    updateData,
    {
      new: true,
      runValidators: true
    }
  )

  res.status(200).json({
    status: 'success',
    message: 'Profile updated successfully',
    data: {
      user: updatedUser.getPublicProfile()
    }
  })
})

// Change password
export const changePassword = catchAsync(async (req, res, next) => {
  // Check for validation errors
  const errors = validationResult(req)
  if (!errors.isEmpty()) {
    return res.status(400).json({
      status: 'error',
      message: 'Validation failed',
      errors: errors.array()
    })
  }

  const { currentPassword, newPassword } = req.body

  // Get user with password
  const user = await User.findById(req.user.id).select('+passwordHash')

  // Check if current password is correct
  if (!(await user.comparePassword(currentPassword))) {
    return next(createError('Your current password is incorrect', 400))
  }

  // Update password
  user.passwordHash = newPassword
  await user.save()

  res.status(200).json({
    status: 'success',
    message: 'Password changed successfully'
  })
})

// Refresh token
export const refreshToken = catchAsync(async (req, res, next) => {
  const user = req.user // Available from verifyRefreshToken middleware

  // Generate new access token
  const token = signToken(user._id)

  res.status(200).json({
    status: 'success',
    message: 'Token refreshed successfully',
    token
  })
})
