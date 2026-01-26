@echo off
echo ========================================
echo Fixing Windows Firewall for Backend Server
echo ========================================
echo.
echo This will allow your mobile app to connect to the backend server
echo.

REM Add firewall rule for Node.js
echo Adding firewall rule for Node.js...
netsh advfirewall firewall add rule name="Teller Backend - Node.js" dir=in action=allow program="C:\Program Files\nodejs\node.exe" enable=yes
netsh advfirewall firewall add rule name="Teller Backend - Port 3000" dir=in action=allow protocol=TCP localport=3000

echo.
echo ========================================
echo Firewall rules added!
echo ========================================
echo.
echo Now try connecting from your mobile app again.
echo.
pause