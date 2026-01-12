@echo off
echo Starting Teller Backend Server...

cd /d "%~dp0backend"
node auto-start.js

echo Backend server started!
pause