# Stop processes on backend and frontend ports, then start all servers.
# Run from project root: .\stop-and-run-all.ps1

$ErrorActionPreference = "SilentlyContinue"
$ports = @(8000, 5174, 5175, 5178)

Write-Host "Stopping processes on ports 8000, 5174, 5175, 5178..." -ForegroundColor Yellow
foreach ($p in $ports) {
    $line = netstat -ano | findstr "LISTENING" | findstr ":$p "
    if ($line) {
        $parts = $line -split '\s+'
        $pid = $parts[-1]
        if ($pid -match '^\d+$') {
            Stop-Process -Id $pid -Force -ErrorAction SilentlyContinue
            Write-Host "  Stopped port $p (PID $pid)"
        }
    }
}
Start-Sleep -Seconds 2

$root = "d:\ESWARCRM\vignanCRM-main\vignanCRM-main"
Write-Host "`nStarting backend (port 8000)..." -ForegroundColor Green
Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd '$root'; python -m uvicorn app.main:app --host 0.0.0.0 --port 8000"

Start-Sleep -Seconds 2
Write-Host "Starting admin-app (port 5174)..." -ForegroundColor Green
Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd '$root\frontend\admin-app'; npm run dev"

Write-Host "Starting student-app (port 5175)..." -ForegroundColor Green
Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd '$root\frontend\student-app'; npm run dev"

Write-Host "Starting master-panel (port 5178)..." -ForegroundColor Green
Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd '$root\frontend\master-panel'; npm run dev"

Write-Host "`nDone. Four windows opened:" -ForegroundColor Cyan
Write-Host "  Backend:       http://localhost:8000"
Write-Host "  Admin:         http://localhost:5174"
Write-Host "  Student:       http://localhost:5175"
Write-Host "  Master Panel:  http://localhost:5178"
