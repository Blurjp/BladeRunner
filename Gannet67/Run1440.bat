@echo off
setlocal
set "UE=%~1"
for %%P in ("E:\Epic Games\UE_5.4" "E:\Program Files\Epic Games\UE_5.4" "E:\UE_5.4" "C:\Program Files\Epic Games\UE_5.4") do (
 if not defined UE if exist "%%~P\Engine\Binaries\Win64\UnrealEditor.exe" set "UE=%%~P"
)
set "APP=%UE%\Engine\Binaries\Win64\UnrealEditor.exe"
if not exist "%APP%" (
 echo Supply the Unreal Engine 5.4 installation directory as argument one.
 exit /b 2
)
if not exist "%~dp0Binaries\Win64\UnrealEditor-Gannet.dll" (
 echo Run BuildEditor.bat and import the 37 meshes and 17 audio assets from the V75 kit first.
 exit /b 3
)
echo Wait for shaders to finish, then press B to record three camera passes.
"%APP%" "%~dp0Gannet.uproject" -game -windowed -ResX=2560 -ResY=1440 -NoVSync -ExecCmds="r.ScreenPercentage 100,r.DynamicRes.OperationMode 0,t.MaxFPS 0" -log
