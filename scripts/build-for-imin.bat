@echo off
echo ========================================
echo Building Teller App for Imin Printer
echo ========================================
echo.
echo This will create a development build that can access imin's built-in printer.
echo.
echo Wait time: 5-10 minutes for first build
echo.
pause

cd teller
echo.
echo Step 1: Installing expo-dev-client...
call npx expo install expo-dev-client

echo.
echo Step 2: Building Android app...
echo This will install the app on your connected imin device.
echo.
call npx expo run:android

echo.
echo ========================================
echo Build Complete!
echo ========================================
echo.
echo The app should now be installed on your imin device.
echo Open it and try printing a ticket!
echo.
pause
