@echo off
setlocal
REM ============================================================
REM  APEX 100 + CYBER 100 — FULL BUILD + PUSH (v2)
REM  1. Generates cyber topics (gen_cyber.py)
REM  2. Builds all pages (build.py — auto-discovers topics-*.jsonl)
REM  3. Commits + pushes
REM  4. Proves local HEAD == remote HEAD before saying DONE
REM ============================================================
set REPO=C:\Users\sahad\DRDEEPANJANSAHA.github.io
set SCRIPT_DIR=%~dp0

echo.
echo ====================================================
echo  APEX 100 + CYBER 100 — BUILD + PUSH
echo ====================================================
echo.

REM ── PHASE 1: Generate cyber topics ─────────────────────────────
echo [1/5] Generating cyber topics...
cd /d "%SCRIPT_DIR%"
python "%SCRIPT_DIR%gen_cyber.py"
if errorlevel 1 (
  echo FAILED: gen_cyber.py errored
  pause
  exit /b 1
)

REM ── PHASE 2: Build all pages ───────────────────────────────────
echo.
echo [2/5] Building pages...
if not exist "%SCRIPT_DIR%build.py" (
  echo FAILED: build.py not found
  pause
  exit /b 1
)
if not exist "%REPO%" (
  echo FAILED: REPO not found at %REPO%
  pause
  exit /b 1
)

cd /d "%REPO%"
python "%SCRIPT_DIR%build.py"
if errorlevel 1 (
  echo FAILED: build.py errored
  pause
  exit /b 1
)

REM Count HTML files
set /a TOTAL=0
for %%D in ("%REPO%\apex" "%REPO%\apex-cyber") do (
  if exist "%%D" (
    for %%F in ("%%D\*.html") do set /a TOTAL+=1
  )
)
echo [verify] %TOTAL% HTML files found
if %TOTAL% LSS 100 (
  echo FAILED: expected 100+ HTML files, got %TOTAL%
  pause
  exit /b 1
)

REM ── PHASE 3: Git identity ──────────────────────────────────────
echo.
echo [3/5] Git identity...
cd /d "%REPO%"
git config user.name >nul 2>&1
if errorlevel 1 git config user.name "DRDEEPANJANSAHA"
git config user.email >nul 2>&1
if errorlevel 1 git config user.email "DRDEEPANJANSAHA@users.noreply.github.com"

REM ── PHASE 4: Commit + Push ─────────────────────────────────────
echo.
echo [4/5] Committing...
git add -A
if errorlevel 1 (
  echo FAILED: git add
  pause
  exit /b 1
)

git commit -m "Apex 100 + Cyber 100: 200 problem-statement pages, dual hubs, sitemap" || (
  echo [check] commit failed — checking if nothing-to-commit...
  git status --porcelain >nul 2>&1
  if not errorlevel 1 (
    echo [ok] nothing to commit, continuing
  ) else (
    echo FAILED: changes still uncommitted
    pause
    exit /b 1
  )
)

echo.
echo [5/5] Pushing...
git push origin main
if errorlevel 1 (
  echo [retry] push rejected — rebasing...
  git pull origin main --rebase
  if errorlevel 1 (
    echo FAILED: rebase conflict — resolve manually
    pause
    exit /b 1
  )
  git push origin main
  if errorlevel 1 (
    echo FAILED: push still failing
    pause
    exit /b 1
  )
)

REM ── PHASE 6: Proof ─────────────────────────────────────────────
echo.
echo [6/6] Verifying push...
git fetch origin main >nul 2>&1
for /f "tokens=1" %%a in ('git rev-parse HEAD') do set LOCAL=%%a
for /f "tokens=1" %%b in ('git rev-parse origin/main') do set REMOTE=%%b

if "%LOCAL%"=="" (
  echo FAILED: could not read local HEAD
  pause
  exit /b 1
)
if "%REMOTE%"=="" (
  echo FAILED: could not read remote HEAD
  pause
  exit /b 1
)

if "%LOCAL%"=="%REMOTE%" (
  echo.
  echo ====================================================
  echo  DONE — PUSHED AND PROVEN
  echo  local  = %LOCAL:~0,12%...
  echo  remote = %REMOTE:~0,12%...
  echo ====================================================
  echo.
  echo  Test in a PRIVATE window:
  echo    https://drdeepanjansaha.github.io/apex/
  echo    https://drdeepanjansaha.github.io/apex-cyber/
  echo    https://drdeepanjansaha.github.io/sitemap.xml
  echo.
  echo  Post-publish (one-time):
  echo    1. GSC - URL Inspection: /apex/ + /apex-cyber/ + /
  echo    2. GSC - Sitemaps - resubmit /sitemap.xml
  echo    3. Tomorrow: one IndexNow ping from phone
  echo.
) else (
  echo FAILED: local (%LOCAL:~0,12%...) != remote (%REMOTE:~0,12%...)
  echo Re-run this .bat to retry.
  pause
  exit /b 1
)

pause
