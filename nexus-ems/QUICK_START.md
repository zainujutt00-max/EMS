# Quick Start Guide

Get up and running in 5 minutes!

## 🚀 Quick Setup

### 1. Backend (Terminal 1)

```bash
cd backend
npm install
```

Create `backend/.env`:
```env
MONGO_URI=mongodb://localhost:27017/project_db
PORT=5000
NODE_ENV=development
JWT_SECRET=your_secret_key_here
```

```bash
npm run dev
```

### 2. Frontend (Terminal 2)

```bash
cd frontend
npm install
npm run dev
```

### 3. Open Browser

Go to: `http://localhost:3000`

## ✅ Test It

1. **Register**: Click "Register here" → Fill form → Submit
2. **Login**: Use your credentials → Sign in
3. **View Data**: Open MongoDB Compass → Connect → View `project_db` → `users` collection

## 📚 Full Documentation

- See `README.md` for complete documentation
- See `SETUP_GUIDE.md` for detailed setup instructions
- See `backend/README.md` for backend details
- See `frontend/README.md` for frontend details

## 🐛 Issues?

- Backend not starting? Check MongoDB is running
- Frontend can't connect? Check backend is on port 5000
- Registration fails? Check MongoDB connection string

---

**That's it! You're ready to go! 🎉**

