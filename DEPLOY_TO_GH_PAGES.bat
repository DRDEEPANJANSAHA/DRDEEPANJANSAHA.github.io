@echo off
setlocal EnableExtensions EnableDelayedExpansion
title APEX-AUTO v6.0 -- Deploy to GitHub Pages
cd /d "%~dp0"

:: ============================================================================
:: CONFIGURATION
:: ============================================================================
set REPO_MODE=SITE
set DEPLOY_MODE=LIVE
set SITE_URL=https://drdeepanjansaha.github.io/
set USERPROFILE_ESC=%USERPROFILE%

:: ============================================================================
:: PRE-FLIGHT
:: ============================================================================
echo.
echo ======================================================================
echo  APEX-AUTO v6.0 -- DEPLOY TO GITHUB PAGES
echo  Mode: %DEPLOY_MODE% ^| Repo: %REPO_MODE%
echo ======================================================================
echo.

git rev-parse --is-inside-work-tree >nul 2>&1
if errorlevel 1 (
    echo [FATAL] Not a git repository.
    pause
    exit /b 1
)
echo [OK] Git repository detected.

for /f "delims=" %%r in ('git remote -v ^| findstr /i "fetch" 2^>^&1') do set "REMOTE_LINE=%%r"
echo [INFO] Remote: %REMOTE_LINE%

git show-ref --verify --quiet refs/heads/main
if not errorlevel 1 (
    set "MAIN=main"
) else (
    git show-ref --verify --quiet refs/heads/master
    if not errorlevel 1 (
        set "MAIN=master"
    ) else (
        echo [FATAL] Neither 'main' nor 'master' found.
        pause
        exit /b 1
    )
)
echo [OK] Default branch: %MAIN%

for /f "delims=" %%b in ('git branch --show-current') do set "CURRENT_BRANCH=%%b"
echo [OK] Current branch: %CURRENT_BRANCH%

:: Suppress git push progress (dots on stderr cause cmd.exe parse errors)
git config --global push.progress suppress >nul 2>&1

:: ============================================================================
:: DISASTER RECOVERY BACKUP
:: ============================================================================
for /f %%t in ('powershell -NoProfile -Command "Get-Date -Format yyyyMMdd-HHmmss"') do set "TS=%%t"
set "DR_TAG=dr-before-%TS%"
set "SCRIPT_NAME=%~n0%"
set "BACKUP_DIR=%USERPROFILE_ESC%\APEX_DR_BACKUPS\%SCRIPT_NAME%\%TS%"

echo [DR] Creating pre-deploy snapshot ...
git tag "%DR_TAG%" HEAD 2>nul
if errorlevel 1 (
    for /f %%r in ('powershell -NoProfile -Command "[guid]::NewGuid().ToString().Substring(0,8)"') do set "SUFFIX=%%r"
    set "DR_TAG=dr-before-%TS%-!SUFFIX!"
    git tag "!DR_TAG!" HEAD
)
echo [DR] Tag: %DR_TAG%

echo [DR] Creating offline backup ...
powershell -NoProfile -Command ^
 "$bd = '%BACKUP_DIR%';" ^
 "New-Item -ItemType Directory -Path $bd -Force | Out-Null;" ^
 "$bundle = Join-Path $bd 'repo_full.bundle';" ^
 "Write-Host '[DR] Creating bundle (timeout 30s)...';" ^
 "$p = Start-Process -FilePath 'git' -ArgumentList 'bundle','create',\"$bundle\",'--all' -NoNewWindow -Wait -PassThru -RedirectStandardError (Join-Path $bd 'bundle_err.log');" ^
 "if ($p.ExitCode -eq 0) { Write-Host \"[DR] Bundle: $bundle\" } else { Write-Host '[WARN] Bundle failed or timed out; tag-only backup.' };" ^
 "Write-Host '[DR] Creating working tree zip...';" ^
 "$wt = Join-Path $bd 'working_tree.zip';" ^
 "if (Test-Path $wt) { Remove-Item $wt -Force };" ^
 "Add-Type -Assembly System.IO.Compression.FileSystem;" ^
 "$zip = [System.IO.Compression.ZipFile]::Open($wt, 'Create');" ^
 "$root = (Get-Location).Path;" ^
 "Get-ChildItem -Recurse -File | Where-Object { $_.FullName -notmatch '\\.git\\|node_modules\\|_site\\' } | ForEach-Object {" ^
 "  $rel = $_.FullName.Substring($root.Length + 1);" ^
 "  $entry = $zip.CreateEntry($rel); $stream = $entry.Open(); $fs = [System.IO.File]::OpenRead($_.FullName); $fs.CopyTo($stream); $fs.Close(); $stream.Close();" ^
 "};" ^
 "$zip.Dispose();" ^
 "Write-Host \"[DR] Working tree zip: $wt\""
