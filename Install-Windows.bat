@echo off
setlocal EnableDelayedExpansion
title SANTYPE EDITION - 1-Click Installer (Windows)

echo ============================================================================
echo   SANTYPE EDITION - 1-Click Installer (Windows)
echo   Adobe After Effects ^& Adobe Premiere Pro CEP Extension
echo ============================================================================
echo.

:: 1. Resolve package source folder
set "SRC_DIR=%~dp0"
if "%SRC_DIR:~-1%"=="\" set "SRC_DIR=%SRC_DIR:~0,-1%"
if exist "%SRC_DIR%\TextAnimator\CSXS\manifest.xml" (
    set "SRC_DIR=%SRC_DIR%\TextAnimator"
)

echo [1/5] Verifying package files...
echo       Source: "%SRC_DIR%"

set "MISSING_FILE="
for %%F in (
    "CSXS\manifest.xml"
    "index.html"
    "host\host.jsx"
    "host\animcore.js"
    "js\edition.js"
    "js\handwritingEngine.js"
    "js\hoverProps.js"
    "js\hoverTextEngine.js"
    "js\typingEngine.js"
    "js\chatBubbleEngine.js"
    "js\extrusionEngine.js"
    "js\app.js"
    "js\preview.js"
    "js\bridge.js"
    "js\ui.js"
    "css\style.css"
) do (
    if not exist "%SRC_DIR%\%%~F" (
        echo [ERROR] Required file missing from package: %%~F
        set "MISSING_FILE=1"
    )
)

if defined MISSING_FILE (
    echo.
    echo [FAILED] Package verification failed. Please extract the entire ZIP archive before running this installer.
    goto :FAIL_EXIT
)
echo       Package verified.

:: Check if Adobe AE / Premiere is currently running
tasklist /FI "IMAGENAME eq AfterFX.exe" 2>nul | find /I "AfterFX.exe" >nul
if not errorlevel 1 (
    echo       [NOTE] Adobe After Effects is currently running. Please restart it after installation.
)
tasklist /FI "IMAGENAME eq Adobe Premiere Pro.exe" 2>nul | find /I "Adobe Premiere Pro.exe" >nul
if not errorlevel 1 (
    echo       [NOTE] Adobe Premiere Pro is currently running. Please restart it after installation.
)

:: 2. Prepare Adobe CEP extensions directory
set "CEP_ROOT=%APPDATA%\Adobe\CEP\extensions"
set "TARGET_DIR=%CEP_ROOT%\TextAnimator"
set "STAGING_DIR=%CEP_ROOT%\TextAnimator_staging"
set "BACKUP_DIR=%CEP_ROOT%\TextAnimator_backup"

if not exist "%CEP_ROOT%" mkdir "%CEP_ROOT%"
if not exist "%CEP_ROOT%" (
    echo [ERROR] Failed to create directory "%CEP_ROOT%".
    goto :FAIL_EXIT
)

if exist "%STAGING_DIR%" rmdir /s /q "%STAGING_DIR%"

echo [2/5] Staging extension files...
robocopy "%SRC_DIR%" "%STAGING_DIR%" /E /XD ".git" "node_modules" "TextAnimator_staging" "TextAnimator_backup" /NFL /NDL /NJH /NJS /NC /NS >nul
if errorlevel 8 (
    echo [ERROR] Failed to copy files to staging folder.
    if exist "%STAGING_DIR%" rmdir /s /q "%STAGING_DIR%"
    goto :FAIL_EXIT
)

if not exist "%STAGING_DIR%\CSXS\manifest.xml" (
    echo [ERROR] Staging verification failed.
    if exist "%STAGING_DIR%" rmdir /s /q "%STAGING_DIR%"
    goto :FAIL_EXIT
)

:: 3. Backup previous installation if present
echo [3/5] Backing up previous installation (if any)...
if exist "%BACKUP_DIR%" rmdir /s /q "%BACKUP_DIR%"

set "HAD_PREVIOUS=0"
if exist "%TARGET_DIR%" (
    set "HAD_PREVIOUS=1"
    move /y "%TARGET_DIR%" "%BACKUP_DIR%" >nul
    if errorlevel 1 (
        echo [ERROR] Failed to move previous installation. Please close After Effects / Premiere Pro and try again.
        if exist "%STAGING_DIR%" rmdir /s /q "%STAGING_DIR%"
        goto :FAIL_EXIT
    )
)

:: 4. Activate staged installation
echo [4/5] Installing extension into Adobe CEP directory...
move /y "%STAGING_DIR%" "%TARGET_DIR%" >nul
if errorlevel 1 (
    echo [ERROR] Failed to activate extension. Restoring previous backup...
    if "%HAD_PREVIOUS%"=="1" move /y "%BACKUP_DIR%" "%TARGET_DIR%" >nul
    if exist "%STAGING_DIR%" rmdir /s /q "%STAGING_DIR%"
    goto :FAIL_EXIT
)

:: Clean backup after post-install verification
if exist "%TARGET_DIR%\CSXS\manifest.xml" (
    if exist "%BACKUP_DIR%" rmdir /s /q "%BACKUP_DIR%"
) else (
    echo [ERROR] Post-install verification failed. Restoring backup...
    if exist "%TARGET_DIR%" rmdir /s /q "%TARGET_DIR%"
    if "%HAD_PREVIOUS%"=="1" move /y "%BACKUP_DIR%" "%TARGET_DIR%" >nul
    goto :FAIL_EXIT
)

:: 5. Configure Adobe CEP PlayerDebugMode=1 in Windows Registry
echo [5/5] Configuring Adobe CEP Registry (PlayerDebugMode=1)...
for %%V in (7 8 9 10 11 12 13 14 15 16 17 18) do (
    reg add "HKCU\Software\Adobe\CSXS.%%V" /v PlayerDebugMode /t REG_SZ /d "1" /f >nul 2>&1
)
echo       Adobe CSXS.7 through CSXS.18 configured!

echo.
echo ============================================================================
echo   SUCCESS: SANTYPE EDITION HAS BEEN INSTALLED!
echo   Location: "%TARGET_DIR%"
echo.
echo   Next Steps:
echo   1. Launch (or restart) Adobe After Effects / Premiere Pro.
echo   2. Open: Window ^> Extensions ^> SANTYPE.
echo ============================================================================
echo.
if /I not "%~1"=="--nopause" pause
exit /b 0

:FAIL_EXIT
echo.
echo ============================================================================
echo   [FAILED] Installation did not complete. Please review the error above.
echo ============================================================================
echo.
if /I not "%~1"=="--nopause" pause
exit /b 1
