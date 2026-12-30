@echo off
setlocal
title SANTYPE EDITION - Developer CEP PlayerDebugMode Helper

echo ============================================================================
echo   WARNING: DEVELOPER UNSIGNED EXTENSION MODE (PlayerDebugMode=1)
echo ============================================================================
echo   This script sets PlayerDebugMode=1 for HKCU\Software\Adobe\CSXS.7 through
echo   CSXS.12 so Adobe After Effects loads unsigned CEP folders during testing.
echo   Do NOT use this in production environments that require ZXP/igger signing.
echo ============================================================================
echo.

for %%V in (7 8 9 10 11 12) do (
    reg add "HKCU\Software\Adobe\CSXS.%%V" /v PlayerDebugMode /t REG_SZ /d "1" /f >nul 2>&1
    echo   [OK] HKCU\Software\Adobe\CSXS.%%V\PlayerDebugMode = 1
)

echo.
echo   Developer PlayerDebugMode enabled for CSXS.7 - CSXS.12.
if /I not "%~1"=="--nopause" pause
exit /b 0
