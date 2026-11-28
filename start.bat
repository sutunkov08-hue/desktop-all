@echo off
chcp 65001 >nul
where node >nul 2>nul
if errorlevel 1 (
  echo ============================================
  echo  Node.js не установлен!
  echo  Скачай и установи его: https://nodejs.org
  echo  Нажми Win+R, чтобы установить LTS-версию.
  echo ============================================
  pause
  exit /b
)
echo Запускаю FriendHub...
start "" /min cmd /c "timeout /t 2 /nobreak >nul & start "" http://localhost:3000"
node server.js
pause
