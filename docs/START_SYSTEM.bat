@echo off
echo ========================================
echo Starting Teller System
echo ========================================
echo.
echo This will start both:
echo   1. Backend API (Port 3000)
echo   2. Admin Dashboard (Port 8081)
echo.

REM Get the directory where this script is located
set SCRIPT_DIR=%~dp0

echo Starting in 2 seconds...
timeout /t 2 /nobreak >nul

cd /d "%SCRIPT_DIR%backend"
call npm start

pause
