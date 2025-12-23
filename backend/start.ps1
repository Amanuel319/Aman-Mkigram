# PowerShell script to kill port and start server
Write-Host "Killing any process on port 5001..." -ForegroundColor Yellow

$processes = Get-NetTCPConnection -LocalPort 5001 -ErrorAction SilentlyContinue | Select-Object -ExpandProperty OwningProcess -Unique

if ($processes) {
    foreach ($pid in $processes) {
        try {
            Stop-Process -Id $pid -Force -ErrorAction SilentlyContinue
            Write-Host "✅ Killed process $pid" -ForegroundColor Green
        } catch {
            Write-Host "⚠️  Could not kill process $pid" -ForegroundColor Yellow
        }
    }
} else {
    Write-Host "Port 5001 is free" -ForegroundColor Green
}

Write-Host "Starting server..." -ForegroundColor Cyan
npm run dev

