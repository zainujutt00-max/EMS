# Troubleshooting Guide

## Network Error When Trying to Login

If you're getting a "Network Error" when trying to login, follow these steps:

### Step 1: Check if Backend Server is Running

**Windows PowerShell:**
```powershell
.\check-servers.ps1
```

**Or manually check:**
```powershell
Get-NetTCPConnection -LocalPort 5000
```

**Or check in browser:**
Open `http://localhost:5000` - you should see "Nexus EMS Backend is running"

### Step 2: Start Backend Server

If backend is not running:

```bash
cd backend
npm run dev
```

You should see:
```
MongoDB connected: localhost
Server running in development on port 5000
```

### Step 3: Verify Frontend Can Connect

1. Open browser DevTools (F12)
2. Go to Network tab
3. Try to login
4. Check the request to `/api/auth/login`
5. Look for error details

### Common Issues and Solutions

#### Issue 1: Backend Not Running
**Symptom:** Network error, "Cannot connect to server"

**Solution:**
```bash
cd backend
npm run dev
```

#### Issue 2: MongoDB Not Connected
**Symptom:** Backend shows "MongoDB connection failed"

**Solution:**
- Check MongoDB is running
- Verify `MONGO_URI` in `backend/.env`
- For local: `mongodb://localhost:27017/project_db`
- For Atlas: Check connection string

#### Issue 3: Port Already in Use
**Symptom:** "Port 5000 already in use"

**Solution:**
- Change `PORT` in `backend/.env` to another port (e.g., 5001)
- Update `frontend/.env` to match: `VITE_API_BASE_URL=http://localhost:5001`

#### Issue 4: CORS Error
**Symptom:** CORS error in browser console

**Solution:**
- Backend CORS is already configured
- Make sure backend is running
- Check `backend/server.js` has `cors({ origin: true })`

#### Issue 5: Wrong API URL
**Symptom:** 404 errors or connection refused

**Solution:**
- Check `frontend/src/services/api.js` - should use `http://localhost:5000`
- Or set `VITE_API_BASE_URL` in `frontend/.env`

### Quick Fix Checklist

- [ ] Backend server is running (`cd backend && npm run dev`)
- [ ] Frontend server is running (`cd frontend && npm run dev`)
- [ ] MongoDB is running (check services or Atlas connection)
- [ ] `.env` files are configured correctly
- [ ] No firewall blocking ports 5000 and 3000
- [ ] Browser console shows no CORS errors

### Test Backend Manually

**Using PowerShell:**
```powershell
Invoke-WebRequest -Uri "http://localhost:5000" -UseBasicParsing
```

**Using curl:**
```bash
curl http://localhost:5000
```

**Using browser:**
Open `http://localhost:5000` - should show "Nexus EMS Backend is running"

### Still Having Issues?

1. Check backend terminal for error messages
2. Check frontend terminal for error messages
3. Check browser console (F12) for detailed errors
4. Verify both servers are on correct ports
5. Try restarting both servers

