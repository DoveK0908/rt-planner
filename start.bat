@echo off
setlocal
cd /d "%~dp0"
set "PORT=8123"
set "URL=http://127.0.0.1:%PORT%/"

rem If a server is already listening on the port, just open the page.
netstat -ano | findstr ":%PORT%" | findstr "LISTENING" >nul 2>nul
if not errorlevel 1 goto open

where node >nul 2>nul
if not errorlevel 1 goto use_node

where py >nul 2>nul
if not errorlevel 1 goto use_py

where python >nul 2>nul
if not errorlevel 1 goto use_python

echo [ERROR] Node.js and Python were both not found on PATH.
echo Install Node.js (or Python 3) and run this file again.
echo.
pause
exit /b 1

:use_node
start "RT Planner Server" /min cmd /c "node server.js %PORT%"
goto open

:use_py
start "RT Planner Server" /min cmd /c "py -3 -m http.server %PORT% --bind 127.0.0.1"
goto open

:use_python
start "RT Planner Server" /min cmd /c "python -m http.server %PORT% --bind 127.0.0.1"
goto open

:open
ping -n 3 127.0.0.1 >nul
start "" "%URL%"
exit /b 0
