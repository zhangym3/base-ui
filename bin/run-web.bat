@echo off
echo.
echo [INFO] Starting the Vite dev server.
echo.

%~d0
cd %~dp0

cd ..
npm run dev

pause