echo [DR] Backup complete.

:: ============================================================================
:: PRE-COMMIT CLEANUP: .gitignore BEFORE git add -A
:: ============================================================================
echo [CLEAN] Updating .gitignore to exclude temp files ...
powershell -NoProfile -Command ^
 "$ig = '.gitignore';" ^
 "$entries = @('_apex_l2.ps1', '_apex_sitemap.ps1', '_commit_msg.txt', '_apex_smoke.ps1', '_site/', '__pycache__/', '*.pyc', '.apex_backups/', 'APEX_DR_BACKUPS/', 'CHG_*.bat', 'EMERGENCY_ROLLBACK.bat');" ^
 "if (-not (Test-Path $ig)) { Set-Content -Path $ig -Value '# APEX Auto-Generated' };" ^
 "$existing = Get-Content $ig -ErrorAction SilentlyContinue;" ^
 "foreach ($e in $entries) { if ($existing -notcontains $e) { Add-Content $ig $e } };" ^
 "Write-Host '[CLEAN] .gitignore updated.'"

:: Remove previously-tracked temp files (native cmd, no redirection inside PowerShell)
git rm --cached --ignore-unmatch _apex_l2.ps1 _apex_sitemap.ps1 _commit_msg.txt _apex_smoke.ps1 2>nul
echo [CLEAN] Temp files removed from index.

:: ============================================================================
:: L2 VALIDATION GATE -- only modified+untracked files, skip deploy script and .pdfs
:: ============================================================================
echo.
echo [L2] Running fail-closed validation gate ...

powershell -NoProfile -ExecutionPolicy Bypass -Command ^
 "$repoMode = '%REPO_MODE%';" ^
 "$errors = 0;" ^
 "$deployScript = '%SCRIPT_NAME%.bat';" ^
 "$checkFiles = @();" ^
 "$checkFiles += git -c core.quotepath=false diff --name-only --diff-filter=ACMR;" ^
 "$checkFiles += git ls-files --others --exclude-standard;" ^
 "$checkFiles = $checkFiles | Where-Object { $_ -and $_ -ne $deployScript -and $_ -ne '_apex_l2.ps1' -and $_ -notmatch '\\.pdf$' } | Sort-Object -Unique;" ^
 "foreach ($f in $checkFiles) {" ^
 "  if (-not (Test-Path $f)) { continue };" ^
 "  $c = Get-Content $f -Raw -ErrorAction SilentlyContinue;" ^
 "  if (-not $c) { continue };" ^
 "  if ($c -match 'SAHA31') { Write-Host \"[L2 BLOCK] SAHA31 in $f\"; $errors++ };" ^
 "  if ($c -match 'googlesecurity\.cv') { Write-Host \"[L2 BLOCK] googlesecurity.cv in $f\"; $errors++ };" ^
 "  if ($c -match 'FAQPage') { Write-Host \"[L2 BLOCK] Retired FAQPage schema in $f\"; $errors++ };" ^
 "  if ($c -match 'HowTo') { Write-Host \"[L2 BLOCK] Retired HowTo schema in $f\"; $errors++ };" ^
 "};" ^
 "if ($repoMode -eq 'SITE' -and (Test-Path 'llms.txt')) { Write-Host '[L2 WARN] llms.txt at marketing root in SITE mode.' };" ^
 "if (-not (Test-Path '.nojekyll')) { Write-Host '[L2 WARN] .nojekyll missing.' };" ^
 "if ($errors -gt 0) { Write-Host '[L2] VALIDATION FAILED.'; exit 1 };" ^
 "Write-Host '[L2] All checks passed.'"
if errorlevel 1 (
    echo.
    echo [FATAL] L2 validation gate blocked the deploy.
    echo [DR] Restore: git checkout %CURRENT_BRANCH% ^& git reset --hard %DR_TAG%
    pause
    exit /b 1
)

:: ============================================================================
:: BUILD ARTIFACTS (SITE MODE)
:: ============================================================================
echo.
echo [BUILD] Generating artifacts ...

:: apex-release.txt
echo %TS% > apex-release.txt
echo [OK] apex-release.txt written.

