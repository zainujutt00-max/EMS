# Script to check if backend and frontend servers are running

Write-Host "Checking server status..." -ForegroundColor Cyan
Write-Host ""

# Check Backend (Port 5000)
$backend = Get-NetTCPConnection -LocalPort 5000 -ErrorAction SilentlyContinue
if ($backend) {
    Write-Host "✓ Backend server is running on port 5000" -ForegroundColor Green
    try {
        $response = Invoke-WebRequest -Uri "http://localhost:5000" -UseBasicParsing -TimeoutSec 2
        Write-Host "✓ Backend is responding: $($response.Content)" -ForegroundColor Green
    } catch {
        Write-Host "⚠ Backend port is open but not responding" -ForegroundColor Yellow
    }
} else {
    Write-Host "✗ Backend server is NOT running on port 5000" -ForegroundColor Red
    Write-Host "  Start it with: cd backend && npm run dev" -ForegroundColor Yellow
}

Write-Host ""

# Check Frontend (Port 3000)
$frontend = Get-NetTCPConnection -LocalPort 3000 -ErrorAction SilentlyContinue
if ($frontend) {
    Write-Host "✓ Frontend server is running on port 3000" -ForegroundColor Green
} else {
    Write-Host "✗ Frontend server is NOT running on port 3000" -ForegroundColor Red
    Write-Host "  Start it with: cd frontend && npm run dev" -ForegroundColor Yellow
}

Write-Host ""
Write-Host "To start both servers:" -ForegroundColor Cyan
Write-Host "  Backend:  cd backend && npm run dev" -ForegroundColor White
Write-Host "  Frontend: cd frontend && npm run dev" -ForegroundColor White
Write-Host "  Or use: .\start-dev.ps1" -ForegroundColor White

