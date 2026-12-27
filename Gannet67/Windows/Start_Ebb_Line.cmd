@echo off
setlocal EnableExtensions DisableDelayedExpansion
rem Keep this file beside the offline game, manifest and Gannet67.
set "mode=Play"
if "%~1"=="" goto run
if /I "%~1"=="Play" goto run
if /I "%~1"=="Check" goto check
if /I "%~1"=="Build" goto build
echo Usage: Start_Ebb_Line.cmd [Play^|Check^|Build] [UE_5.4 folder]
exit /b 2

:check
set "mode=Check"
goto run

:build
set "mode=Build"

:run
set "EBB_UE54=%~2"
set "shell=%SystemRoot%\System32\WindowsPowerShell\v1.0\powershell.exe"
if not exist "%shell%" goto portable
if not exist "%~dp0Start_Ebb_Line.ps1" goto portable
"%shell%" -NoLogo -NoProfile -NonInteractive -File "%~dp0Start_Ebb_Line.ps1" -Action "%mode%"
set "rc=%ERRORLEVEL%"
if "%rc%"=="0" exit /b 0
rem Script errors use 10. Do not launch after validation failures.
if "%rc%"=="10" goto failed
if "%rc%"=="11" goto failed

:portable
echo Windows PowerShell could not start the installer. No E: installation was confirmed.
echo Keep your Windows settings unchanged. Extract the entire ZIP into a new
echo empty E:\TheEbbLine\V70 folder to run the browser game there.
set "rc=1"
if /I not "%mode%"=="Play" goto manual
if not exist "%~dp0The_Ebb_Line_Quiet_Tenant_V70.html" goto failed
echo Opening local HTML where it was extracted, without the package check.
start "" "%~dp0The_Ebb_Line_Quiet_Tenant_V70.html"
if errorlevel 1 goto failed
exit /b 0

:manual
echo For Unreal Engine, use Gannet67\README.md and Gannet67\BuildEditor.bat.
exit /b 1

:failed
if /I "%mode%"=="Play" pause
exit /b %rc%
