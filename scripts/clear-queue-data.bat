@echo off
title Clear Queue Data
color 0E
echo.
echo ========================================
echo      🗑️ CLEAR QUEUE DATA 🗑️
echo ========================================
echo.

:: Check if we're in the right directory
if not exist "backend\clear-queue.js" (
    echo ❌ Error: Run this from project root directory
    pause
    exit /b 1
)

echo What would you like to clear?
echo.
echo 1. Show current queue data
echo 2. Clear completed items only
echo 3. Clear old items (24+ hours)
echo 4. Clear ALL queue data (⚠️ DESTRUCTIVE!)
echo 5. Exit
echo.

choice /c 12345 /m "Select option (1-5)"

if errorlevel 5 goto :exit
if errorlevel 4 goto :clear_all
if errorlevel 3 goto :clear_old
if errorlevel 2 goto :clear_completed
if errorlevel 1 goto :show_data

:show_data
echo.
echo 📊 Current queue data:
echo ========================================
cd backend
node clear-queue.js show
goto :end

:clear_completed
echo.
echo 🗑️ Clearing completed items...
echo ========================================
cd backend
node clear-queue.js completed
goto :end

:clear_old
echo.
echo 🗑️ Clearing old items (24+ hours)...
echo ========================================
cd backend
node clear-queue.js old
goto :end

:clear_all
echo.
echo ⚠️ WARNING: This will delete ALL queue data!
echo This action cannot be undone!
echo.
choice /c YN /m "Are you sure? (Y/N)"
if errorlevel 2 (
    echo Operation cancelled.
    goto :end
)
echo.
echo 🗑️ Clearing ALL queue data...
echo ========================================
cd backend
node clear-queue.js all
goto :end

:exit
echo Operation cancelled.
goto :end

:end
echo.
echo ========================================
pause