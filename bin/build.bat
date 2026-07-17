@echo off
echo.
echo [INFO] Building Web app into dist folder.
echo.

%~d0
cd %~dp0

cd ..
npm run build

pause