# Project Structure

Complete overview of the MERN stack project structure.

```
nexus-ems/
│
├── backend/                          # Node.js + Express Backend
│   ├── config/
│   │   └── db.js                     # MongoDB connection configuration
│   │
│   ├── controllers/
│   │   ├── authController.js         # Authentication logic (register, login, profile)
│   │   └── userController.js         # User management (if needed)
│   │
│   ├── middleware/
│   │   ├── asyncHandler.js           # Async error handler wrapper
│   │   ├── auth.js                   # JWT authentication middleware
│   │   └── errorHandler.js           # Global error handler
│   │
│   ├── models/
│   │   └── User.js                   # User Mongoose schema/model
│   │
│   ├── routes/
│   │   ├── authRoutes.js             # Authentication routes
│   │   └── userRoutes.js             # User routes (if needed)
│   │
│   ├── utils/
│   │   └── generateToken.js          # JWT token generation
│   │
│   ├── .env                          # Environment variables (create this)
│   ├── .gitignore                    # Git ignore file
│   ├── package.json                  # Backend dependencies
│   ├── server.js                     # Express server entry point
│   └── README.md                     # Backend documentation
│
├── frontend/                         # React Frontend
│   ├── src/
│   │   ├── pages/
│   │   │   ├── Login.jsx             # Login page component
│   │   │   ├── Register.jsx          # Registration page component
│   │   │   └── Dashboard.jsx         # Dashboard page (protected)
│   │   │
│   │   ├── context/
│   │   │   └── AuthContext.jsx       # Authentication context provider
│   │   │
│   │   ├── services/
│   │   │   └── api.js                # Axios API service layer
│   │   │
│   │   ├── App.jsx                   # Main app component with routing
│   │   ├── main.jsx                  # React entry point
│   │   └── index.css                 # Global styles
│   │
│   ├── .env                          # Frontend environment variables (optional)
│   ├── .gitignore                    # Git ignore file
│   ├── index.html                    # HTML template
│   ├── package.json                  # Frontend dependencies
│   ├── vite.config.js                # Vite configuration
│   └── README.md                     # Frontend documentation
│
├── README.md                         # Main project documentation
├── SETUP_GUIDE.md                    # Detailed setup instructions
├── QUICK_START.md                    # Quick start guide
└── PROJECT_STRUCTURE.md              # This file

```

## Key Files Explained

### Backend

- **server.js**: Main Express server, sets up middleware, routes, and starts server
- **config/db.js**: MongoDB connection using Mongoose
- **models/User.js**: User schema with password hashing
- **controllers/authController.js**: Business logic for authentication
- **routes/authRoutes.js**: API route definitions
- **middleware/auth.js**: JWT token verification middleware
- **utils/generateToken.js**: JWT token generation

### Frontend

- **App.jsx**: Main app component with React Router setup
- **pages/Login.jsx**: Login form component
- **pages/Register.jsx**: Registration form component
- **pages/Dashboard.jsx**: Protected dashboard page
- **context/AuthContext.jsx**: Global authentication state management
- **services/api.js**: Axios instance with interceptors for API calls

## Data Flow

1. **User Registration/Login**:
   - Frontend form → Axios API call → Backend route → Controller → Model → MongoDB
   - Response: JWT token → Stored in localStorage → Used for authenticated requests

2. **Protected Routes**:
   - Frontend checks AuthContext → If authenticated, show page
   - API calls include JWT token in headers
   - Backend middleware verifies token → Allows/denies access

3. **Data Storage**:
   - User data stored in MongoDB `project_db` database
   - Collection: `users`
   - Passwords are hashed using bcrypt before storage

## Environment Variables

### Backend (.env)
- `MONGO_URI`: MongoDB connection string
- `PORT`: Server port (default: 5000)
- `NODE_ENV`: Environment (development/production)
- `JWT_SECRET`: Secret key for JWT tokens

### Frontend (.env)
- `VITE_API_BASE_URL`: Backend API URL (default: http://localhost:5000)

## API Endpoints

### Public
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login user

### Protected (Requires JWT Token)
- `GET /api/auth/profile` - Get current user profile

## Security Features

- ✅ Password hashing with bcrypt (10 salt rounds)
- ✅ JWT token authentication
- ✅ Protected API routes
- ✅ CORS configuration
- ✅ Helmet.js security headers
- ✅ Input validation
- ✅ Error handling

