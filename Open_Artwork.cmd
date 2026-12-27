@echo off
setlocal
pushd "%~dp0" || exit /b 1
where py.exe >nul 2>nul
if errorlevel 1 (
    python -I -B browse_artwork.py %*
) else (
    py -3 -I -B browse_artwork.py %*
)
if errorlevel 1 (
    echo Could not open the artwork. Check that Python 3.8 or newer and the packs folder are available.
    if "%~1"=="" pause
    popd
    exit /b 1
)
popd
