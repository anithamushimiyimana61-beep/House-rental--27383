@echo off
title Stopping RentEasy...
echo.
echo  Stopping all RentEasy servers...
taskkill /f /im node.exe >nul 2>&1
echo  ✅ All servers stopped.
echo.
pause
