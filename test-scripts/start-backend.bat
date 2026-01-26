@echo off
echo ========================================
echo Starting Teller Backend Server
echo ========================================
echo.
echo Your mobile app will automatically find this server
echo on any WiFi network - no configuration needed!
echo.
cd backend
echo Installing dependencies...
call npm install
echo.
echo Starting server...
call npm run dev
pause