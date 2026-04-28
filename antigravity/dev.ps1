# dev.ps1 — Clean start for SilYaz dev stack
# Usage: .\dev.ps1 (from C:\DAPP\antigravity)

Write-Host "🔴 Stopping all Node processes..." -ForegroundColor Red
Stop-Process -Name "node" -Force -ErrorAction SilentlyContinue
Start-Sleep -Seconds 2
Write-Host "✅ Ports cleared." -ForegroundColor Green
Write-Host "🚀 Starting SilYaz dev stack..." -ForegroundColor Cyan
pnpm dev
