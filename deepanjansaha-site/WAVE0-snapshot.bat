@echo off
REM ============================================================
REM WAVE 0 - PRE-FLIGHT SAFETY SNAPSHOT (run from repo root)
REM ============================================================

echo [Wave 0] Creating immutable legacy baseline...

git add -A
git commit -m "chore: freeze legacy state before v2 migration"
git branch backup/legacy-github-io-pre-v2
git tag -a v1.0-legacy-baseline -m "Legacy github.io baseline - pre v2-sovereign-citadel"

echo [Wave 0] Creating feature branch...
git checkout -b feat/v2-sovereign-citadel

echo [Wave 0] Done.
echo   rollback = git checkout v1.0-legacy-baseline
echo   feature branch: feat/v2-sovereign-citadel
pause
