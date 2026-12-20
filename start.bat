@echo off
setlocal
cd /d "%~dp0"

where node >nul 2>nul
if errorlevel 1 (
  echo [ERROR] Node.js was not found on PATH.
  echo Install Node.js, then run this shortcut again.
  echo.
  pause
  exit /b 1
)

rem Runs in this window: the window stays open while the planner server is alive.
rem The server opens the browser itself, only after it has started listening.
node server.js --open
if errorlevel 1 (
  echo.
  echo [ERROR] RT Planner failed to start. See the message above.
  pause
  exit /b 1
)
endlocal
