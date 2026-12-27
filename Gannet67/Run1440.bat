@echo off
setlocal
set "UE=%~1"
if not defined UE set "UE=C:\Program Files\Epic Games\UE_5.4"
set "APP=%UE%\Engine\Binaries\Win64\UnrealEditor.exe"
if not exist "%APP%" (
 echo Supply the Unreal Engine 5.4 installation directory as argument one.
 exit /b 2
)
if not exist "%~dp0Binaries\Win64\UnrealEditor-Gannet.dll" (
 echo Run BuildEditor.bat and import all seven models first.
 exit /b 3
)
echo Wait for shaders to finish, then press B to record three camera passes.
"%APP%" "%~dp0Gannet.uproject" -game -windowed -ResX=2560 -ResY=1440 -NoVSync -ExecCmds="r.ScreenPercentage 100,r.DynamicRes.OperationMode 0,t.MaxFPS 0" -log