:: sitemap.xml (auto-regenerate from .html files)
echo [BUILD] Regenerating sitemap.xml ...
powershell -NoProfile -ExecutionPolicy Bypass -Command ^
 "$ts='%TS%';" ^
 "$url='%SITE_URL%';" ^
 "$excl='\\.github\\|scripts\\|templates\\|drafts\\|_site';" ^
 "$htmls=Get-ChildItem -Recurse -Filter '*.html' | Where-Object { $_.FullName -notmatch $excl };" ^
 "$xml='<?xml version=""1.0"" encoding=""UTF-8""?>' + [Environment]::NewLine + '<urlset xmlns=""http://www.sitemaps.org/schemas/sitemap/0.9"">';" ^
 "foreach ($f in $htmls) {" ^
 "  $p=$f.FullName.Replace((Get-Location).Path,'').Replace('\','/').TrimStart('/');" ^
 "  if ($p -eq 'index.html') { $p='' };" ^
 "  $xml += [Environment]::NewLine + '  <url>' + [Environment]::NewLine + '    <loc>' + $url + $p + '</loc>' + [Environment]::NewLine + '    <lastmod>' + $ts + '</lastmod>' + [Environment]::NewLine + '    <changefreq>weekly</changefreq>' + [Environment]::NewLine + '  </url>';" ^
 "};" ^
 "$xml += [Environment]::NewLine + '</urlset>';" ^
 "[System.IO.File]::WriteAllText('sitemap.xml',$xml,[System.Text.UTF8Encoding]::new($false));" ^
 "Write-Host '[OK] sitemap.xml regenerated (' $htmls.Count 'pages)'"

:: .nojekyll
if not exist .nojekyll type nul > .nojekyll
echo [OK] .nojekyll present.

:: ============================================================================
:: CHANGE LOG
:: ============================================================================
echo.
echo [LOG] Updating APEX_CHANGE_LOG.md ...
if not exist APEX_CHANGE_LOG.md (
    echo # APEX Change Log > APEX_CHANGE_LOG.md
    echo. >> APEX_CHANGE_LOG.md
    echo ^| Timestamp ^| Mode ^| Branch ^| Commit ^| Status ^| >> APEX_CHANGE_LOG.md
    echo ^|-----------^|------^|-------^|-------^|--------^| >> APEX_CHANGE_LOG.md
)
echo ^| %TS% ^| %DEPLOY_MODE% ^| %CHG_BRANCH% ^| pending ^| in-progress ^| >> APEX_CHANGE_LOG.md
echo [OK] APEX_CHANGE_LOG.md updated.

:: ============================================================================
:: CREATE CHANGE BRANCH (PREVIEW MODE) OR USE MAIN (LIVE MODE)
:: ============================================================================
set "CHG_BRANCH=chg/apex-v6-%TS%"
if /i "%DEPLOY_MODE%"=="LIVE" (
    set "CHG_BRANCH=%MAIN%"
)

if /i not "%DEPLOY_MODE%"=="LIVE" (
    echo.
    echo [INFO] Creating branch: %CHG_BRANCH% ...
    git checkout -b "%CHG_BRANCH%"
    if errorlevel 1 (
        echo [ABORT] Branch creation failed.
        echo [DR] Restore: git checkout %CURRENT_BRANCH% ^& git reset --hard %DR_TAG%
        pause
        exit /b 1
    )
) else (
    echo.
    echo [INFO] LIVE mode -- deploying directly to %MAIN%.
)
echo [OK] Target: %CHG_BRANCH%

:: ============================================================================
:: COMMIT
:: ============================================================================
echo.
echo [DEPLOY] Staging files ...
git add -A

echo [DEPLOY] Committing ...
echo deploy(gh-pages): %TS% [dr: %DR_TAG%] > _commit_msg.txt
echo. >> _commit_msg.txt
echo Auto-generated by APEX-AUTO v6.0 >> _commit_msg.txt
echo - DR backup: %BACKUP_DIR% >> _commit_msg.txt
echo - Tag: %DR_TAG% >> _commit_msg.txt
git commit -F _commit_msg.txt
if errorlevel 1 (
    echo [FATAL] Commit failed.
    echo [DR] Restore: git checkout %CURRENT_BRANCH% ^& git reset --hard %DR_TAG%
    del /f "_commit_msg.txt" >nul 2>&1
    pause
    exit /b 1
)
del /f "_commit_msg.txt" >nul 2>&1
echo [OK] Committed.

:: Update change log with commit hash
for /f "delims=" %%h in ('git rev-parse --short HEAD') do set "COMMIT_HASH=%%h"
powershell -NoProfile -Command "(Get-Content APEX_CHANGE_LOG.md -ErrorAction SilentlyContinue) -replace 'in-progress', '%COMMIT_HASH%' | Set-Content APEX_CHANGE_LOG.md"
git add APEX_CHANGE_LOG.md
git commit -m "chore(apex): update change log %TS%" --quiet 2>nul || true

