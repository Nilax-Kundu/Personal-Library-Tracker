# Personal Library Tracker - Backend API

A complete Node.js + Express + MongoDB backend for tracking personal book collections with authentication, file uploads, and comprehensive book management.

## 🚀 Features

- **Authentication & Security**
  - JWT-based authentication with refresh tokens
  - bcrypt password hashing
  - Rate limiting and helmet security
  - Input validation and sanitisation

- **Book Management**
  - CRUD operations for books
  - Image upload for book covers
  - Search and filtering capabilities
  - Reading statistics and analytics

- **Database**
  - MongoDB with Mongoose ODM
  - Comprehensive schemas with validation
  - Indexing for optimal performance

## 📋 Prerequisites

- Node.js (v16 or higher)
- MongoDB (local or Atlas)
- npm or yarn

## 🛠️ Installation

1. **Clone and navigate to backend directory**
   ```bash
   cd backend
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Environment Setup**
   - Copy `.env` file and update the values:
   ```bash
   cp .env .env.local
   ```
   - Update the following variables:
     - `MONGO_URI`: Your MongoDB connection string
     - `JWT_SECRET`: A secure random string (32+ characters)
     - `JWT_REFRESH_SECRET`: Another secure random string

4. **Create uploads directory**
   ```bash
   mkdir uploads
   ```

## 🚀 Running the Application

### Development Mode
```bash
npm run dev
```

### Production Mode
```bash
npm start
```

### Seed Sample Data
```bash
npm run seed
```

The API will be available at `http://localhost:5000`

## 📊 API Endpoints

### Authentication
```
POST   /api/auth/register      # Register new user
POST   /api/auth/login         # Login user
POST   /api/auth/logout        # Logout user
GET    /api/auth/profile       # Get user profile
PUT    /api/auth/profile       # Update user profile
PUT    /api/auth/change-password # Change password
POST   /api/auth/refresh-token # Refresh access token
```

### Books (Protected Routes)
```
GET    /api/books              # Get all user's books
POST   /api/books              # Create new book
GET    /api/books/:id          # Get specific book
PUT    /api/books/:id          # Update book
DELETE /api/books/:id          # Delete book
GET    /api/books/stats        # Get reading statistics
GET    /api/books/search       # Search books
POST   /api/books/:id/upload-cover # Upload book cover
```

### Query Parameters for GET /api/books
- `status`: Filter by reading status (to-read, reading, read)
- `author`: Filter by author name
- `title`: Filter by book title
- `genre`: Filter by genre
- `page`: Page number for pagination
- `limit`: Items per page (max 100)
- `sort`: Sort field (title, author, createdAt, updatedAt, status, rating)
- `order`: Sort order (asc, desc)

## 📁 Project Structure

```
backend/
├── config/
│   └── database.js          # MongoDB connection
├── controllers/
│   ├── authController.js    # Authentication logic
│   └── bookController.js    # Book management logic
├── middleware/
│   ├── auth.js             # JWT authentication
│   ├── errorHandler.js     # Error handling
│   └── upload.js           # File upload handling
├── models/
│   ├── User.js             # User schema
│   └── Book.js             # Book schema
├── routes/
│   ├── auth.js             # Auth routes
│   └── books.js            # Book routes
├── scripts/
│   └── seedData.js         # Database seeding
├── uploads/                # File storage directory
├── .env                    # Environment variables
├── server.js              # Application entry point
└── README.md
```

## 🔒 Security Features

- **Password Security**: bcrypt hashing with salt rounds
- **JWT Tokens**: Access tokens with refresh token rotation
- **Input Validation**: Comprehensive validation using express-validator
- **Rate Limiting**: Prevents brute force attacks
- **CORS Configuration**: Configurable cross-origin resource sharing
- **Helmet**: Security headers middleware
- **File Upload Security**: Type validation and size limits

## 📊 Database Schemas

### User Schema
```javascript
{
  username: String (unique, 3-30 chars)
  email: String (unique, valid email)
  passwordHash: String (bcrypt hashed)
  avatar: String (URL, optional)
  isActive: Boolean
  lastLogin: Date
  timestamps: true
}
```

### Book Schema
```javascript
{
  title: String (required, max 200 chars)
  author: String (required, max 100 chars)
  genre: String (optional, max 50 chars)
  status: Enum ['to-read', 'reading', 'read']
  coverImageURL: String (URL, optional)
  userId: ObjectId (ref to User)
  dateStarted: Date
  dateFinished: Date
  rating: Number (1-5)
  notes: String (max 1000 chars)
  isbn: String (validated ISBN format)
  pageCount: Number
  timestamps: true
}
```

## 🧪 Testing the API

### Using the Seeded Demo Data
After running `npm run seed`, you can use these credentials:

**Demo User 1:**
- Email: `demo@example.com`
- Password: `password123`

**Demo User 2:**
- Email: `booklover@example.com`
- Password: `reading123`

### Example API Calls

**Register a new user:**
```bash
curl -X POST http://localhost:5000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{"username":"testuser","email":"test@example.com","password":"Password123"}'
```

**Login:**
```bash
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"demo@example.com","password":"password123"}'
```

**Get books (replace TOKEN with your JWT):**
```bash
curl -X GET http://localhost:5000/api/books \
  -H "Authorization: Bearer YOUR_JWT_TOKEN"
```

## 🔧 Configuration

### Environment Variables
- `PORT`: Server port (default: 5000)
- `NODE_ENV`: Environment (development/production)
- `MONGO_URI`: MongoDB connection string
- `JWT_SECRET`: JWT signing secret
- `JWT_EXPIRE`: JWT expiration time
- `JWT_REFRESH_SECRET`: Refresh token secret
- `JWT_REFRESH_EXPIRE`: Refresh token expiration
- `MAX_FILE_SIZE`: Maximum upload file size
- `CLIENT_URL`: Frontend URL for CORS

### MongoDB Setup
1. **Local MongoDB**: Install and start MongoDB locally
2. **MongoDB Atlas**: Create a cluster and get connection string
3. **Update MONGO_URI** in your `.env` file

## 🚀 Deployment

### Production Considerations
1. **Environment Variables**: Set all production environment variables
2. **File Storage**: Consider using cloud storage (AWS S3, Cloudinary) instead of local storage
3. **Database**: Use MongoDB Atlas or a production MongoDB instance
4. **Reverse Proxy**: Use nginx or similar for production
5. **SSL/HTTPS**: Enable HTTPS in production
6. **Monitoring**: Add logging and monitoring solutions

### Docker Deployment (Optional)
```dockerfile
FROM node:18-alpine
WORKDIR /app
COPY package*.json ./
RUN npm install
COPY . .
EXPOSE 5000
CMD ["npm", "start"]
```

## 📝 API Response Format

### Success Response
```json
{
  "status": "success",
  "message": "Operation completed successfully",
  "data": {
    "user": {...},
    "books": [...]
  }
}
```

### Error Response
```json
{
  "status": "error",
  "message": "Error description",
  "errors": [...]
}
```

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

## 📄 License

This project is licensed under the MIT License.
