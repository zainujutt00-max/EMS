# Script to start MongoDB and seed admin user
# Run this script as Administrator

Write-Host "=== Starting MongoDB and Seeding Admin User ===" -ForegroundColor Cyan
Write-Host ""

# Check if running as Administrator
$isAdmin = ([Security.Principal.WindowsPrincipal] [Security.Principal.WindowsIdentity]::GetCurrent()).IsInRole([Security.Principal.WindowsBuiltInRole]::Administrator)

if (-not $isAdmin) {
    Write-Host "⚠️  This script requires Administrator privileges!" -ForegroundColor Yellow
    Write-Host "Please right-click PowerShell and select 'Run as Administrator'" -ForegroundColor Yellow
    Write-Host ""
    Write-Host "Or manually run these commands:" -ForegroundColor Yellow
    Write-Host "1. Start-Service -Name MongoDB" -ForegroundColor White
    Write-Host "2. cd backend; node seedAdmin.js" -ForegroundColor White
    pause
    exit 1
}

# Try to start MongoDB service
Write-Host "Starting MongoDB service..." -ForegroundColor Yellow
try {
    Start-Service -Name MongoDB -ErrorAction Stop
    Write-Host "✓ MongoDB service started successfully!" -ForegroundColor Green
} catch {
    Write-Host "✗ Failed to start MongoDB service: $($_.Exception.Message)" -ForegroundColor Red
    Write-Host ""
    Write-Host "Trying to start MongoDB manually..." -ForegroundColor Yellow

    # Try manual start
    $mongoPath = "C:\Program Files\MongoDB\Server\8.2\bin\mongod.exe"
    if (Test-Path $mongoPath) {
        Write-Host "Starting MongoDB manually at: $mongoPath" -ForegroundColor Yellow
        Write-Host "Note: This will start MongoDB in a new window. Keep it running." -ForegroundColor Yellow
        Start-Process -FilePath $mongoPath -ArgumentList "--dbpath", "C:\data\db"
        Start-Sleep -Seconds 5
    } else {
        Write-Host "✗ MongoDB executable not found. Please install MongoDB or use MongoDB Atlas." -ForegroundColor Red
        exit 1
    }
}

# Wait for MongoDB to be ready
Write-Host ""
Write-Host "Waiting for MongoDB to be ready..." -ForegroundColor Yellow
Start-Sleep -Seconds 3

# Check if MongoDB is running
$mongoStatus = Get-Service -Name MongoDB -ErrorAction SilentlyContinue
if ($mongoStatus -and $mongoStatus.Status -eq 'Running') {
    Write-Host "✓ MongoDB is running!" -ForegroundColor Green
} else {
    Write-Host "⚠️  MongoDB service status unclear. Proceeding with seed script..." -ForegroundColor Yellow
}

# Seed admin user
Write-Host ""
Write-Host "Seeding admin user..." -ForegroundColor Yellow
Set-Location "$PSScriptRoot\backend"
node seedAdmin.js

if ($LASTEXITCODE -eq 0) {
    Write-Host ""
    Write-Host "=== Setup Complete! ===" -ForegroundColor Green
    Write-Host "Admin credentials:" -ForegroundColor Cyan
    Write-Host "  Email: admin@nexus.com" -ForegroundColor White
    Write-Host "  Password: password" -ForegroundColor White
    Write-Host ""
    Write-Host "You can now login at http://localhost:3000" -ForegroundColor Green
} else {
    Write-Host ""
    Write-Host "✗ Failed to seed admin user. Check MongoDB connection." -ForegroundColor Red
}

Set-Location $PSScriptRoot
pause
