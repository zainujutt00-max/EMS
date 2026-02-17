# Start Backend Server for Nexus EMS
Write-Host "========================================" -ForegroundColor Cyan
Write-Host "  Starting Nexus EMS Backend Server" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""

# Check if backend directory exists
if (-not (Test-Path "backend")) {
    Write-Host "❌ Error: backend directory not found!" -ForegroundColor Red
    Write-Host "Please run this script from the project root directory." -ForegroundColor Yellow
    pause
    exit 1
}

# Check if .env file exists
if (-not (Test-Path "backend/.env")) {
    Write-Host "⚠️  Warning: backend/.env file not found!" -ForegroundColor Yellow
    Write-Host "Creating .env file from .env.example..." -ForegroundColor Yellow
    
    if (Test-Path "backend/.env.example") {
        Copy-Item "backend/.env.example" "backend/.env"
        Write-Host "✅ Created backend/.env file" -ForegroundColor Green
        Write-Host "Please update MONGO_URI and JWT_SECRET in backend/.env" -ForegroundColor Yellow
        Write-Host ""
    } else {
        Write-Host "❌ Error: backend/.env.example not found!" -ForegroundColor Red
        pause
        exit 1
    }
}

Write-Host "📦 Checking dependencies..." -ForegroundColor Yellow
Set-Location backend

# Check if node_modules exists
if (-not (Test-Path "node_modules")) {
    Write-Host "Installing backend dependencies..." -ForegroundColor Yellow
    npm install
    if ($LASTEXITCODE -ne 0) {
        Write-Host "❌ Failed to install dependencies!" -ForegroundColor Red
        Set-Location ..
        pause
        exit 1
    }
}

Write-Host ""
Write-Host "🚀 Starting backend server on port 5000..." -ForegroundColor Green
Write-Host "Press Ctrl+C to stop the server" -ForegroundColor Yellow
Write-Host ""

# Start the server
npm run dev
