@echo off
setlocal EnableExtensions
REM ============================================================
REM run-wave.bat v4 - build + QA gates + tag
REM   Lives at <repo>\deepanjansaha-site\run-wave.bat
REM   Usage:  deepanjansaha-site\run-wave.bat <N>
REM
REM   - Resolves Node (PATH, fnm multishell, or fnm install dirs)
REM   - Static site output is <project>\dist (NOT dist\cloudflare\static,
REM     which holds only the server runtime)
REM   - Carries pre-built apex/apex-cyber detail pages into dist (no python)
REM   - Both QA gates must pass or no tag is created
REM ============================================================

set "N=%~1"
if "%N%"=="" (
  echo Usage: run-wave.bat ^<N^>
  pause
  exit /b 1
)
set "TAG=v2.0-wave%N%"

REM ---- Node: Tier 1 (PATH) ----
where node >nul 2>nul
if not errorlevel 1 goto node_ok

REM ---- Node: Tier 2 (fnm multishell) ----
for /f "delims=" %%i in ('fnm path 2^>nul') do set "PATH=%%i;%PATH%"
where node >nul 2>nul
if not errorlevel 1 goto node_ok

REM ---- Node: Tier 3 (direct fnm install dirs, both roots) ----
for /d %%d in ("%APPDATA%\fnm\node-versions\*") do if exist "%%d\install\node.exe" set "PATH=%%d\install;%PATH%"
for /d %%d in ("%LOCALAPPDATA%\fnm\node-versions\*") do if exist "%%d\install\node.exe" set "PATH=%%d\install;%PATH%"
where node >nul 2>nul
if not errorlevel 1 goto node_ok

echo [ERROR] Node not found by any method.
echo   In a PowerShell window run ONCE:  fnm default 26
echo   Then re-run this batch.
pause
exit /b 1

:node_ok
echo [wave %N%] node =
where node

REM ---- locate dirs (this script sits in <repo>\deepanjansaha-site) ----
cd /d "%~dp0"
set "PROJ=%CD%"
set "REPO=%CD%\.."
set "DIST=%CD%\dist"

REM QA scripts resolve dist/ relative to process.cwd() - run from PROJ.
cd /d "%PROJ%"

echo [wave %N%] building citadel...
call npm run build
if errorlevel 1 (
  echo [wave %N%] BUILD FAILED - no tag created. Read the error above.
  pause
  exit /b 1
)

REM ---- carry pre-built Apex detail pages into dist (NO python) ----
REM Keeps the Astro-built hub index.html; copies only the 100 detail pages each.
for %%L in (apex apex-cyber) do (
  if exist "%REPO%\%%L\*.html" (
    if not exist "%DIST%\%%L" mkdir "%DIST%\%%L"
    for %%F in ("%REPO%\%%L\*.html") do if /i not "%%~nF"=="index" copy /Y "%%F" "%DIST%\%%L\" >nul
    echo [wave %N%] copied %%L detail pages into dist
  ) else (
    echo [wave %N%] WARN: ..\%%L missing - legacy detail pages will 404; hub still builds
  )
)

REM ---- normalize legacy pages + emit apex-sitemap.xml ----
echo [wave %N%] normalizing legacy pages...
node "%PROJ%\scripts\normalize-legacy-apex.mjs"

REM ---- QA gate 1: URL parity ----
echo [wave %N%] QA gate 1: URL parity...
node "%PROJ%\scripts\verify-url-parity.mjs"
if errorlevel 1 (
  echo [wave %N%] PARITY FAILED - no tag created. Fix the missing route, re-run.
  pause
  exit /b 1
)

REM ---- QA gate 2: hostile audit ----
echo [wave %N%] QA gate 2: hostile audit...
node "%PROJ%\scripts\hostile-site-audit.mjs"
if errorlevel 1 (
  echo [wave %N%] HOSTILE AUDIT FAILED - no tag created. Fix the listed files, re-run.
  pause
  exit /b 1
)

REM ---- commit + tag at the repo root ----
git -C "%REPO%" add -A
git -C "%REPO%" commit -m "v2.0-wave%N%: build + QA gates passed"
git -C "%REPO%" tag -a %TAG% -m "Wave %N% ship point (QA clean)"
if errorlevel 1 (
  echo [wave %N%] build + QA passed; nothing new to commit.
) else (
  echo [wave %N%] tagged %TAG%
)

echo.
echo [wave %N%] DONE. Rollback point: %TAG%
pause
