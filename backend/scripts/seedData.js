import mongoose from 'mongoose'
import bcrypt from 'bcryptjs'
import dotenv from 'dotenv'
import User from '../models/User.js'
import Book from '../models/Book.js'

// Load environment variables
dotenv.config()

// Sample data
const sampleUsers = [
  {
    username: 'demo_user',
    email: 'demo@example.com',
    passwordHash: 'password123',
    avatar: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=400&h=400&fit=crop&crop=face'
  },
  {
    username: 'book_lover',
    email: 'booklover@example.com',
    passwordHash: 'reading123',
    avatar: 'https://images.unsplash.com/photo-1494790108755-2616b612b1e?w=400&h=400&fit=crop&crop=face'
  }
]

const sampleBooks = [
  {
    title: 'The Midnight Library',
    author: 'Matt Haig',
    genre: 'Fiction',
    status: 'read',
    coverImageURL: 'https://images.unsplash.com/photo-1544947950-fa07a98d237f?w=400&h=600&fit=crop',
    rating: 5,
    notes: 'Amazing book about parallel lives and choices.',
    pageCount: 288
  },
  {
    title: 'Atomic Habits',
    author: 'James Clear',
    genre: 'Self-Help',
    status: 'reading',
    coverImageURL: 'https://images.unsplash.com/photo-1589829085413-56de8ae18c73?w=400&h=600&fit=crop',
    notes: 'Great insights on building good habits.',
    pageCount: 320
  },
  {
    title: 'The Seven Husbands of Evelyn Hugo',
    author: 'Taylor Jenkins Reid',
    genre: 'Fiction',
    status: 'to-read',
    coverImageURL: 'https://images.unsplash.com/photo-1481627834876-b7833e8f5570?w=400&h=600&fit=crop',
    pageCount: 400
  },
  {
    title: 'Educated',
    author: 'Tara Westover',
    genre: 'Memoir',
    status: 'read',
    coverImageURL: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=400&h=600&fit=crop',
    rating: 5,
    pageCount: 334
  },
  {
    title: 'The Psychology of Money',
    author: 'Morgan Housel',
    genre: 'Business',
    status: 'to-read',
    coverImageURL: 'https://images.unsplash.com/photo-1554224155-6726b3ff858f?w=400&h=600&fit=crop',
    pageCount: 256
  },
  {
    title: 'Dune',
    author: 'Frank Herbert',
    genre: 'Sci-Fi',
    status: 'reading',
    coverImageURL: 'https://images.unsplash.com/photo-1518709268805-4e9042af2176?w=400&h=600&fit=crop',
    pageCount: 688
  }
]

const connectDB = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI)
    console.log('✅ MongoDB Connected for seeding')
  } catch (error) {
    console.error('❌ MongoDB connection error:', error.message)
    process.exit(1)
  }
}

const seedData = async () => {
  try {
    console.log('🌱 Starting data seeding...')

    // Clear existing data
    await User.deleteMany({})
    await Book.deleteMany({})
    console.log('🗑️  Cleared existing data')

    // Create users
    const createdUsers = []
    for (const userData of sampleUsers) {
      const hashedPassword = await bcrypt.hash(userData.passwordHash, 12)
      const user = await User.create({
        ...userData,
        passwordHash: hashedPassword
      })
      createdUsers.push(user)
      console.log(`👤 Created user: ${user.email}`)
    }

    // Create books for first user
    const firstUser = createdUsers[0]
    for (const bookData of sampleBooks) {
      await Book.create({
        ...bookData,
        userId: firstUser._id
      })
      console.log(`📚 Created book: ${bookData.title}`)
    }

    // Create a few books for second user
    const secondUser = createdUsers[1]
    const secondUserBooks = sampleBooks.slice(0, 3)
    for (const bookData of secondUserBooks) {
      await Book.create({
        ...bookData,
        userId: secondUser._id,
        status: 'read'
      })
      console.log(`📚 Created book for second user: ${bookData.title}`)
    }

    console.log('✅ Data seeding completed successfully!')
    console.log(`👥 Created ${createdUsers.length} users`)
    console.log(`📚 Created ${sampleBooks.length + secondUserBooks.length} books`)
    console.log('\n📋 Demo Credentials:')
    console.log('Email: demo@example.com')
    console.log('Password: password123')
    console.log('\nEmail: booklover@example.com')
    console.log('Password: reading123')

  } catch (error) {
    console.error('❌ Error seeding data:', error)
  } finally {
    await mongoose.connection.close()
    console.log('🔌 Database connection closed')
    process.exit(0)
  }
}

// Connect to database and seed data
connectDB().then(() => {
  seedData()
})
