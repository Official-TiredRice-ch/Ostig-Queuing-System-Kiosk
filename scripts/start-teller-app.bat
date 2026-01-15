@echo off
title Teller App Launcher
color 0B
echo.
echo ========================================
echo      🎫 TELLER APP LAUNCHER 🎫
echo ========================================
echo.
echo This will:
echo   1. ✅ Auto-start backend server
echo   2. ✅ Update IP configuration  
echo   3. ✅ Launch React Native app
echo   4. ✅ Handle everything automatically!
echo.
echo ========================================
echo.

:: Check if we're in the right directory
if not exist "backend\server.js" (
    echo ❌ Error: backend\server.js not found!
    echo Please run this script from the project root directory.
    pause
    exit /b 1
)

if not exist "teller\package.json" (
    echo ❌ Error: teller\package.json not found!
    echo Please run this script from the project root directory.
    pause
    exit /b 1
)

:: Step 1: Update IP configuration
echo 🌐 Step 1: Updating network configuration...
if exist "update-ip.js" (
    node update-ip.js
) else (
    echo ⚠️  update-ip.js not found, skipping...
)
echo.

:: Step 2: Check and start backend
echo 🚀 Step 2: Starting backend server...

:: Check if backend is already running
netstat -an | findstr ":3000" >nul 2>&1
if not errorlevel 1 (
    echo ✅ Backend server is already running on port 3000!
) else (
    echo 📦 Starting backend server...
    
    :: Navigate to backend and install deps if needed
    cd backend
    if not exist "node_modules" (
        echo Installing backend dependencies...
        npm install
    )
    
    :: Create .env if needed
    if not exist ".env" (
        echo PORT=3000> .env
        echo NODE_ENV=development>> .env
    )
    
    :: Start backend in background
    start "Teller Backend" /min cmd /k "npm run dev"
    
    :: Wait a moment for server to start
    echo Waiting for backend to start...
    timeout /t 5 >nul
    
    cd ..
)
echo.

:: Step 3: Start React Native app
echo 📱 Step 3: Starting React Native app...
echo.
echo ========================================
echo   🎉 READY TO DEVELOP! 
echo ========================================
echo.
echo Backend: ✅ Running on http://localhost:3000
echo Frontend: 🚀 Starting now...
echo.
echo 💡 Your app will automatically find the backend!
echo.

:: Navigate to teller directory and start
cd teller

:: Check if node_modules exists
if not exist "node_modules" (
    echo 📦 Installing React Native dependencies...
    npm install
    echo.
)

:: Start the React Native development server
echo 🎯 Starting Expo development server...
echo.
npm start

:: If we get here, the app was closed
echo.
echo ========================================
echo   👋 Development session ended
echo ========================================
echo.
echo Backend server is still running in background.
echo Close the backend window manually if needed.
echo.
pause