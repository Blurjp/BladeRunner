@echo off
setlocal
set "UE=%~1"
for %%P in ("E:\Epic Games\UE_5.4" "E:\Program Files\Epic Games\UE_5.4" "E:\UE_5.4" "C:\Program Files\Epic Games\UE_5.4") do (
 if not defined UE if exist "%%~P\Engine\Binaries\Win64\UnrealEditor.exe" set "UE=%%~P"
)
set "BUILD=%UE%\Engine\Build\BatchFiles\Build.bat"
if not exist "%BUILD%" (
 echo Supply the Unreal Engine 5.4 installation directory as argument one.
 exit /b 2
)
call "%BUILD%" GannetEditor Win64 Development -Project="%~dp0Gannet.uproject" -WaitMutex
if errorlevel 1 exit /b 1
"%UE%\Engine\Binaries\Win64\UnrealEditor.exe" "%~dp0Gannet.uproject" -log
