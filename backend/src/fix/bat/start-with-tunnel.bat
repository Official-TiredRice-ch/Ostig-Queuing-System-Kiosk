@echo off
echo ========================================
echo Starting Backend with HTTPS Tunnel
echo ========================================
echo.
echo This will:
echo 1. Start your backend server
echo 2. Create an HTTPS tunnel using localtunnel
echo.
echo Installing localtunnel if needed...
call npm install -g localtunnel
echo.
echo Starting backend server...
start /B cmd /c "npm run dev"
timeout /t 3 /nobreak >nul
echo.
echo Creating HTTPS tunnel...
echo Your app will be able to connect via HTTPS!
echo.
lt --port 3000 --subdomain teller-backend-2026
