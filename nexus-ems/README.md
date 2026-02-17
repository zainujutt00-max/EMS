# Nexus EMS - Production-Ready MERN Stack Project

A complete, production-ready Employee Management System built with the MERN stack (MongoDB, Express, React, Node.js).

## 📁 Project Structure

```
nexus-ems/
├── frontend/          # React frontend application
│   ├── src/
│   │   ├── pages/    # React pages (Login, Register, Dashboard)
│   │   ├── context/  # React Context (AuthContext)
│   │   ├── services/ # API service layer (Axios)
│   │   └── App.jsx   # Main app component
│   ├── package.json
│   └── vite.config.js
│
└── backend/          # Node.js + Express backend API
    ├── config/       # Database configuration
    ├── controllers/  # Route controllers
    ├── middleware/   # Custom middleware (auth, error handling)
    ├── models/       # Mongoose models
    ├── routes/       # API routes
    ├── utils/        # Utility functions
    ├── server.js     # Express server entry point
    └── package.json
```

## 🚀 Quick Start

### Prerequisites

- Node.js (v16 or higher)
- MongoDB (local installation or MongoDB Atlas account)
- npm or yarn

### 1. Clone and Setup

```bash
# Navigate to project directory
cd nexus-ems
```

### 2. Backend Setup

```bash
# Navigate to backend directory
cd backend

# Install dependencies
npm install

# Create .env file
# Copy the example below and create .env file in backend/ directory
```

**Create `backend/.env` file:**
```env
MONGO_URI=mongodb://localhost:27017/project_db
PORT=5000
NODE_ENV=development
JWT_SECRET=your_super_secret_jwt_key_change_this_in_production
```

**Start MongoDB:**
- **Local MongoDB**: Make sure MongoDB service is running
- **MongoDB Atlas**: Use your Atlas connection string in `MONGO_URI`

**Run backend:**
```bash
npm run dev
```

Backend will run on `http://localhost:5000`

### 3. Frontend Setup

```bash
# Open a new terminal
# Navigate to frontend directory
cd frontend

# Install dependencies
npm install

# Create .env file (optional - defaults to localhost:5000)
# Create .env file in frontend/ directory
```

**Create `frontend/.env` file (optional):**
```env
VITE_API_BASE_URL=http://localhost:5000
```

**Run frontend:**
```bash
npm run dev
```

Frontend will run on `http://localhost:3000`

## 🗄️ Database Setup

### MongoDB Local Setup

