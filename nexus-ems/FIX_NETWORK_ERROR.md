# Fix Network Error - Quick Guide

## The Problem
You're getting a "Network Error" because the **backend server is not running**.

## Quick Fix (2 Steps)

### Step 1: Start Backend Server

Open a **new terminal window** and run:

```bash
cd backend
npm run dev
```

**You should see:**
```
MongoDB connected: localhost
Server running in development on port 5000
```

**Keep this terminal open!** The backend must keep running.

### Step 2: Verify Frontend is Running

In another terminal (or check if it's already running):

```bash
cd frontend
npm run dev
```

**You should see:**
```
VITE v6.x.x  ready in xxx ms
➜  Local:   http://localhost:3000/
```

## Test the Connection

1. **Test Backend:** Open browser and go to `http://localhost:5000`
   - Should show: "Nexus EMS Backend is running"

2. **Test Frontend:** Open browser and go to `http://localhost:3000`
   - Should show the Login page

3. **Try Login:**
   - Email: `admin@nexus.com`
   - Password: `password`
   - Should work now!

## Using the Helper Scripts

**Easiest way - Run both servers automatically:**

**PowerShell:**
```powershell
.\start-dev.ps1
```

**Command Prompt:**
```cmd
start-dev.bat
```

**Check server status:**
```powershell
.\check-servers.ps1
```

## What You Need Running

✅ **Backend** on `http://localhost:5000` (MUST be running)
✅ **Frontend** on `http://localhost:3000` (MUST be running)
✅ **MongoDB** (local or Atlas)

## Still Getting Network Error?

1. **Check backend terminal** - Is it showing errors?
2. **Check MongoDB** - Is it running?
3. **Check ports** - Are 5000 and 3000 available?
4. **Check browser console** (F12) - What's the exact error?

---

**Remember:** Both servers must be running at the same time for the app to work!

