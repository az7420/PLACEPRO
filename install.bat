@echo off
echo ====================================================
echo   PlacePro - Placement Management System Startup
echo ====================================================
echo.

echo [1/2] Installing backend dependencies...
cd /d "%~dp0backend"
call npm install
if errorlevel 1 (
    echo ERROR: Backend npm install failed!
    pause
    exit /b 1
)

echo [2/2] Installing frontend dependencies...
cd /d "%~dp0frontend"
call npm install
if errorlevel 1 (
    echo ERROR: Frontend npm install failed!
    pause
    exit /b 1
)

echo.
echo ====================================================
echo   Installation complete!
echo   Now run: start.bat to launch the application
echo ====================================================
pause
