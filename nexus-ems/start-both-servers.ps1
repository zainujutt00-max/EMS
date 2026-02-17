# Start Both Frontend and Backend Servers for Nexus EMS
Write-Host "========================================" -ForegroundColor Cyan
Write-Host "  Starting Nexus EMS Full Stack App" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""

# Check if backend directory exists
if (-not (Test-Path "backend")) {
    Write-Host "Error: backend directory not found!" -ForegroundColor Red
    pause
    exit 1
}

# Check if .env file exists in backend
if (-not (Test-Path "backend/.env")) {
    Write-Host "Warning: backend/.env file not found!" -ForegroundColor Yellow
    if (Test-Path "backend/.env.example") {
        Copy-Item "backend/.env.example" "backend/.env"
        Write-Host "Created backend/.env file" -ForegroundColor Green
    }
}

Write-Host "Checking dependencies..." -ForegroundColor Yellow
Write-Host ""

# Check backend dependencies
if (-not (Test-Path "backend/node_modules")) {
    Write-Host "Installing backend dependencies..." -ForegroundColor Yellow
    Set-Location backend
    npm install
    Set-Location ..
}

# Check root dependencies
if (-not (Test-Path "node_modules")) {
    Write-Host "Installing frontend dependencies..." -ForegroundColor Yellow
    npm install
}

Write-Host ""
Write-Host "Dependencies ready!" -ForegroundColor Green
Write-Host ""
Write-Host "Starting servers..." -ForegroundColor Cyan
Write-Host ""
Write-Host "Backend will run on:  http://localhost:5000" -ForegroundColor Green
Write-Host "Frontend will run on: http://localhost:5173" -ForegroundColor Green
Write-Host ""
Write-Host "Admin Credentials:" -ForegroundColor Yellow
Write-Host "   Email:    admin@nexus.com" -ForegroundColor White
Write-Host "   Password: password" -ForegroundColor White
Write-Host ""
Write-Host "Press Ctrl+C in each window to stop the servers" -ForegroundColor Yellow
Write-Host ""

# Start backend in new window
Write-Host "Starting backend server..." -ForegroundColor Cyan
$backendCmd = "cd '$PWD\backend'; Write-Host 'Backend Server' -ForegroundColor Cyan; Write-Host ''; npm run dev"
Start-Process powershell -ArgumentList "-NoExit", "-Command", $backendCmd

# Wait a bit for backend to start
Start-Sleep -Seconds 3

# Start frontend in new window
Write-Host "Starting frontend server..." -ForegroundColor Cyan
$frontendCmd = "cd '$PWD'; Write-Host 'Frontend Server' -ForegroundColor Cyan; Write-Host ''; npm run dev"
Start-Process powershell -ArgumentList "-NoExit", "-Command", $frontendCmd

Write-Host ""
Write-Host "Both servers are starting in separate windows!" -ForegroundColor Green
Write-Host ""
Write-Host "Wait a few seconds, then open: http://localhost:5173" -ForegroundColor Yellow
Write-Host ""
Write-Host "You can close this window now." -ForegroundColor Gray
Write-Host ""
pause
