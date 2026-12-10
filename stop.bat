@echo off
setlocal
set "PORT=8123"
for /f "tokens=5" %%a in ('netstat -ano ^| findstr ":%PORT%" ^| findstr "LISTENING"') do taskkill /PID %%a /F >nul 2>nul
echo Stopped any local server listening on port %PORT%.
exit /b 0
