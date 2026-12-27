@echo off
setlocal EnableExtensions DisableDelayedExpansion
call "%~dp0Start_Ebb_Line.cmd" Build
set "result=%ERRORLEVEL%"
if not "%result%"=="0" pause
exit /b %result%
