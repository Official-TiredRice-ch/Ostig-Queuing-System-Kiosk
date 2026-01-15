@echo off
title Stop Teller App
color 0C
echo.
echo ========================================
echo      🛑 STOP TELLER APP 🛑
echo ========================================
echo.

:: Kill any running backend servers
echo 🔍 Looking for running backend servers...

:: Kill processes using port 3000
for /f "tokens=5" %%a in ('netstat -aon ^| findstr ":3000"') do (
    echo Stopping process %%a...
    taskkill /f /pid %%a >nul 2>&1
)

:: Kill any Node.js processes with "teller" or "backend" in title
taskkill /f /fi "windowtitle eq *Teller Backend*" >nul 2>&1
taskkill /f /fi "windowtitle eq *teller*" >nul 2>&1

:: Kill Expo processes
taskkill /f /im "expo.exe" >nul 2>&1
taskkill /f /im "node.exe" /fi "commandline eq *expo*" >nul 2>&1

echo.
echo ✅ All Teller app processes stopped!
echo.
echo Port 3000 is now available.
echo You can restart with start-teller-app.bat
echo.
pause