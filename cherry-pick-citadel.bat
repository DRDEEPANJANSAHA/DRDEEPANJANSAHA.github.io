@echo off
setlocal EnableExtensions
setlocal EnableDelayedExpansion
REM ============================================================
REM cherry-pick-citadel-to-main.bat
REM   Verifies ONLY citadel files are added to main.
REM   Aborts if any existing file would be modified.
REM   Run from: C:\Users\sahad\DRDEEPANJANSAHA.github.io\
REM ============================================================

set "REPO=C:\Users\sahad\DRDEEPANJANSAHA.github.io"
set "CITADEL_COMMIT=4850861"

echo.
echo ============================================================
echo  CHERRY-PICK CITADEL TO MAIN — WITH SAFETY CHECK
echo ============================================================
echo.

cd /d "%REPO%"

echo [CHECK] what files would change on main?
echo.
set "UNSAFE=0"
for /f "delims=" %%f in ('git diff --name-only main %CITADEL_COMMIT% 2^>nul') do (
  echo   %%f
  echo %%f | findstr /b /c:"citadel\" >nul
  if errorlevel 1 (
    echo   *** EXISTING FILE WOULD BE MODIFIED — ABORTING ***
    set "UNSAFE=1"
  )
)
echo.
if !UNSAFE! equ 1 (
  echo [ABORT] existing files would be touched. Nothing changed.
  pause
  exit /b 1
)
echo [PASS] only new citadel files. safe to proceed.
echo.

echo [1/4] checking out main...
git checkout main
if errorlevel 1 (
  echo [FATAL] could not checkout main.
  pause
  exit /b 1
)

echo [2/4] cherry-picking citadel commit...
git cherry-pick %CITADEL_COMMIT% --strategy=recursive -Xtheirs
if errorlevel 1 (
  echo [FATAL] cherry-pick failed.
  echo        Resolve conflicts manually, then: git cherry-pick --continue
  pause
  exit /b 1
)
echo       cherry-pick clean.

echo [3/4] verifying main files...
echo       files added:
for /f "delims=" %%f in ('git diff --name-only main~1 main 2^>nul') do (
  echo       + %%f
)

echo [4/4] pushing to origin/main...
git push
if errorlevel 1 (
  echo [FATAL] push failed.
  pause
  exit /b 1
)

echo.
echo ============================================================
echo  DONE
echo ============================================================
echo.
echo   Main:      updated with citadel files only
echo   Root site: unchanged
echo   Citadel:   https://drdeepanjansaha.github.io/citadel/
echo   Rollback:  git revert HEAD
echo.
pause
