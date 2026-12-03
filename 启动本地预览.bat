@echo off
rem Start a local static server and open the scene in the default browser.
rem Needed because ES modules / importmap / fetch are blocked on file:// by CORS.
cd /d "%~dp0"

set "PORT=8765"
set "PAGE=http://127.0.0.1:%PORT%/%E7%9C%9F%E7%BA%AA%E9%9C%B2%E8%90%A5_%E6%BA%90%E7%A0%81%E7%85%A7%E6%8A%84%E7%89%88.html"

where python >nul 2>nul
if errorlevel 1 goto nopython

echo Starting local server ...
echo Open: %PAGE%
start "Preview" /min python -m http.server %PORT% --bind 127.0.0.1
ping -n 3 127.0.0.1 >nul
start "" "%PAGE%"
exit /b 0

:nopython
echo Python was not found in PATH.
echo Install Python, then run this command inside this folder:
echo     python -m http.server %PORT%
echo Open: %PAGE%
pause
exit /b 1
