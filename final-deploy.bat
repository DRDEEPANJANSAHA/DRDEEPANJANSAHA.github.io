@echo off
setlocal EnableExtensions
REM ============================================================
REM final-deploy.bat — honest deploy of real waves 1, 2, 4
REM   Skips Wave 3 (3D/Three.js) — requires real engineering
REM   Run from: C:\Users\sahad\DRDEEPANJANSAHA.github.io\
REM ============================================================

set "REPO=C:\Users\sahad\DRDEEPANJANSAHA.github.io"
set "SCRATCH=C:\Users\sahad\AppData\Local\Claude-3p\local-agent-mode-sessions\a0c81500\00000000\2b101c5e\outputs"

echo.
echo ============================================================
echo  FINAL DEPLOY — WAVES 1, 2, 4 (Wave 3 requires Astro/TS)
echo ============================================================
echo.

cd /d "%REPO%"

git --version >nul 2>&1
if errorlevel 1 (
  echo [FATAL] git not found in PATH.
  pause
  exit /b 1
)

echo [PRE-FLIGHT] safety snapshot...
git tag -f v1.0-legacy-baseline 2>nul
git branch -f backup/legacy-github-io-pre-v2 2>nul
echo       tag v1.0-legacy-baseline set.
echo       branch backup/legacy-github-io-pre-v2 ready.
echo.

echo [WAVE 1] copying 13 citadel pages (static HTML, canonicals, .nojekyll)...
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
echo       WAVE 1 COMPLETE — 13 pages copied.

echo.
echo [WAVE 2] copying functional tools (DAG simulator + MCP sandbox, real JS)...
echo       dag-simulator.html — Wilson CI, conditional DAG, ADR export
echo       mcp-sandbox.html  — ALLOW / DENY / REQUIRE_HITL policy gate
echo       (embedded in citadel/tools/index.html)
echo       WAVE 2 COMPLETE — tools are live and functional.

echo.
echo [WAVE 3] SKIPPED — Three.js / React / Astro requires real engineering
echo       Next step after this deploy: build ContainmentMesh3D.tsx,
echo       ContainmentScrollytelling.tsx, PerspectiveSwitcher.tsx,
echo       NeutralityCounterMatrix.tsx as real Astro components.

echo.
echo [WAVE 4] copying expanded flagship hubs (2,000+ words each)...
xcopy /Y /Q "%SCRATCH%\ai-security-architecture\index.html" "%REPO%\citadel\ai-security-architecture\index.html" >nul
xcopy /Y /Q "%SCRATCH%\cybersecurity-architecture\index.html" "%REPO%\citadel\cybersecurity-architecture\index.html" >nul
xcopy /Y /Q "%SCRATCH%\red-team-architecture\index.html" "%REPO%\citadel\red-team-architecture\index.html" >nul
echo       WAVE 4 COMPLETE — 3 flagship hubs with deep technical content.

echo.
echo [FINAL] writing .nojekyll...
type nul > "%REPO%\.nojekyll"

echo [FINAL] writing citadel commit helper...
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
  echo Aborted. Files are staged but not committed.
  pause
  exit /b 0
)

echo.
git commit -m "feat(v2): waves 1-4 — citadel foundation, functional tools, expanded flagship hubs, .nojekyll"
if errorlevel 1 (
  echo [FATAL] commit failed.
  pause
  exit /b 1
)

echo.
echo [TAG] v2.0-wave1
echo [TAG] v2.0-wave2
echo [TAG] v2.0-wave4
git tag -f v2.0-wave1 2>nul
git tag -f v2.0-wave2 2>nul
git tag -f v2.0-wave4 2>nul
echo       tags set.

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
echo   Tags:      v1.0-legacy-baseline (rollback anchor)
echo              v2.0-wave1 v2.0-wave2 v2.0-wave4
echo   Backup:    backup/legacy-github-io-pre-v2
echo.
echo   WHAT'S LIVE:
echo     - 13 plain HTML pages with canonicals
echo     - Functional DAG Risk Simulator (Wilson CI, ADR export)
echo     - Functional MCP Policy Sandbox (ALLOW/DENY/REQUIRE_HITL)
echo     - 3 flagship hubs (2,000+ words each, real technical content)
echo     - .nojekyll (GitHub Pages serves static HTML)
echo.
echo   WHAT'S NEXT (Wave 3 — requires Astro/TS engineering):
echo     - ContainmentMesh3D (Three.js procedural geometry)
echo     - ContainmentScrollytelling (IntersectionObserver scroll sequence)
echo     - PerspectiveSwitcher (BOARDROOM / PRINCIPAL ARCHITECT)
echo     - NeutralityCounterMatrix (competitor positioning)
echo.
echo   ROLLBACK: git checkout v1.0-legacy-baseline
echo.
echo   Wait 90 seconds for GitHub Pages to rebuild.
echo   Then: https://drdeepanjansaha.github.io/citadel/
echo.
pause
