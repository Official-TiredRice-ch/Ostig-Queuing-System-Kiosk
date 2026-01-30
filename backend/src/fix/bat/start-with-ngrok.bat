@echo off
echo ========================================
echo Starting Backend with ngrok HTTPS Tunnel
echo ========================================
echo.
echo Installing ngrok if needed...
call npm install -g ngrok
echo.
echo Starting backend server...
start "Backend Server" cmd /k "npm run dev"
timeout /t 3 /nobreak >nul
echo.
echo Starting ngrok tunnel...
echo.
echo IMPORTANT: Copy the HTTPS URL that appears below!
echo It will look like: https://abc123.ngrok-free.app
echo.
echo Then update teller/config/api.js with that URL
echo.
ngrok http 3000
