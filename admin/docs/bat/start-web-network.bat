@echo off
echo ========================================
echo Starting Admin Dashboard Web (Network Mode)
echo ========================================
echo.

REM Get and display network IP
node scripts/get-network-ip.js

echo.
echo Starting Expo Web with network access...
echo Other devices can access the admin dashboard using the Network Access URL above
echo.

REM Start expo web with host 0.0.0.0 to allow network access
expo start --web --host 0.0.0.0

pause
