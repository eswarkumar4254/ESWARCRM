$ErrorActionPreference = "SilentlyContinue"
$ports = @(8000, 5173, 5174, 5175, 5176, 5178)

Write-Host "Stopping process on ports..." -ForegroundColor Yellow
foreach ($p in $ports) {
    try {
        $connection = Get-NetTCPConnection -LocalPort $p -ErrorAction SilentlyContinue
        if ($connection) {
            $pidToKill = $connection.OwningProcess
            Stop-Process -Id $pidToKill -Force -ErrorAction SilentlyContinue
            Write-Host "  Stopped process on port $p (PID $pidToKill)" -ForegroundColor Green
        }
    } catch {
        # Port not in use or access denied
    }
}
Write-Host "Processes stopped." -ForegroundColor Cyan
