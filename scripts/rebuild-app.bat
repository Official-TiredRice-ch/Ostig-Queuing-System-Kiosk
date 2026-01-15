@echo off
echo ========================================
echo Rebuild Teller App (Fix Crash)
echo ========================================
echo.
echo This will rebuild the app with crash fixes applied.
echo.
echo IMPORTANT: Building from teller directory!
echo.
pause

echo.
echo Navigating to teller directory...
cd teller

echo.
echo Current directory:
cd

echo.
echo Step 1: Cleaning previous build...
call npx expo prebuild --clean

echo.
echo Step 2: Building with EAS...
echo.
echo Choose build type:
echo 1. Development build (for testing)
echo 2. Production build (for release)
echo.
set /p choice="Enter choice (1 or 2): "

if "%choice%"=="1" (
    echo.
    echo Building development build from teller directory...
    call eas build --profile development --platform android
) else (
    echo.
    echo Building production build from teller directory...
    call eas build --profile production --platform android
)

echo.
echo ========================================
echo Build Complete!
echo ========================================
echo.
echo Next steps:
echo 1. Download the APK from EAS
echo 2. Uninstall old app from device
echo 3. Install new APK
echo 4. Open app and test!
echo.
pause
