@echo off
title FriendHub Server
where node >nul 2>nul
if errorlevel 1 (
  echo ====================================================
  echo  Node.js is NOT installed!
  echo  1. Open https://nodejs.org
  echo  2. Download the LTS version and install it
  echo  3. Run start.bat again
  echo ====================================================
  pause
  exit /b 1
)
echo Starting FriendHub...
echo Server will open at http://localhost:3000
echo Keep this window OPEN while using the site.
echo.
start "" /min cmd /c "timeout /t 2 /nobreak >nul & start "" http://localhost:3000"
node server.js
echo.
echo Server stopped or crashed. Read the error above.
pause
