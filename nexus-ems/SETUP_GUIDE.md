# Complete Setup Guide - Nexus EMS MERN Stack

This guide will walk you through setting up the entire MERN stack project from scratch.

## 📋 Table of Contents

1. [Prerequisites](#prerequisites)
2. [MongoDB Setup](#mongodb-setup)
3. [Backend Setup](#backend-setup)
4. [Frontend Setup](#frontend-setup)
5. [Running the Application](#running-the-application)
6. [Verifying Everything Works](#verifying-everything-works)
7. [Viewing Data in MongoDB Compass](#viewing-data-in-mongodb-compass)

---

## Prerequisites

Before starting, ensure you have:

- **Node.js** (v16 or higher) - [Download](https://nodejs.org/)
- **npm** (comes with Node.js) or **yarn**
- **MongoDB** (local or Atlas account)
- **MongoDB Compass** (optional, for viewing data) - [Download](https://www.mongodb.com/products/compass)
- **Code Editor** (VS Code recommended)

### Verify Installation

```bash
node --version    # Should show v16 or higher
npm --version     # Should show version number
mongod --version  # If MongoDB is installed locally
```

---

## MongoDB Setup

### Option 1: Local MongoDB

#### Windows

1. **Download MongoDB**
   - Go to [MongoDB Download Center](https://www.mongodb.com/try/download/community)
   - Select Windows version
   - Download and run installer

2. **Install MongoDB**
   - Run the installer
   - Choose "Complete" installation
   - Install as a Windows Service (recommended)
   - Install MongoDB Compass (optional but recommended)

3. **Verify Installation**
   - MongoDB should start automatically as a service
   - Check Services (services.msc) for "MongoDB" service

4. **Connection String**
   - Default: `mongodb://localhost:27017/project_db`

#### Mac

```bash
# Using Homebrew
brew tap mongodb/brew
brew install mongodb-community
brew services start mongodb-community
```

#### Linux

```bash
# Ubuntu/Debian
sudo apt-get install -y mongodb

# Start MongoDB
sudo systemctl start mongod
sudo systemctl enable mongod
```

### Option 2: MongoDB Atlas (Cloud - Recommended for Beginners)

1. **Create Account**
   - Go to [MongoDB Atlas](https://www.mongodb.com/cloud/atlas/register)
   - Sign up for free account

2. **Create Cluster**
   - Click "Build a Database"
   - Choose "FREE" (M0) tier
   - Select cloud provider and region
   - Click "Create"

3. **Create Database User**
   - Go to "Database Access"
   - Click "Add New Database User"
   - Choose "Password" authentication
   - Username: `admin` (or your choice)
   - Password: Create a strong password (save it!)
   - Click "Add User"

4. **Network Access**
   - Go to "Network Access"
   - Click "Add IP Address"
   - For development: Click "Allow Access from Anywhere" (0.0.0.0/0)
   - Click "Confirm"

5. **Get Connection String**
   - Go to "Database" → Click "Connect"
   - Choose "Connect your application"
   - Copy the connection string
   - It looks like: `mongodb+srv://admin:<password>@cluster0.xxxxx.mongodb.net/?retryWrites=true&w=majority`
   - Replace `<password>` with your database user password
   - Add database name: `mongodb+srv://admin:password@cluster0.xxxxx.mongodb.net/project_db?retryWrites=true&w=majority`

---

## Backend Setup

### Step 1: Navigate to Backend Directory

```bash
cd backend
```

### Step 2: Install Dependencies

```bash
npm install
```

This will install:
- express
- mongoose
- bcryptjs
- jsonwebtoken
- dotenv
- cors
- helmet
- morgan
- nodemon (dev dependency)

### Step 3: Create Environment File

Create a file named `.env` in the `backend/` directory:

**For Local MongoDB:**
```env
MONGO_URI=mongodb://localhost:27017/project_db
PORT=5000
NODE_ENV=development
JWT_SECRET=your_super_secret_jwt_key_change_this_in_production_12345
```

**For MongoDB Atlas:**
```env
MONGO_URI=mongodb+srv://admin:your_password@cluster0.xxxxx.mongodb.net/project_db?retryWrites=true&w=majority
PORT=5000
NODE_ENV=development
JWT_SECRET=your_super_secret_jwt_key_change_this_in_production_12345
```

**Important:**
- Replace `your_password` with your actual MongoDB Atlas password
- Replace `cluster0.xxxxx` with your actual cluster URL
- Change `JWT_SECRET` to a strong random string (use a password generator)

### Step 4: Test Backend Connection

```bash
npm run dev
```

You should see:
```
MongoDB connected: localhost (or your Atlas host)
Server running in development on port 5000
```

If you see connection errors:
- **Local MongoDB**: Make sure MongoDB service is running
- **Atlas**: Check your connection string, password, and network access

### Step 5: Keep Backend Running

Leave this terminal open and running. The backend will auto-reload on file changes.

---

## Frontend Setup

### Step 1: Open New Terminal

Open a **new terminal window** (keep backend running in the first terminal).

### Step 2: Navigate to Frontend Directory

```bash
cd frontend
```

### Step 3: Install Dependencies

```bash
npm install
```

This will install:
- react
- react-dom
- react-router-dom
- axios
- vite
- @vitejs/plugin-react

### Step 4: Create Environment File (Optional)

Create a file named `.env` in the `frontend/` directory:

```env
VITE_API_BASE_URL=http://localhost:5000
```

**Note:** This is optional. The frontend defaults to `http://localhost:5000` if not set.

### Step 5: Start Frontend

```bash
npm run dev
```

You should see:
```
VITE v6.x.x  ready in xxx ms

➜  Local:   http://localhost:3000/
➜  Network: use --host to expose
```

### Step 6: Keep Frontend Running

Leave this terminal open as well.

---

## Running the Application

You should now have:

1. **Terminal 1**: Backend running on `http://localhost:5000`
2. **Terminal 2**: Frontend running on `http://localhost:3000`

### Access the Application

Open your browser and go to:
```
http://localhost:3000
```

You should see the Login page.

---

## Verifying Everything Works

### Test 1: Registration

1. Click "Register here" or go to `http://localhost:3000/register`
2. Fill in the form:
   - Name: `John Doe`
   - Email: `john@example.com`
   - Password: `password123`
   - Confirm Password: `password123`
3. Click "Create Account"
4. You should see a success message
5. You'll be redirected to the login page

### Test 2: Login

1. On the login page, enter:
   - Email: `john@example.com`
   - Password: `password123`
2. Click "Sign in"
3. You should be redirected to the dashboard
4. You should see your name and email displayed

### Test 3: Check Backend Logs

In your backend terminal, you should see:
```
POST /api/auth/register 201
POST /api/auth/login 200
```

### Test 4: Check Browser Console

1. Open browser DevTools (F12)
2. Go to Console tab
3. You should see no errors
4. Go to Application/Storage tab
5. Check Local Storage
6. You should see:
   - `token`: JWT token string
   - `user`: JSON object with user data

---

## Viewing Data in MongoDB Compass

### Step 1: Install MongoDB Compass

- Download from [MongoDB Compass](https://www.mongodb.com/products/compass)
- Install and open

### Step 2: Connect to Database

**For Local MongoDB:**
1. Open MongoDB Compass
2. Connection string: `mongodb://localhost:27017`
3. Click "Connect"

**For MongoDB Atlas:**
1. Open MongoDB Compass
2. Go to your Atlas cluster
3. Click "Connect" → "Connect using MongoDB Compass"
4. Copy the connection string
5. Paste in Compass and connect

### Step 3: View Collections

1. In MongoDB Compass, you'll see your databases
2. Click on `project_db` database
3. You'll see a `users` collection
4. Click on `users` collection

### Step 4: View User Data

You should see documents like:

```json
{
  "_id": ObjectId("..."),
  "name": "John Doe",
  "email": "john@example.com",
  "password": "$2a$10$...",  // Hashed password
  "role": "user",
  "createdAt": ISODate("2024-01-01T..."),
  "updatedAt": ISODate("2024-01-01T...")
}
```

**Important Notes:**
- Password is hashed (encrypted) - you cannot see the original password
- This is secure and expected behavior
- Each user has a unique `_id`
- `createdAt` and `updatedAt` are automatically managed by Mongoose

### Step 5: Test Multiple Users

1. Register another user from the frontend
2. Refresh MongoDB Compass
3. You should see the new user in the collection

---

## Troubleshooting

### Backend Won't Start

**Error: "MONGO_URI is not set"**
- Make sure `.env` file exists in `backend/` directory
- Check that `MONGO_URI` is set correctly

**Error: "MongoDB connection failed"**
- **Local**: Check if MongoDB service is running
- **Atlas**: Verify connection string, password, and network access

**Error: "Port 5000 already in use"**
- Change `PORT` in `.env` to another port (e.g., 5001)
- Update frontend `.env` to match

### Frontend Won't Start

**Error: "Port 3000 already in use"**
- Vite will automatically try the next available port
- Or change port in `vite.config.js`

**Error: "Cannot connect to backend"**
- Make sure backend is running
- Check `VITE_API_BASE_URL` in frontend `.env`
- Check browser console for CORS errors

### Registration/Login Fails

**"User already exists"**
- Try a different email address
- Or delete the user from MongoDB Compass

**"Invalid email or password"**
- Make sure you're using the correct credentials
- Check backend logs for errors

**Network Error**
- Make sure backend is running
- Check that both servers are on correct ports
- Verify CORS is configured in backend

---

## Next Steps

Once everything is working:

1. ✅ Test registration with multiple users
2. ✅ Test login with different accounts
3. ✅ Verify data in MongoDB Compass
4. ✅ Check that passwords are hashed
5. ✅ Test logout functionality
6. ✅ Try accessing protected routes without login

---

## Production Deployment

For production deployment:

1. **Backend:**
   - Set `NODE_ENV=production`
   - Use strong `JWT_SECRET`
   - Use MongoDB Atlas (recommended)
   - Set up proper CORS origins

2. **Frontend:**
   - Run `npm run build`
   - Serve `dist/` folder with a web server
   - Update `VITE_API_BASE_URL` to production API URL

---

## Support

If you encounter issues:

1. Check error messages in terminal
2. Check browser console (F12)
3. Verify all environment variables are set
4. Ensure MongoDB is running/accessible
5. Check that ports are not in use

---

**Congratulations! Your MERN stack application is now set up and running! 🎉**

