@echo off
setlocal
if "%~1"=="" (
  set "UE_ROOT=C:\Program Files\Epic Games\UE_5.4"
) else (
  set "UE_ROOT=%~1"
)
set "BUILD=%UE_ROOT%\Engine\Build\BatchFiles\Build.bat"
if not exist "%BUILD%" (
  echo Unreal Engine 5.4 build tool missing. Supply the engine folder as argument one.
  exit /b 2
)
call "%BUILD%" EbbLineEditor Win64 Development -Project="%~dp0EbbLine.uproject" -WaitMutex
if errorlevel 1 exit /b 1
"%UE_ROOT%\Engine\Binaries\Win64\UnrealEditor.exe" "%~dp0EbbLine.uproject" -log
