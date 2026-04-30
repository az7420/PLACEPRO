@echo off
echo ====================================================
echo   PlacePro - Starting Application
echo ====================================================
echo.
echo Backend  : http://localhost:5000
echo Frontend : http://localhost:5173
echo Admin    : admin@college.edu / admin123
echo.

:: Start backend in a new window
start "PlacePro Backend" cmd /k "cd /d "%~dp0backend" && node server.js"

:: Wait 3 seconds for backend to start
timeout /t 3 /nobreak >nul

:: Start frontend in a new window
start "PlacePro Frontend" cmd /k "cd /d "%~dp0frontend" && npm run dev"

:: Open browser
timeout /t 4 /nobreak >nul
start http://localhost:5173

echo.
echo Both servers started! Browser opening...
echo Close both terminal windows to stop the application.
pause
