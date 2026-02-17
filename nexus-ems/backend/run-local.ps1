# Helper: prepare backend for local development (PowerShell)
# Usage: ./run-local.ps1

if (-not (Test-Path -Path .env)) {
  Copy-Item .env.example .env
  Write-Output ".env created from .env.example. Edit .env to set MONGO_URI and JWT_SECRET if needed."
} else {
  Write-Output ".env already exists."
}

Write-Output "Installing dependencies (if not already installed)..."
npm install

Write-Output "To start the dev server, run: npm run dev"
Write-Output "To create an admin user (optional): node seedAdmin.js"
Write-Output "If you need MongoDB locally, you can run in Docker: docker run -d --name nexus-mongo -p 27017:27017 -v mongo-data:/data/db mongo:6.0"
