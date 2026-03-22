# Start Blurrify AI Local Server
Write-Host "Initializing Blurrify AI..." -ForegroundColor Cyan
Write-Host "Your images are safe - processing stays 100% local." -ForegroundColor Gray

# Start a simple HTTP server using Python (usually available)
if (Get-Command "python" -ErrorAction SilentlyContinue) {
    Write-Host "Starting server at http://localhost:8000..." -ForegroundColor Green
    Start-Process "http://localhost:8000"
    python -m http.server 8000
} else {
    Write-Host "Python not found. You can simply open index.html directly in your browser." -ForegroundColor Yellow
    Invoke-Item "index.html"
}
