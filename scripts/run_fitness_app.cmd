@echo off
REM Script to install dependencies and start the fitness web app
REM on Windows using npm workspaces. Save this file and double-click
REM it to run the app from any location.

REM Stop any lingering Node.js processes (optional)
taskkill /F /IM node.exe >nul 2>&1

REM Change to the repository root where package.json and workspaces are defined
cd /d "C:\Users\Adrian\alex-phd-saas"

REM Ensure Next.js on Windows watches files correctly
set WATCHPACK_POLLING=true

echo Installing root dependencies...
npm install

echo Starting the web workspace (apps/web)...
npm run --workspace=@alex-phd/web dev

REM Keep the window open after the command finishes
pause
