@echo off
setlocal EnableExtensions
setlocal EnableDelayedExpansion
REM ============================================================
REM verify-then-merge.bat — shows everything before touching main
REM   NEVER modifies anything. Just reports.
REM   Run from: C:\Users\sahad\DRDEEPANJANSAHA.github.io\
REM ============================================================

set "REPO=C:\Users\sahad\DRDEEPANJANSAHA.github.io"

echo.
echo ============================================================
echo  VERIFY BEFORE MERGE — READ ONLY, NO CHANGES
echo ============================================================
echo.

cd /d "%REPO%"

echo [1] current branch:
git branch --show-current
echo.

echo [2] feature branch files (citadel/ only):
git ls-tree -r --name-only feat/v2-sovereign-citadel | findstr /b "citadel\" | sort
echo.

echo [3] main branch files (citadel/ only):
git ls-tree -r --name-only main | findstr /b "citadel\" | sort
echo.

echo [4] files ON FEATURE but NOT on main (would be ADDED):
for /f "delims=" %%f in ('git diff --name-status main..feat/v2-sovereign-citadel 2^>nul ^| findstr "^A"') do (
  for /f "tokens=2" %%p in ("%%f") do echo   + %%p
)
echo.

echo [5] files on BOTH branches but DIFFERENT (would be MODIFIED):
for /f "delims=" %%f in ('git diff --name-status main..feat/v2-sovereign-citadel 2^>nul ^| findstr "^M"') do (
  for /f "tokens=3" %%p in ("%%f") do echo   ~ %%p
)
echo.

echo [6] files on main but NOT on feature (would be UNTOUCHED):
for /f "delims=" %%f in ('git diff --name-status feat/v2-sovereign-citadel..main 2^>nul ^| findstr "^A"') do (
  for /f "tokens=2" %%p in ("%%f") do echo   - %%p
)
echo.

echo ============================================================
echo  SUMMARY
echo ============================================================
echo.
echo   If [4] shows only citadel/ files and [5] is empty:
echo     Safe to merge. Run: git checkout main ^& git merge feat/v2-sovereign-citadel --no-edit
echo.
echo   If [5] shows any non-citadel files:
echo     NOT safe. Investigate before merging.
echo.
echo   Main branch itself is NEVER modified by this script.
echo.
pause
