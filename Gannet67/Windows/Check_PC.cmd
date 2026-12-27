@echo off
setlocal EnableExtensions DisableDelayedExpansion
call "%~dp0Start_Ebb_Line.cmd" Check
set "result=%ERRORLEVEL%"
pause
exit /b %result%
