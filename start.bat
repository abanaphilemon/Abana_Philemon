@echo off
cd /d "%~dp0"
where node >nul 2>nul
if errorlevel 1 (
  echo ERROR: Node.js is not installed. See BEGINNER_GUIDE.md section B.
  pause
  exit /b 1
)
if not exist node_modules (
  echo Dependencies missing. Running npm install...
  call npm install
)
call npm run start
pause
