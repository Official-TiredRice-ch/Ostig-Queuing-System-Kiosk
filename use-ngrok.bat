@echo off
echo ========================================
echo Using ngrok to Bypass Firewall Issues
echo ========================================
echo.
echo Step 1: Sign up at https://ngrok.com (free)
echo Step 2: Get your auth token from the dashboard
echo Step 3: Run this command with your token:
echo.
echo   ngrok authtoken YOUR_TOKEN_HERE
echo.
echo Step 4: Start ngrok:
echo.
cd backend
start "Backend Server" cmd /k "npm run dev"
timeout /t 3 /nobreak >nul
echo.
echo Starting ngrok tunnel...
ngrok http 3000
echo.
echo Copy the HTTPS URL (like https://abc123.ngrok-free.app)
echo and enter it in your mobile app's manual server input
echo.
pause