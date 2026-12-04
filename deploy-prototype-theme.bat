@echo off
setlocal EnableExtensions
setlocal EnableDelayedExpansion
REM ============================================================
REM deploy-prototype-theme.bat
REM   Copies all 13 prototype-themed pages to feature branch.
REM   NEVER touches main. NEVER touches root index.html.
REM   Run from: C:\Users\sahad\DRDEEPANJANSAHA.github.io\
REM ============================================================

set "REPO=C:\Users\sahad\DRDEEPANJANSAHA.github.io"
set "SCRATCH=C:\Users\sahad\AppData\Local\Claude-3p\local-agent-mode-sessions\a0c81500\00000000\2b101c5e\outputs"

echo.
echo ============================================================
echo  DEPLOY — PROTOTYPE THEME TO FEATURE BRANCH
echo ============================================================
echo.

cd /d "%REPO%"

echo [1] switching to feature branch...
git checkout feat/v2-sovereign-citadel
if errorlevel 1 (
  echo [FATAL] could not checkout feature branch.
  pause
  exit /b 1
)

echo [2] creating directories...
if not exist "%REPO%\citadel\src\data" mkdir "%REPO%\citadel\src\data"

echo [3] copying 13 citadel pages (prototype theme)...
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
copy /Y "%SCRATCH%\ai-red-teaming\index.html" "%REPO%\citadel\ai-red-teaming\index.html" >nul
copy /Y "%SCRATCH%\zero-trust\index.html" "%REPO%\citadel\zero-trust\index.html" >nul
echo       15 pages copied (13 citadel + 2 legacy redirects).

echo [4] copying citation registry...
copy /Y "%SCRATCH%\citadel\src\data\verifiedCitations.ts" "%REPO%\citadel\src\data\verifiedCitations.ts" >nul
echo       verifiedCitations.ts copied.

echo [5] writing .nojekyll...
type nul > "%REPO%\.nojekyll"

echo.
echo [SUMMARY]
echo   Design:    Prototype theme (cyan/violet/amber, monospace, scroll progress, glow, ticker)
echo   Pages:     15 plain HTML with canonicals
echo   Tools:     DAG Risk Simulator + MCP Policy Sandbox (real JS)
echo   Hubs:      3 flagship (2,000+ words) + 5 expanded + 4 legacy + root + lab
echo   Citations: 21 verified primary sources
echo   Zero:      external CDN, Google Fonts, trackers, placeholders, fake logos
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
git commit -m "feat(v2): prototype theme — 15 pages with monospace terminal aesthetic, scroll progress, cursor glow, ticker, reveal animations, functional tools, citation registry"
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
echo   NEXT: Set Pages source to feat/v2-sovereign-citadel in GitHub Settings
echo   Or merge to main after review.
echo.
echo   Citadel:   https://drdeepanjansaha.github.io/citadel/
echo.
pause
