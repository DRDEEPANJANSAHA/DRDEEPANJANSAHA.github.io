@echo off
setlocal EnableExtensions EnableDelayedExpansion
title APEX-AUTO v6.0 -- Emergency Rollback
cd /d "%~dp0"

echo.
echo ======================================================================
echo  APEX-AUTO v6.0 -- LOSSLESS EMERGENCY ROLLBACK
echo ======================================================================
echo.

git rev-parse --is-inside-work-tree >nul 2>&1
if errorlevel 1 (
    echo [FATAL] Not a git repository.
    pause
    exit /b 1
)

:: Detect main branch
git show-ref --verify --quiet refs/heads/main
if not errorlevel 1 (
    set "MAIN=main"
) else (
    git show-ref --verify --quiet refs/heads/master
    if not errorlevel 1 (
        set "MAIN=master"
    ) else (
        echo [FATAL] Neither 'main' nor 'master' found.
        pause
        exit /b 1
    )
)
echo [OK] Default branch: %MAIN%

:: Guard: no uncommitted changes
git status --porcelain | findstr /r "^.[ M]" >nul 2>&1
if errorlevel 1 (
    echo [OK] No unstaged modifications.
) else (
    echo [ABORT] Unstaged modifications exist. Commit or stash first.
    pause
    exit /b 1
)

:: List DR tags
echo [DR] Available pre-deploy tags:
git tag -l "dr-before-*" --sort=-version:refname
echo.

set /p "DR_TAG=Enter the DR tag to restore (e.g., dr-before-20261219-223522): "
if "%DR_TAG%"=="" (
    echo [ABORT] No tag entered.
    pause
    exit /b 1
)

:: Verify tag exists
git show-ref --verify --quiet "refs/tags/%DR_TAG%"
if errorlevel 1 (
    echo [ABORT] Tag '%DR_TAG%' not found.
    pause
    exit /b 1
)

echo.
echo [DR] Restoring %DR_TAG% to %MAIN% ...
git checkout %MAIN%
if errorlevel 1 (
    echo [ABORT] Failed to checkout %MAIN%.
    pause
    exit /b 1
)

git reset --hard "%DR_TAG%"
if errorlevel 1 (
    echo [ABORT] Failed to reset to %DR_TAG%.
    pause
    exit /b 1
)

echo [DR] Force pushing restored state to origin/%MAIN% ...
git push --force origin %MAIN%
if errorlevel 1 (
    echo [FATAL] Push failed. Your local repo is restored but remote is not.
    pause
    exit /b 1
)

echo.
echo ======================================================================
echo  ROLLBACK COMPLETE
echo ======================================================================
echo.
echo   Restored: %DR_TAG%
echo   Branch:   %MAIN%
echo   Status:   Live site reverted to pre-deploy state.
echo ======================================================================
pause
exit /b 0
