@echo off
setlocal
cd /d "%~dp0"

where node >nul 2>nul
if errorlevel 1 (
  echo [ERROR] Node.js was not found on PATH.
  echo Close the RT Planner server window instead.
  echo.
  pause
  exit /b 1
)

node server.js --stop
if errorlevel 1 (
  echo.
  pause
  exit /b 1
)
endlocal
