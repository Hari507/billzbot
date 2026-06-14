@echo off
REM One-click launcher for the billzbot development stack.
REM It runs MySQL if available, then starts the server and client in the current command prompt.
REM Finally it opens the frontend URL in Chrome.

set SCRIPT_DIR=%~dp0
set PS_SCRIPT=%SCRIPT_DIR%run-all.ps1

if not exist "%PS_SCRIPT%" (
  echo ERROR: %PS_SCRIPT% not found.
  pause >nul
  exit /b 1
)

powershell.exe -NoProfile -ExecutionPolicy Bypass -File "%PS_SCRIPT%"
if ERRORLEVEL 1 (
  echo.
  echo Press any key to close this window...
  pause >nul
  exit /b 1
)

echo.
echo Press any key to close this window...
pause >nul
