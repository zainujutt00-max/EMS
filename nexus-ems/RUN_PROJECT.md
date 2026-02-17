# How to Run the Project Locally

## Quick Start (Easiest Method)

### Option 1: Use the Start Scripts

**Windows PowerShell:**
```powershell
.\start-dev.ps1
```

**Windows Command Prompt:**
```cmd
start-dev.bat
```

This will automatically start both backend and frontend in separate windows.

### Option 2: Manual Start (Two Terminals)

#### Terminal 1 - Backend
```bash
cd backend
npm run dev
```

#### Terminal 2 - Frontend
```bash
cd frontend
npm run dev
```

## Verify Everything is Running

1. **Backend**: Should show:
   ```
   MongoDB connected: localhost
   Server running in development on port 5000
   ```

2. **Frontend**: Should show:
   ```
   VITE v6.x.x  ready in xxx ms
   ➜  Local:   http://localhost:3000/
   ```

3. **Open Browser**: Go to `http://localhost:3000`

## Troubleshooting

### Backend Won't Start

**Error: "MONGO_URI is not set"**
- Make sure `backend/.env` file exists
- Check that it contains `MONGO_URI=mongodb://localhost:27017/project_db`

**Error: "MongoDB connection failed"**
- Make sure MongoDB is running
- Check MongoDB service: `services.msc` (Windows)
- Or start MongoDB manually

**Error: "Port 5000 already in use"**
- Change `PORT` in `backend/.env` to another port (e.g., 5001)
- Update frontend `.env` to match

### Frontend Won't Start

**Error: "Failed to resolve import 'axios'"**
- Run: `cd frontend && npm install`

**Error: "Port 3000 already in use"**
- Vite will automatically try the next port
- Or change port in `vite.config.js`

**Error: "Cannot connect to backend"**
- Make sure backend is running on port 5000
- Check `VITE_API_BASE_URL` in `frontend/.env` (or defaults to localhost:5000)

### Both Servers Running But Can't Connect

1. Check backend terminal for errors
2. Check frontend terminal for errors
3. Open browser console (F12) and check for errors
4. Verify MongoDB is running
5. Verify `.env` files are configured correctly

## Stopping the Servers

- **If using scripts**: Close the terminal windows
- **If using manual start**: Press `Ctrl+C` in each terminal

## Next Steps

Once both servers are running:

1. Open `http://localhost:3000` in your browser
2. Try registering a new user
3. Try logging in
4. Check MongoDB Compass to see the data

---

**Need help?** Check the main `README.md` or `SETUP_GUIDE.md` for detailed instructions.

