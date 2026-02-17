@echo off
REM Batch script to start both backend and frontend servers
REM Run this script from the project root: start-dev.bat

echo Starting Nexus EMS Development Servers...
echo.

REM Start Backend in new window
echo Starting Backend Server...
start "Backend Server" cmd /k "cd backend && npm run dev"

REM Wait a bit for backend to start
timeout /t 3 /nobreak >nul

REM Start Frontend in new window
echo Starting Frontend Server...
start "Frontend Server" cmd /k "cd frontend && npm run dev"

echo.
echo Both servers are starting in separate windows.
echo Backend: http://localhost:5000
echo Frontend: http://localhost:3000
echo.
echo Servers are running. Close the windows to stop them.
pause

