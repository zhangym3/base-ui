@echo off
echo.
echo [INFO] Installing Web dependencies.
echo.

%~d0
cd %~dp0

cd ..
npm install --registry=https://registry.npmmirror.com

pause