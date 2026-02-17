# 🔧 Quick Fix for Login Issue

## Problem
The login shows "Request failed" because the **backend server is not running**.

## Solution
You need to run BOTH servers:
1. ✅ Frontend (already running on port 3000)
2. ❌ Backend (NOT running - needs to start on port 5000)

---

## 🚀 Quick Start - Option 1: Automatic (Recommended)

Run this single command to start both servers:

```powershell
.\start-both-servers.ps1
```

This will:
- ✅ Start backend on http://localhost:5000
- ✅ Start frontend on http://localhost:3000
- ✅ Open both in separate terminal windows

---

## 🚀 Quick Start - Option 2: Manual

### Terminal 1 - Backend Server
```powershell
cd backend
npm run dev
```

### Terminal 2 - Frontend Server
```powershell
cd frontend
npm run dev
```

---

## 🔐 Login Credentials

Once both servers are running, go to http://localhost:3000 and login with:

```
Email:    admin@nexus.com
Password: password
```

---

## ✅ How to Verify It's Working

### Backend Running Successfully:
```
✓ MongoDB connected successfully
✓ Server running in development on port 5000
✓ API available at http://localhost:5000
```

### Frontend Running Successfully:
```
VITE v6.4.1  ready in 1125 ms
➜  Local:   http://localhost:3000/
```

### Both Connected:
- No more "ECONNREFUSED" errors
- Login works successfully
- You'll be redirected to the dashboard

---

## 🐛 Troubleshooting

### Still seeing "Request failed"?

1. **Check if backend is running:**
   - Open http://localhost:5000/health
   - Should see: `{"status":"OK",...}`

2. **Check if MongoDB is connected:**
   - Look for "✓ MongoDB connected successfully" in backend terminal

3. **Check for port conflicts:**
   - Make sure port 5000 is not used by another application
   - Make sure port 3000 is not used by another application

### Port Already in Use?

If port 5000 is busy:
1. Stop the other application using port 5000
2. Or change the port in `backend/.env`:
   ```
   PORT=5001
   ```
3. Update `frontend/vite.config.js` proxy target to match

---

## 📝 Next Steps After Login

After successful login, you can:
- ✅ Access the admin dashboard
- ✅ Manage employees
- ✅ View attendance records
- ✅ Manage departments
- ✅ Handle leave requests

---

## 💡 Pro Tip

For future development, always keep both servers running:
- Backend handles API requests and database
- Frontend serves the UI and proxies API calls to backend

You can use the `start-both-servers.ps1` script to start both automatically!
