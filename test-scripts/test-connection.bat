@echo off
echo ========================================
echo Testing Network Connection
echo ========================================
echo.
echo Your PC IP: 192.168.1.30
echo Backend Port: 3000
echo.
echo Testing if backend is running...
curl http://192.168.1.30:3000/health
echo.
echo.
echo ========================================
echo If you see "status":"OK" above, the backend works!
echo ========================================
echo.
echo Now test from your phone's browser:
echo Open Chrome on your phone and visit:
echo http://192.168.1.30:3000/health
echo.
echo If it works in browser but not in app, it's an app issue.
echo If it doesn't work in browser, it's a firewall issue.
echo.
pause