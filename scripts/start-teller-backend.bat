@echo off
title Teller Backend Server
color 0A
echo.
echo ========================================
echo    🎫 TELLER BACKEND AUTO-STARTER 🎫
echo ========================================
echo.

:: Check if we're in the right directory
if not exist "backend\server.js" (
    echo ❌ Error: backend\server.js not found!
    echo Please run this script from the project root directory.
    echo.
    pause
    exit /b 1
)

:: Check if Node.js is installed
node --version >nul 2>&1
if errorlevel 1 (
    echo ❌ Error: Node.js is not installed or not in PATH!
    echo Please install Node.js from https://nodejs.org/
    echo.
    pause
    exit /b 1
)

echo ✅ Node.js found: 
node --version
echo.

:: Check if port 3000 is already in use
echo 🔍 Checking if port 3000 is available...
netstat -an | findstr ":3000" >nul 2>&1
if not errorlevel 1 (
    echo ⚠️  Port 3000 is already in use!
    echo.
    echo This might mean:
    echo   - Backend server is already running ✅
    echo   - Another application is using port 3000 ❌
    echo.
    choice /c YN /m "Do you want to continue anyway? (Y/N)"
    if errorlevel 2 (
        echo Operation cancelled.
        pause
        exit /b 1
    )
    echo.
)

:: Update IP configuration automatically
echo 🌐 Updating IP configuration...
if exist "update-ip.js" (
    node update-ip.js
    echo.
) else (
    echo ⚠️  update-ip.js not found, skipping IP update
    echo.
)

:: Navigate to backend directory
cd backend

:: Check if node_modules exists
if not exist "node_modules" (
    echo 📦 Installing backend dependencies...
    echo This might take a few minutes...
    npm install
    if errorlevel 1 (
        echo ❌ Failed to install dependencies!
        echo.
        pause
        exit /b 1
    )
    echo ✅ Dependencies installed successfully!
    echo.
)

:: Check if .env file exists
if not exist ".env" (
    echo ⚙️  Creating .env file...
    echo PORT=3000> .env
    echo NODE_ENV=development>> .env
    echo ✅ .env file created!
    echo.
)

:: Start the server
echo 🚀 Starting Teller Backend Server...
echo.
echo ========================================
echo   Server will be available at:
echo   📱 Local: http://localhost:3000
echo   🌐 Network: http://[your-ip]:3000
echo ========================================
echo.
echo 💡 Tips:
echo   - Keep this window open while developing
echo   - Press Ctrl+C to stop the server
echo   - Your React Native app will auto-discover this server
echo   - Use start-teller-app.bat to start everything at once!
echo.
echo ========================================
echo.

:: Start the development server
npm run dev

:: If we get here, the server stopped
echo.
echo ========================================
echo   🛑 Backend Server Stopped
echo ========================================
echo.
pause