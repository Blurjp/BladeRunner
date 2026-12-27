@echo off
setlocal EnableExtensions DisableDelayedExpansion
pushd "%~dp0" || exit /b 2
where node.exe >nul 2>&1 || goto tools
where npm.cmd >nul 2>&1 || goto tools
if not exist "node_modules\esbuild\package.json" call npm.cmd ci --include=optional
if errorlevel 1 goto fail
call npm.cmd run build
if errorlevel 1 goto fail
echo Built The_Ebb_Line_Forwarding_Address_V82.html
start "" "%~dp0The_Ebb_Line_Forwarding_Address_V82.html"
popd
exit /b 0
:tools
echo This build needs Node.js 24 with npm. You can open The_Ebb_Line_Forwarding_Address_V82.html directly.
:fail
popd
pause
exit /b 1