1. **Install MongoDB** (if not already installed)
   - Download from [MongoDB Download Center](https://www.mongodb.com/try/download/community)
   - Follow installation instructions for your OS

2. **Start MongoDB Service**
   - Windows: MongoDB should start as a service automatically
   - Mac/Linux: `sudo systemctl start mongod` or `brew services start mongodb-community`

3. **Verify Connection**
   - MongoDB should be running on `mongodb://localhost:27017`
   - Update `MONGO_URI` in `backend/.env` if using different port

### MongoDB Atlas Setup (Cloud)

1. **Create Account**
   - Go to [MongoDB Atlas](https://www.mongodb.com/cloud/atlas)
   - Create a free account

2. **Create Cluster**
   - Create a new cluster (free tier available)
   - Wait for cluster to be created

3. **Get Connection String**
   - Click "Connect" on your cluster
   - Choose "Connect your application"
   - Copy the connection string
   - Replace `<password>` with your database user password
   - Update `MONGO_URI` in `backend/.env`

4. **Network Access**
   - Add your IP address to network access list (or 0.0.0.0/0 for development)

### Viewing Data in MongoDB Compass

1. **Install MongoDB Compass**
   - Download from [MongoDB Compass](https://www.mongodb.com/products/compass)

2. **Connect to Database**
   - Open MongoDB Compass
   - Enter your connection string:
     - Local: `mongodb://localhost:27017`
     - Atlas: Your Atlas connection string

3. **View Collections**
   - Navigate to `project_db` database
   - Open `users` collection
   - You'll see all registered users with:
     - `_id`: Unique user ID
     - `name`: User's full name
     - `email`: User's email (unique)
     - `password`: Hashed password (bcrypt)
     - `role`: User role (default: 'user')
     - `createdAt`: Registration timestamp
     - `updatedAt`: Last update timestamp

## 🔐 Authentication System

### Features

- ✅ User Registration with validation
- ✅ User Login with JWT tokens
- ✅ Password hashing with bcrypt (10 salt rounds)
- ✅ Protected routes
- ✅ Token-based authentication
- ✅ Secure password storage

### API Endpoints

#### Register User
```http
POST /api/auth/register
Content-Type: application/json

{
  "name": "John Doe",
  "email": "john@example.com",
  "password": "password123"
}
```

**Response:**
```json
{
  "id": "user_id",
  "name": "John Doe",
  "email": "john@example.com",
  "role": "user",
  "token": "jwt_token_here"
}
```

#### Login User
```http
POST /api/auth/login
Content-Type: application/json

{
  "email": "john@example.com",
  "password": "password123"
}
```

**Response:**
```json
{
  "id": "user_id",
  "name": "John Doe",
  "email": "john@example.com",
  "role": "user",
  "token": "jwt_token_here"
}
```

#### Get Profile (Protected)
```http
GET /api/auth/profile
Authorization: Bearer <token>
```

**Response:**
```json
{
  "id": "user_id",
  "name": "John Doe",
  "email": "john@example.com",
  "role": "user"
}
```

## 🎨 Frontend Features

### Pages

- **Login Page** (`/login`)
  - Email and password authentication
  - Form validation
  - Error handling
  - Redirects to dashboard on success

- **Register Page** (`/register`)
  - User registration form
  - Password confirmation
  - Email validation
  - Success/error messages
  - Redirects to login on success

- **Dashboard Page** (`/dashboard`)
  - Protected route (requires authentication)
  - Displays user information
  - Logout functionality

### Technologies

- **React 18** - UI library
- **React Router** - Client-side routing
- **Axios** - HTTP client for API calls
- **Vite** - Build tool and dev server
- **Tailwind CSS** - Utility-first CSS framework (via CDN)

## 🔒 Security Features

### Backend Security

- ✅ Password hashing with bcrypt
- ✅ JWT token authentication
- ✅ Helmet.js for security headers
- ✅ CORS configuration
- ✅ Input validation
- ✅ Error handling middleware
- ✅ Environment variables for sensitive data

### Frontend Security

- ✅ Token storage in localStorage
- ✅ Automatic token injection in API requests
- ✅ Protected routes
- ✅ Automatic logout on token expiration
- ✅ Input validation

## 📝 Environment Variables

### Backend (.env)

```env
MONGO_URI=mongodb://localhost:27017/project_db
PORT=5000
NODE_ENV=development
JWT_SECRET=your_super_secret_jwt_key_change_this_in_production
```

### Frontend (.env)

```env
VITE_API_BASE_URL=http://localhost:5000
```

## 🧪 Testing the Application

1. **Start Backend**
   ```bash
   cd backend
   npm run dev
   ```

2. **Start Frontend**
   ```bash
   cd frontend
   npm run dev
   ```

3. **Test Registration**
   - Go to `http://localhost:3000/register`
   - Fill in the form
   - Submit and verify success message
   - Check MongoDB Compass to see the new user

4. **Test Login**
   - Go to `http://localhost:3000/login`
   - Use registered credentials
   - Verify redirect to dashboard
   - Check browser console for token storage

5. **Verify in MongoDB**
   - Open MongoDB Compass
   - Connect to your database
   - View `users` collection
   - Verify user data is stored correctly

## 🏗️ Production Build

### Backend

```bash
cd backend
npm start
```

### Frontend

```bash
cd frontend
npm run build
npm run preview
```

## 📦 Dependencies

### Backend
- express - Web framework
- mongoose - MongoDB ODM
- bcryptjs - Password hashing
- jsonwebtoken - JWT authentication
- dotenv - Environment variables
- cors - Cross-origin resource sharing
- helmet - Security headers
- morgan - HTTP request logger

### Frontend
- react - UI library
- react-dom - React DOM renderer
- react-router-dom - Routing
- axios - HTTP client
- vite - Build tool

## 🐛 Troubleshooting

### Backend Issues

**MongoDB Connection Error**
- Verify MongoDB is running
- Check `MONGO_URI` in `.env` file
- For Atlas: Check network access and credentials

**Port Already in Use**
- Change `PORT` in `.env` file
- Or kill the process using port 5000

### Frontend Issues

**API Connection Error**
- Verify backend is running on port 5000
- Check `VITE_API_BASE_URL` in `.env`
- Check browser console for CORS errors

**Token Issues**
- Clear localStorage and try again
- Check backend JWT_SECRET is set

## 📚 Additional Resources

- [MongoDB Documentation](https://docs.mongodb.com/)
- [Express.js Documentation](https://expressjs.com/)
- [React Documentation](https://react.dev/)
- [Mongoose Documentation](https://mongoosejs.com/)

## 📄 License

MIT

## 👨‍💻 Development

This project follows industry best practices:

- ✅ Clean code architecture
- ✅ Separation of concerns
- ✅ RESTful API design
- ✅ Error handling
- ✅ Input validation
- ✅ Security best practices
- ✅ Environment-based configuration
- ✅ Scalable folder structure

---

**Built with ❤️ using the MERN Stack**
