@echo off
title NEXUS AI - Setup
color 0A

echo.
echo ==========================================
echo          NEXUS AI INSTALLER
echo ==========================================
echo.

:: Check Python
echo [1/4] Checking Python installation...

python --version >nul 2>&1

if errorlevel 1 (
    echo.
    echo ERROR: Python is not installed or not added to PATH.
    echo Download Python from:
    echo https://www.python.org/downloads/
    pause
    exit /b 1
)

python --version
echo.

:: Create virtual environment
echo [2/4] Preparing virtual environment...

if not exist "venv\Scripts\python.exe" (
    python -m venv venv

    if errorlevel 1 (
        echo ERROR: Could not create virtual environment.
        pause
        exit /b 1
    )
)

echo Virtual environment ready.
echo.

:: Upgrade pip
echo [3/4] Updating pip...

venv\Scripts\python.exe -m pip install --upgrade pip

if errorlevel 1 (
    echo ERROR: Could not update pip.
    pause
    exit /b 1
)

echo.

:: Install dependencies
echo [4/4] Installing project dependencies...

venv\Scripts\python.exe -m pip install -r requirements.txt

if errorlevel 1 (
    echo ERROR: Dependency installation failed.
    pause
    exit /b 1
)

echo.
echo ==========================================
echo       NEXUS AI SETUP COMPLETED!
echo ==========================================
echo.
echo No personal Groq API key is required.
echo Your application will use the hosted NEXUS AI backend.
echo.
echo Backend connection will be configured
echo after deployment.
echo.

pause