:: ============================================================================
:: PUSH
:: ============================================================================
echo.
echo [DEPLOY] Pushing %CHG_BRANCH% to origin ...
if /i "%DEPLOY_MODE%"=="LIVE" (
    git push origin HEAD:%MAIN%
) else (
    git push -u origin "%CHG_BRANCH%"
)
if errorlevel 1 (
    echo [FATAL] Push failed.
    echo [DR] Restore: git checkout %CURRENT_BRANCH% ^& git reset --hard %DR_TAG%
    pause
    exit /b 1
)
echo [OK] Pushed.

:: ============================================================================
:: LIVE SMOKE TEST -- uses temp .ps1 file so ? wildcard never hits cmd.exe
:: ============================================================================
if /i "%DEPLOY_MODE%"=="LIVE" (
    echo.
    echo [SMOKE] Polling live site for new release (up to 180s) ...
    echo $ts = '%TS%' > _apex_smoke.ps1
    echo $url = '%SITE_URL%apex-release.txt' >> _apex_smoke.ps1
    echo $ok = $false >> _apex_smoke.ps1
    echo for ($i = 0; $i -lt 12; $i++) { >> _apex_smoke.ps1
    echo     try { >> _apex_smoke.ps1
    echo         $r = Invoke-WebRequest -Uri "$($url)?cb=$ts" -UseBasicParsing -TimeoutSec 15 >> _apex_smoke.ps1
    echo         if ($r.Content.Trim() -eq $ts) { $ok = $true; break } >> _apex_smoke.ps1
    echo     } catch { Start-Sleep -Seconds 15 } >> _apex_smoke.ps1
    echo } >> _apex_smoke.ps1
    echo if (-not $ok) { Write-Host '[SMOKE] Release marker not found after 180s.'; exit 1 } >> _apex_smoke.ps1
    echo Write-Host '[SMOKE] Release marker verified.' >> _apex_smoke.ps1
    powershell -NoProfile -ExecutionPolicy Bypass -File "_apex_smoke.ps1"
    del /f "_apex_smoke.ps1" >nul 2>&1
    if errorlevel 1 (
        echo [SMOKE] Auto-rolling back ...
        git revert --no-edit HEAD 2>nul || git revert -m 1 --no-edit HEAD
        git push origin %MAIN% 2>nul
        echo [FATAL] Smoke test failed. Rolled back to previous version.
        echo [DR] Restore: git checkout %CURRENT_BRANCH% ^& git reset --hard %DR_TAG%
        pause
        exit /b 1
    )

    echo [SMOKE] Verifying HTTP 200 + entity ...
    powershell -NoProfile -Command ^
     "$r = Invoke-WebRequest -Uri '%SITE_URL%' -UseBasicParsing -TimeoutSec 30;" ^
     "if ($r.StatusCode -ne 200) { Write-Host '[SMOKE] HTTP' $r.StatusCode; exit 1 };" ^
     "if ($r.Content -notmatch 'Deepanjan Saha') { Write-Host '[SMOKE] Entity check failed.'; exit 1 };" ^
     "if ($r.Content -match 'googlesecurity\.cv') { Write-Host '[SMOKE] googlesecurity.cv found on live site.'; exit 1 };" ^
     "Write-Host '[SMOKE] HTTP 200 + entity verified + googlesecurity.cv absent.'"
    if errorlevel 1 (
        echo [SMOKE] Auto-rolling back ...
        git revert --no-edit HEAD 2>nul || git revert -m 1 --no-edit HEAD
        git push origin %MAIN% 2>nul
        echo [FATAL] Smoke test failed. Rolled back to previous version.
        pause
        exit /b 1
    )
    echo [OK] Live smoke test passed.
)

:: ============================================================================
:: PUSH DR TAG
:: ============================================================================
echo.
echo [DR] Pushing DR tag ...
git push origin "%DR_TAG%" 2>nul
if errorlevel 1 (
    echo [WARN] DR tag push failed (may already exist on remote).
) else (
    echo [OK] DR tag pushed: %DR_TAG%
)

:: ============================================================================
:: SUCCESS
:: ============================================================================
echo.
echo ======================================================================
echo  DEPLOY SUCCESSFUL
echo ======================================================================
echo.
echo   Commit:     %COMMIT_HASH%
echo   Branch:     %CHG_BRANCH%
echo   DR tag:     %DR_TAG%
echo   DR backup:  %BACKUP_DIR%
echo.
if /i "%DEPLOY_MODE%"=="LIVE" (
    echo   Site:       %SITE_URL%
    echo   Status:     LIVE
) else (
    echo   Status:     PREVIEW -- create PR on GitHub to merge into %MAIN%
)
echo.
echo   DISASTER RECOVERY: git checkout %CURRENT_BRANCH% ^& git reset --hard %DR_TAG%
echo ======================================================================
pause
exit /b 0
