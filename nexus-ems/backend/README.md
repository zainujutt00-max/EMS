# Backend API - Nexus EMS

Production-ready Node.js + Express + MongoDB backend with JWT authentication.

## Features

- ✅ Express.js REST API
- ✅ MongoDB with Mongoose ODM
- ✅ JWT Authentication
- ✅ Password hashing with bcrypt
- ✅ Error handling middleware
- ✅ Security middleware (Helmet, CORS)
- ✅ Environment variable configuration

## Setup Instructions

### 1. Install Dependencies

```bash
cd backend
npm install
```

### 2. Configure Environment Variables

Create a `.env` file in the `backend/` directory:

```env
# MongoDB Configuration
# For local MongoDB: mongodb://localhost:27017/project_db
# For MongoDB Atlas: mongodb+srv://username:password@cluster.mongodb.net/project_db
MONGO_URI=mongodb://localhost:27017/project_db

# Server Configuration
PORT=5000
NODE_ENV=development

# JWT Secret (Generate a strong random string for production)
JWT_SECRET=your_super_secret_jwt_key_change_this_in_production
```

### 3. Start MongoDB

**Option A: Local MongoDB**
- Install MongoDB locally
- Start MongoDB service
- Default connection: `mongodb://localhost:27017/project_db`

**Option B: MongoDB Atlas (Cloud)**
- Create account at [MongoDB Atlas](https://www.mongodb.com/cloud/atlas)
- Create a cluster and get connection string
- Update `MONGO_URI` in `.env` file

### 4. Run the Server

**Development mode:**
```bash
npm run dev
```

**Production mode:**
```bash
npm start
```

Server will run on `http://localhost:5000`

## API Endpoints

### Authentication

- `POST /api/auth/register` - Register new user
  - Body: `{ "name": "John Doe", "email": "john@example.com", "password": "password123" }`
  
- `POST /api/auth/login` - Login user
  - Body: `{ "email": "john@example.com", "password": "password123" }`

- `GET /api/auth/profile` - Get user profile (Protected)
  - Headers: `Authorization: Bearer <token>`

## Database Structure

### Users Collection

```javascript
{
  _id: ObjectId,
  name: String,
  email: String (unique),
  password: String (hashed),
  role: String (enum: ['user', 'admin']),
  createdAt: Date,
  updatedAt: Date
}
```

## Viewing Data in MongoDB Compass

1. Open MongoDB Compass
2. Connect using your `MONGO_URI` connection string
3. Navigate to `project_db` database
4. View the `users` collection
5. All registered users will be visible with encrypted passwords

## Security Features

- Passwords are hashed using bcrypt (10 salt rounds)
- JWT tokens for authentication
- Helmet.js for security headers
- CORS configuration
- Input validation

