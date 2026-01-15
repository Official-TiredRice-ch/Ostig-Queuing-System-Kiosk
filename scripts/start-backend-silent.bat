@echo off
:: Silent backend starter - runs in background

:: Check if we're in the right directory
if not exist "backend\server.js" (
    echo ❌ Error: Run this from project root directory
    timeout /t 3 >nul
    exit /b 1
)

:: Update IP automatically
if exist "update-ip.js" (
    node update-ip.js >nul 2>&1
)

:: Navigate to backend and start server in background
cd backend

:: Check if already running
tasklist /fi "windowtitle eq Teller Backend*" 2>nul | findstr /i "cmd.exe" >nul
if not errorlevel 1 (
    echo ✅ Backend server is already running!
    timeout /t 2 >nul
    exit /b 0
)

:: Install dependencies if needed
if not exist "node_modules" (
    echo 📦 Installing dependencies...
    npm install >nul 2>&1
)

:: Create .env if needed
if not exist ".env" (
    echo PORT=3000> .env
    echo NODE_ENV=development>> .env
)

:: Start server in new window
start "Teller Backend Server" cmd /k "npm run dev"

echo ✅ Backend server started in background!
echo 📱 Your React Native app can now connect automatically
timeout /t 2 >nul