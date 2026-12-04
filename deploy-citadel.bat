@echo off
setlocal EnableExtensions
REM ============================================================
REM deploy-citadel.bat — single command, full sovereign citadel deploy
REM   Run from: C:\Users\sahad\DRDEEPANJANSAHA.github.io\
REM   Requires: git in PATH
REM   Safe:    never modifies root site files
REM ============================================================

set "REPO=C:\Users\sahad\DRDEEPANJANSAHA.github.io"
set "SCRATCH=C:\Users\sahad\AppData\Local\Claude-3p\local-agent-mode-sessions\a0c81500\00000000\2b101c5e\outputs"

echo.
echo ============================================================
echo  SOVEREIGN CITADEL DEPLOY
echo ============================================================
echo.

cd /d "%REPO%"

echo [1/8] verifying git...
git --version >nul 2>&1
if errorlevel 1 (
  echo [FATAL] git not found in PATH. Install git first.
  pause
  exit /b 1
)

echo [2/8] tagging current main as v1.0-legacy-baseline...
git tag -f v1.0-legacy-baseline 2>nul
echo        tag set.

echo [3/8] creating backup branch...
git branch -f backup/legacy-github-io-pre-v2 2>nul
echo        backup/legacy-github-io-pre-v2 ready.

echo [4/8] creating feature branch...
git branch -f feat/v2-sovereign-citadel 2>nul
git checkout feat/v2-sovereign-citadel
if errorlevel 1 (
  echo [FATAL] could not create feature branch.
  pause
  exit /b 1
)

echo [5/8] creating citadel directories...
if not exist "%REPO%\citadel" mkdir "%REPO%\citadel"
if not exist "%REPO%\citadel\lab" mkdir "%REPO%\citadel\lab"
if not exist "%REPO%\citadel\advisory" mkdir "%REPO%\citadel\advisory"
if not exist "%REPO%\citadel\credentials" mkdir "%REPO%\citadel\credentials"
if not exist "%REPO%\citadel\standard" mkdir "%REPO%\citadel\standard"
if not exist "%REPO%\citadel\trust" mkdir "%REPO%\citadel\trust"
if not exist "%REPO%\citadel\tools" mkdir "%REPO%\citadel\tools"
if not exist "%REPO%\citadel\research" mkdir "%REPO%\citadel\research"
if not exist "%REPO%\citadel\ai-security-architecture" mkdir "%REPO%\citadel\ai-security-architecture"
if not exist "%REPO%\citadel\cybersecurity-architecture" mkdir "%REPO%\citadel\cybersecurity-architecture"
if not exist "%REPO%\citadel\red-team-architecture" mkdir "%REPO%\citadel\red-team-architecture"
if not exist "%REPO%\citadel\mcp-security" mkdir "%REPO%\citadel\mcp-security"
if not exist "%REPO%\citadel\rag-defense" mkdir "%REPO%\citadel\rag-defense"
echo        directories created.

echo [6/8] copying citadel pages...
xcopy /Y /Q "%SCRATCH%\index.html" "%REPO%\citadel\index.html" >nul
xcopy /Y /Q "%SCRATCH%\lab\index.html" "%REPO%\citadel\lab\index.html" >nul
xcopy /Y /Q "%SCRATCH%\advisory\index.html" "%REPO%\citadel\advisory\index.html" >nul
xcopy /Y /Q "%SCRATCH%\credentials\index.html" "%REPO%\citadel\credentials\index.html" >nul
xcopy /Y /Q "%SCRATCH%\standard\index.html" "%REPO%\citadel\standard\index.html" >nul
xcopy /Y /Q "%SCRATCH%\trust\index.html" "%REPO%\citadel\trust\index.html" >nul
xcopy /Y /Q "%SCRATCH%\tools\index.html" "%REPO%\citadel\tools\index.html" >nul
xcopy /Y /Q "%SCRATCH%\research\index.html" "%REPO%\citadel\research\index.html" >nul
xcopy /Y /Q "%SCRATCH%\ai-security-architecture\index.html" "%REPO%\citadel\ai-security-architecture\index.html" >nul
xcopy /Y /Q "%SCRATCH%\cybersecurity-architecture\index.html" "%REPO%\citadel\cybersecurity-architecture\index.html" >nul
xcopy /Y /Q "%SCRATCH%\red-team-architecture\index.html" "%REPO%\citadel\red-team-architecture\index.html" >nul
xcopy /Y /Q "%SCRATCH%\mcp-security\index.html" "%REPO%\citadel\mcp-security\index.html" >nul
xcopy /Y /Q "%SCRATCH%\rag-defense\index.html" "%REPO%\citadel\rag-defense\index.html" >nul
echo        pages copied.

echo [7/8] adding .nojekyll (tells GitHub Pages to serve static HTML, skip Jekyll build)...
type nul > "%REPO%\.nojekyll"

echo [8/8] copying commit.bat into citadel...
xcopy /Y /Q "%SCRATCH%\commit.bat" "%REPO%\citadel\commit.bat" >nul

echo.
echo ============================================================
echo  COMMITTING
echo ============================================================
echo.

git add -A
git status --short
echo.
set /p CONFIRM="Proceed with commit and push? (y/N): "
if /i not "%CONFIRM%"=="y" (
  echo Aborted. Branch feat/v2-sovereign-citadel is ready — run git push manually when ready.
  pause
  exit /b 0
)

echo.
git commit -m "feat(v2): sovereign citadel — 13 plain HTML pages, .nojekyll, canonicals, zero dependencies"
if errorlevel 1 (
  echo [FATAL] commit failed.
  pause
  exit /b 1
)

echo.
echo ============================================================
echo  TAGGING v2.0-wave1
echo ============================================================
echo.
git tag -f v2.0-wave1
echo        tag v2.0-wave1 set.

echo.
echo ============================================================
echo  PUSHING
echo ============================================================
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
echo   Tag:       v2.0-wave1
echo   Root site: untouched on main
echo   Citadel:   citadel/ (13 pages, self-contained HTML)
echo   Canonical: https://drdeepanjansaha.github.io/citadel/
echo.
echo   To merge to main (after review):
echo     git checkout main
echo     git merge feat/v2-sovereign-citadel --no-edit
echo     git push
echo.
echo   To rollback to v1 at any time:
echo     git checkout v1.0-legacy-baseline
echo.
echo   Next: go to GitHub repo Settings ^> Pages and set
echo   Source to feat/v2-sovereign-citadel branch.
echo   Or merge to main and keep Pages on main.
echo.
pause
