@echo off
echo ========================================
echo Starting Admin Dashboard (Network Mode)
echo ========================================
echo.

REM Get and display network IP
node scripts/get-network-ip.js

echo.
echo Starting Expo with LAN access...
echo Other devices can access the admin dashboard using the Network Access URL above
echo.

REM Start expo with LAN access
npm run start:lan

pause
