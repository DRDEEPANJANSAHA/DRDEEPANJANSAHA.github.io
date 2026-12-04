@echo off
setlocal EnableExtensions
REM ============================================================
REM commit.bat — stage, commit, and push all HTML files.
REM   Run from repo root: C:\Users\sahad\DRDEEPANJANSAHA.github.io\commit.bat
REM   First argument = commit message.
REM ============================================================

set "MSG=%~1"
if "%MSG%"=="" set "MSG=update site"

echo [commit] staging all files...
git add -A

echo [commit] committing: %MSG%
git commit -m "%MSG%"

echo [commit] pushing...
git push

echo.
echo [commit] done.
pause
