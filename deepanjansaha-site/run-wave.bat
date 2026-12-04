@echo off
REM ============================================================
REM run-wave.bat - build + QA gates + tag for a wave
REM Usage:  run-wave.bat <N>       e.g. run-wave.bat 1
REM Runs:   npm run build
REM         node scripts/verify-url-parity.mjs
REM         node scripts/hostile-site-audit.mjs
REM         git add -A && git commit && git tag v2.0-wave<N>
REM Both QA scripts must exit 0 or the tag is NOT created.
REM ============================================================

setlocal
set "N=%~1"
if "%N%"=="" (
    echo Usage: run-wave.bat ^<N^>  where N is the wave number
    pause
    exit /b 1
)
set "TAG=v2.0-wave%N%"

echo [wave %N%] building...
npm run build
if errorlevel 1 (
    echo [wave %N%] BUILD FAILED - no tag created.
    pause
    exit /b 1
)

echo [wave %N%] syncing preserved Apex 100 libraries into dist...
set "DIST=%CD%\dist\cloudflare\static"
if exist "%CD%\apex-gen\topics\topics-red-team.jsonl" (
    set "REPO=%DIST%"
    pushd "%CD%\apex-gen"
    python build.py
    popd
) else (
    echo [wave %N%] WARN: apex-gen topics not found - copy apex-gen/ (with topics/) into this repo first.
    echo          URL parity will FAIL until /apex/ and /apex-cyber/ exist in dist.
)

echo [wave %N%] QA gate 1: URL parity...
node scripts/verify-url-parity.mjs
if errorlevel 1 (
    echo [wave %N%] PARITY FAILED - no tag created.
    pause
    exit /b 1
)

echo [wave %N%] QA gate 2: hostile audit...
node scripts/hostile-site-audit.mjs
if errorlevel 1 (
    echo [wave %N%] HOSTILE AUDIT FAILED - no tag created.
    pause
    exit /b 1
)

echo [wave %N%] QA passed - committing and tagging %TAG%
git add -A
git commit -m "v2.0-wave%N%: build + QA gates passed"
git tag -a %TAG% -m "Wave %N% ship point (QA clean)"
echo [wave %N%] DONE. Rollback point: %TAG%
