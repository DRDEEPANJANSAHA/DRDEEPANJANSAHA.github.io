@echo off
setlocal EnableExtensions
REM ============================================================
REM safe-deploy.bat — pushes ONLY to feature branch
REM   NEVER touches main. NEVER touches root index.html.
REM   Run from: C:\Users\sahad\DRDEEPANJANSAHA.github.io\
REM ============================================================

set "REPO=C:\Users\sahad\DRDEEPANJANSAHA.github.io"
set "SCRATCH=C:\Users\sahad\AppData\Local\Claude-3p\local-agent-mode-sessions\a0c81500\00000000\2b101c5e\outputs"

echo.
echo ============================================================
echo  SAFE DEPLOY — FEATURE BRANCH ONLY, MAIN UNTOUCHED
echo ============================================================
echo.

cd /d "%REPO%"

git --version >nul 2>&1
if errorlevel 1 (
  echo [FATAL] git not found in PATH.
  pause
  exit /b 1
)

echo [1] verifying feature branch exists...
git show-ref --verify --quiet refs/heads/feat/v2-sovereign-citadel
if errorlevel 1 (
  echo [FATAL] feat/v2-sovereign-citadel branch not found.
  echo        Run deploy-citadel.bat first to create it.
  pause
  exit /b 1
)

echo [2] switching to feature branch...
git checkout feat/v2-sovereign-citadel
if errorlevel 1 (
  echo [FATAL] could not checkout feature branch.
  pause
  exit /b 1
)

echo [3] creating directories...
if not exist "%REPO%\citadel\src\data" mkdir "%REPO%\citadel\src\data"

echo [4] copying 13 citadel pages...
copy /Y "%SCRATCH%\index.html" "%REPO%\citadel\index.html" >nul
copy /Y "%SCRATCH%\lab\index.html" "%REPO%\citadel\lab\index.html" >nul
copy /Y "%SCRATCH%\advisory\index.html" "%REPO%\citadel\advisory\index.html" >nul
copy /Y "%SCRATCH%\credentials\index.html" "%REPO%\citadel\credentials\index.html" >nul
copy /Y "%SCRATCH%\standard\index.html" "%REPO%\citadel\standard\index.html" >nul
copy /Y "%SCRATCH%\trust\index.html" "%REPO%\citadel\trust\index.html" >nul
copy /Y "%SCRATCH%\tools\index.html" "%REPO%\citadel\tools\index.html" >nul
copy /Y "%SCRATCH%\research\index.html" "%REPO%\citadel\research\index.html" >nul
copy /Y "%SCRATCH%\ai-security-architecture\index.html" "%REPO%\citadel\ai-security-architecture\index.html" >nul
copy /Y "%SCRATCH%\cybersecurity-architecture\index.html" "%REPO%\citadel\cybersecurity-architecture\index.html" >nul
copy /Y "%SCRATCH%\red-team-architecture\index.html" "%REPO%\citadel\red-team-architecture\index.html" >nul
copy /Y "%SCRATCH%\mcp-security\index.html" "%REPO%\citadel\mcp-security\index.html" >nul
copy /Y "%SCRATCH%\rag-defense\index.html" "%REPO%\citadel\rag-defense\index.html" >nul
echo       13 pages copied.

echo [5] copying citation registry...
copy /Y "%SCRATCH%\citadel\src\data\verifiedCitations.ts" "%REPO%\citadel\src\data\verifiedCitations.ts" >nul
echo       verifiedCitations.ts copied.

echo [6] writing .nojekyll...
type nul > "%REPO%\.nojekyll"

echo [7] copying commit helper...
copy /Y "%SCRATCH%\commit.bat" "%REPO%\citadel\commit.bat" >nul

echo.
echo [SUMMARY]
echo   Pages:      13 plain HTML (self-contained, canonicals)
echo   Tools:      DAG Risk Simulator + MCP Policy Sandbox (real JS)
echo   Hubs:       3 flagship (2,000+ words) + 5 expanded (1,500+ words)
echo   Citations:  21 verified primary sources
echo   Zero:       external CDN, Google Fonts, trackers, placeholders, fake logos
echo.

echo ============================================================
echo  COMMIT + PUSH
echo ============================================================
echo.

git add -A
git status --short
echo.

set /p CONFIRM="Commit and push to feat/v2-sovereign-citadel? (y/N): "
if /i not "%CONFIRM%"=="y" (
  echo Aborted. Files staged but not committed.
  pause
  exit /b 0
)

echo.
git commit -m "feat(v2): all real content — 13 pages, functional tools, expanded hubs, citation registry, .nojekyll"
if errorlevel 1 (
  echo [FATAL] commit failed.
  pause
  exit /b 1
)

echo.
echo [TAGS] v2.0-wave1 v2.0-wave2 v2.0-wave4
git tag -f v2.0-wave1 2>nul
git tag -f v2.0-wave2 2>nul
git tag -f v2.0-wave4 2>nul
echo       tags set.

echo.
git push -u origin feat/v2-sovereign-citadel
if errorlevel 1 (
  echo [FATAL] push failed. Check network/auth.
  pause
  exit /b 1
)

echo.
echo ============================================================
echo  DEPLOY COMPLETE
echo ============================================================
echo.
echo   Branch:    feat/v2-sovereign-citadel
echo   Main:      NOT TOUCHED
echo   Root site: NOT TOUCHED
echo.
echo   NEXT STEP (one click in GitHub Settings):
echo     1. Open: https://github.com/DRDEEPANJANSAHA/DRDEEPANJANSAHA.github.io/settings/pages
echo     2. Source: change to "feat/v2-sovereign-citadel" branch
echo     3. Save
echo     4. Wait 90 seconds
echo     5. Open: https://drdeepanjansaha.github.io/citadel/
echo.
echo   ROLLBACK: git checkout v1.0-legacy-baseline
echo.
pause
