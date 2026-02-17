# Quick Testing Guide - Employee Authentication System

## 🚀 Quick Start

### 1. Backend Setup

```bash
cd backend
npm install
```

**Create `backend/.env`:**
```env
MONGO_URI=mongodb://localhost:27017/nexus-ems
PORT=5000
NODE_ENV=development
JWT_SECRET=your-super-secret-jwt-key-change-this-in-production-min-32-characters
```

**Start backend:**
```bash
npm run dev
```

Expected output: `Server running in development on port 5000`

### 2. Frontend Setup

```bash
cd frontend
npm install
```

**Create `frontend/.env`:**
```env
VITE_API_BASE_URL=http://localhost:5000
```

**Start frontend:**
```bash
npm run dev
```

Expected output: Frontend running on `http://localhost:5173`

---

## ✅ Step-by-Step Testing

### Test 1: Register New Employee

1. Open browser: `http://localhost:5173`
2. Click "Register here" or navigate to `/register`
3. Fill form:
   - **Name:** John Doe
   - **Email:** john@example.com
   - **Password:** password123
   - **Confirm Password:** password123
   - **Role:** Employee
4. Click "Create Account"

**✅ Expected Results:**
- Success message appears
- Redirects to login page after 1.5 seconds
- Check browser console (F12) - no errors

**✅ MongoDB Verification:**
1. Open MongoDB Compass
2. Connect to: `mongodb://localhost:27017`
3. Select database: `nexus-ems`
4. Open collection: `users`
5. Find document with email: `john@example.com`
6. **Verify:**
   - `name`: "John Doe"
   - `email`: "john@example.com" (lowercase)
   - `password`: Starts with `$2a$10$` (hashed)
   - `role`: "employee"
   - `createdAt`: Timestamp present

---

### Test 2: Login with Credentials

1. Navigate to `/login` (if not already there)
2. Enter credentials:
   - **Email:** john@example.com
   - **Password:** password123
3. Click "Sign in"

**✅ Expected Results:**
- Redirects to `/dashboard`
- Dashboard shows:
  - Welcome message: "Welcome, John Doe!"
  - Email: john@example.com
  - Role: employee
- Check browser DevTools > Application > Local Storage:
  - `token`: JWT token (long string)
  - `user`: JSON object with user data

---

### Test 3: Test Invalid Login

1. Navigate to `/login`
2. Enter wrong password:
   - **Email:** john@example.com
   - **Password:** wrongpassword
3. Click "Sign in"

**✅ Expected Results:**
- Error message: "Invalid email or password"
- No redirect, stays on login page
- No token in localStorage

---

### Test 4: Test Protected Route

**Test 4a: Access Dashboard Without Login**
1. Open new incognito/private window
2. Navigate directly to: `http://localhost:5173/dashboard`
3. **Expected:** Redirects to `/login`

**Test 4b: Access Dashboard After Login**
1. Login with valid credentials
2. Navigate to `/dashboard`
3. **Expected:** Dashboard displays with user info

---

### Test 5: Test Role Selection

1. Navigate to `/register`
2. Fill form:
   - **Name:** Admin User
   - **Email:** admin@example.com
   - **Password:** admin123
   - **Confirm Password:** admin123
   - **Role:** Admin (select from dropdown)
3. Click "Create Account"

**✅ MongoDB Verification:**
1. Check MongoDB Compass
2. Find document with email: `admin@example.com`
3. **Verify:** `role`: "admin"

---

### Test 6: Test API Endpoints (Optional - Using Postman/Thunder Client)

**Test 6a: Register via API**
```
POST http://localhost:5000/api/auth/register
Content-Type: application/json

{
  "name": "API Test User",
  "email": "apitest@example.com",
  "password": "password123",
  "role": "employee"
}
```

**✅ Expected Response (201):**
```json
{
  "id": "...",
  "name": "API Test User",
  "email": "apitest@example.com",
  "role": "employee",
  "createdAt": "2024-01-15T...",
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
}
```

**Test 6b: Login via API**
```
POST http://localhost:5000/api/auth/login
Content-Type: application/json

{
  "email": "apitest@example.com",
  "password": "password123"
}
```

**✅ Expected Response (200):** Same structure as register

**Test 6c: Get Profile (Protected)**
```
GET http://localhost:5000/api/auth/profile
Authorization: Bearer <token_from_login_response>
```

**✅ Expected Response (200):**
```json
{
  "id": "...",
  "name": "API Test User",
  "email": "apitest@example.com",
  "role": "employee",
  "createdAt": "2024-01-15T..."
}
```

**Test 6d: Get Profile Without Token**
```
GET http://localhost:5000/api/auth/profile
```

**✅ Expected Response (401):**
```json
{
  "message": "Not authorized, token missing"
}
```

---

## 🔍 Verification Checklist

### Backend Checklist
- [ ] Backend server starts without errors
- [ ] MongoDB connection successful
- [ ] Environment variables loaded correctly
- [ ] All API endpoints respond

### Frontend Checklist
- [ ] Frontend server starts without errors
- [ ] Can navigate to login page
- [ ] Can navigate to register page
- [ ] Forms submit correctly
- [ ] Error messages display
- [ ] Success messages display

### Authentication Checklist
- [ ] Registration creates user in MongoDB
- [ ] Password is hashed in database
- [ ] Login generates JWT token
- [ ] Token stored in localStorage
- [ ] Protected routes require authentication
- [ ] Logout clears token and user data

### MongoDB Checklist
- [ ] Users collection exists
- [ ] Documents have correct schema
- [ ] Passwords are hashed (start with `$2a$10$`)
- [ ] Emails are lowercase
- [ ] Roles are valid (admin, employee, manager)
- [ ] Timestamps are present

---

## 🐛 Troubleshooting

### Problem: "Cannot connect to server"
**Solution:** Ensure backend is running on port 5000

### Problem: "MongoDB connection error"
**Solution:** 
- Start MongoDB service
- Check MONGO_URI in backend/.env
- Verify MongoDB is accessible

### Problem: "Invalid email or password" (but credentials correct)
**Solution:**
- Check email is lowercase
- Verify user exists in MongoDB
- Try re-registering the user

### Problem: CORS errors
**Solution:**
- Backend CORS is configured for all origins
- Check frontend API URL matches backend

---

## 📊 Expected Database Structure

After testing, MongoDB should contain:

**Database:** `nexus-ems`  
**Collection:** `users`

**Sample Documents:**
```json
{
  "_id": ObjectId("..."),
  "name": "John Doe",
  "email": "john@example.com",
  "password": "$2a$10$N9qo8uLOickgx2ZMRZoMye...",
  "role": "employee",
  "createdAt": ISODate("2024-01-15T10:30:00.000Z"),
  "updatedAt": ISODate("2024-01-15T10:30:00.000Z")
}
```

All passwords should be hashed (starting with `$2a$10$`)  
All emails should be lowercase  
All roles should be one of: admin, employee, manager

---

## ✨ Success Indicators

Your authentication system is working correctly if:

✅ New employees can be created via registration form  
✅ Passwords are stored hashed in MongoDB  
✅ Employees can log in with email and password  
✅ JWT tokens are generated and stored  
✅ Protected routes redirect unauthenticated users  
✅ User data displays correctly on dashboard  
✅ All data is visible and correct in MongoDB Compass  

---

**Next Steps:**
- Test with multiple users
- Test different roles (admin, employee, manager)
- Test error scenarios (duplicate email, invalid password)
- Verify security (passwords are hashed, tokens expire)
