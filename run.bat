@echo off
title NEXUS AI
color 0B

echo.
echo ==========================================
echo              NEXUS AI
echo ==========================================
echo.

if not exist "venv\Scripts\python.exe" (
    echo ERROR: Please run setup.bat first.
    pause
    exit /b 1
)

set NEXUS_MODE=server

echo Starting NEXUS AI server...
echo.

:: Start Flask server in a separate window
start "NEXUS AI SERVER" cmd /k "venv\Scripts\python.exe app.py"

:: Wait for Flask to initialize
echo Waiting for server to start...
timeout /t 5 /nobreak >nul

:: Open browser after startup
echo Opening NEXUS AI...
start "" http://127.0.0.1:5000

echo.
echo NEXUS AI launched successfully!
echo.

exit