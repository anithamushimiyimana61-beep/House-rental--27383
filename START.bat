@echo off
title RentEasy - House Rental System
color 0A

if not defined ADMIN_USER (
    echo ERROR: Set ADMIN_USER and ADMIN_PASS environment variables before starting.
    exit /b 1
)
if not defined ADMIN_PASS (
    echo ERROR: Set ADMIN_USER and ADMIN_PASS environment variables before starting.
    exit /b 1
)

echo.
echo  ==========================================
echo   🏠  RentEasy - House Rental System
echo  ==========================================
echo.
echo  Starting backend server...
start "Backend Server" cmd /k "cd /d "%~dp0backend" && node server.js"

timeout /t 2 /nobreak >nul

echo  Starting frontend (React)...
start "Frontend Dev" cmd /k "cd /d "%~dp0client" && npm run dev"

timeout /t 4 /nobreak >nul

echo  Opening website in browser...
start http://localhost:5173

echo.
echo  ==========================================
echo   ✅ Everything is running!
echo  ==========================================
echo.
echo   Client Website : http://localhost:5173
echo   Admin Panel    : http://localhost:5173/admin
echo   Backend API    : http://localhost:3000
echo.
echo  Press any key to close this window...
pause >nul
