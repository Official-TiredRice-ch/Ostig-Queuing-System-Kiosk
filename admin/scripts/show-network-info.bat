@echo off
echo ========================================
echo Network Information for Admin Dashboard
echo ========================================
echo.

echo Getting your network IP address...
echo.

node scripts/get-network-ip.js

echo.
echo ========================================
echo How to Access Admin Dashboard:
echo ========================================
echo.
echo 1. Start the admin dashboard:
echo    cd admin
echo    start-web-network.bat
echo.
echo 2. Access from this computer:
echo    http://localhost:8081
echo.
echo 3. Access from other devices:
echo    Use the "Network Access" URL shown above
echo.
echo ========================================
echo Firewall Check:
echo ========================================
echo.
echo If other devices can't access, run this in PowerShell (as Admin):
echo New-NetFirewallRule -DisplayName "Expo Admin" -Direction Inbound -Protocol TCP -LocalPort 8081 -Action Allow
echo.

pause
