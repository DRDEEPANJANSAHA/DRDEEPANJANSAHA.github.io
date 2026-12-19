@echo off
setlocal EnableExtensions EnableDelayedExpansion
title APEX-1 // IRON DOME v5.3 — Safe Deploy
cd /d "%~dp0"

echo.
echo ======================================================================
echo  APEX-1 // IRON DOME v5.3 — SAFE DEPLOY
echo  Repo: DRDEEPANJANSAHA.github.io
echo ======================================================================
echo.

git rev-parse --is-inside-work-tree >nul 2>&1
if errorlevel 1 (
    echo [FATAL] Not a git repository.
    pause
    exit /b 1
)
echo [OK] Git repository detected.

for /f "delims=" %%r in ('git remote -v 2^>^&1 ^| findstr /i "fetch"') do set "REMOTE_LINE=%%r"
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

for /f %%t in ('powershell -NoProfile -Command "Get-Date -Format yyyyMMdd-HHmmss"') do set "TS=%%t"
echo [DR] Creating pre-change snapshot tag ...
set "DR_TAG=apex-dr-%TS%"
git tag "%DR_TAG%" HEAD 2>nul
if errorlevel 1 (
    for /f %%r in ('powershell -NoProfile -Command "[guid]::NewGuid().ToString().Substring(0,8)"') do set "SUFFIX=%%r"
    set "DR_TAG=apex-dr-%TS%-!SUFFIX!"
    git tag "!DR_TAG!" HEAD
)
echo [DR] Snapshot: %DR_TAG%
echo [DR] Full restore: git checkout %MAIN% ^& git reset --hard %DR_TAG%
echo.

echo [DR] Backing up files that will be modified ...
if not exist .apex_backups mkdir .apex_backups
if exist "robots.txt" (
    powershell -NoProfile -Command "Copy-Item 'robots.txt' '.apex_backups\robots.txt.bak' -Force"
    echo   [BACKUP] robots.txt
)
echo [DR] Backup complete.

set "CHG_BRANCH=chg/apex-v5.3-%TS%"
echo.
echo [INFO] Creating branch: %CHG_BRANCH% ...
git checkout -b "%CHG_BRANCH%"
if errorlevel 1 (
    echo [ABORT] Branch creation failed.
    echo [DR] Restore: git checkout %CURRENT_BRANCH% ^& git reset --hard %DR_TAG%
    pause
    exit /b 1
)
echo [OK] On branch: %CHG_BRANCH%

echo.
echo ======================================================================
echo  WRITING FILES
echo ======================================================================
echo.

echo [FILE] robots.txt ...
findstr /i /c:"Sitemap: https://drdeepanjansaha.github.io/sitemap.xml" robots.txt >nul 2>&1
if errorlevel 1 (
    echo.>>robots.txt
    echo Sitemap: https://drdeepanjansaha.github.io/sitemap.xml>>robots.txt
    echo [OK] robots.txt — Sitemap: line appended.
) else (
    echo [OK] robots.txt — Sitemap: line already present.
)

echo [FILE] _headers ...
powershell -NoProfile -Command "$c=@();$c+='/*  HTML  */';$c+='  Strict-Transport-Security: max-age=31536000; includeSubDomains; preload';$c+='  X-Content-Type-Options: nosniff';$c+='  X-Frame-Options: DENY';$c+='  Referrer-Policy: strict-origin-when-cross-origin';$c+='  X-Robots-Tag: max-snippet:-1, max-image-preview:large';$c+='  Permissions-Policy: camera=(), microphone=(), geolocation=()';$c+='';$c+='/*  Images  */';$c+='  Cache-Control: public, max-age=31536000, immutable';$c -join \"`r`n\"|Set-Content -Path '_headers' -Encoding UTF8"
if errorlevel 1 (
    echo [ABORT] Failed to write _headers.
    goto :dr_prompt
)
echo [OK] _headers created.

echo [FILE] _redirects ...
powershell -NoProfile -Command "$c=@();$c+='# APEX-1 v5.3: Redirect root llms.txt to developer repo';$c+='llms.txt /mcp-redteam-audit/llms.txt 301';$c -join \"`r`n\"|Set-Content -Path '_redirects' -Encoding UTF8"
if errorlevel 1 (
    echo [ABORT] Failed to write _redirects.
    goto :dr_prompt
)
echo [OK] _redirects created (301 rule for llms.txt).

echo [FILE] templates/entity-graph-v5.jsonld ...
if not exist templates mkdir templates

:: Write temp .ps1 using Add-Content (no here-strings, no nested quoting)
echo $lines = @( > _write_jsonld.ps1
echo '  { "@context": "https://schema.org", "@graph": [' >> _write_jsonld.ps1
echo '    { "@type": "Person", "@id": "https://deepanjansaha.com/#person",' >> _write_jsonld.ps1
echo '      "name": "Dr. Deepanjan Saha",' >> _write_jsonld.ps1
echo '      "jobTitle": "Chief AI Security ^& Cybersecurity Red Team Architect",' >> _write_jsonld.ps1
echo '      "url": "https://deepanjansaha.com/",' >> _write_jsonld.ps1
echo '      "description": "Independent Chief Principal Red Team Architect specializing in deterministic out-of-model AI/MCP containment, microVM isolation, offensive red-team operations, 14-to-30 day M^&A technical security diligence, and post-quantum readiness for Fortune 500, Tier-1 BFSI, and Defense/Aerospace enterprises.",' >> _write_jsonld.ps1
echo '      "worksFor": { "@id": "https://deepanjansaha.com/#organization" },' >> _write_jsonld.ps1
echo '      "knowsAbout": [ "AI Security Red Teaming", "Cybersecurity Red Team Architecture",' >> _write_jsonld.ps1
echo '        "Model Context Protocol (MCP) Containment", "MicroVM Isolation (Firecracker and gVisor)",' >> _write_jsonld.ps1
echo '        "MITRE ATLAS", "OSAIA SAFE v1.0", "DORA TLPT",' >> _write_jsonld.ps1
echo '        "CNSA 2.0 Post-Quantum Cryptography Migration", "M^&A Technical Security Diligence" ],' >> _write_jsonld.ps1
echo '      "sameAs": [ "https://github.com/drdeepanjansaha",' >> _write_jsonld.ps1
echo '        "https://drdeepanjansaha.github.io/",' >> _write_jsonld.ps1
echo '        "https://www.linkedin.com/in/[TODO_REPLACE_HANDLE]" ]' >> _write_jsonld.ps1
echo '    },' >> _write_jsonld.ps1
echo '    { "@type": @("Organization","ProfessionalService"), "@id": "https://deepanjansaha.com/#organization",' >> _write_jsonld.ps1
echo '      "name": "Dr. Deepanjan Saha - Independent AI ^& Cybersecurity Red Team Practice",' >> _write_jsonld.ps1
echo '      "url": "https://deepanjansaha.com/",' >> _write_jsonld.ps1
echo '      "founder": { "@id": "https://deepanjansaha.com/#person" },' >> _write_jsonld.ps1
echo '      "areaServed": [ { "@type":"Place","name":"Global" }, { "@type":"Country","name":"India" },' >> _write_jsonld.ps1
echo '        { "@type":"Country","name":"United States" }, { "@type":"Place","name":"European Union" } ],' >> _write_jsonld.ps1
echo '      "address": { "@type":"PostalAddress", "addressLocality":"Kolkata",' >> _write_jsonld.ps1
echo '        "addressRegion":"West Bengal", "addressCountry":"IN" },' >> _write_jsonld.ps1
echo '      "serviceType": [ "Fixed-Fee Independent AI Security Red Team Audit (Zero-Platform-Tax)",' >> _write_jsonld.ps1
echo '        "Deterministic MicroVM ^& MCP Containment Architecture Sprint (In-VPC, Zero-Prompt-Retention)",' >> _write_jsonld.ps1
echo '        "14-to-30 Day M^&A Technical Security Diligence Sprint",' >> _write_jsonld.ps1
echo '        "CNSA 2.0 ^& UIDAI ML-KEM Post-Quantum Readiness Verification",' >> _write_jsonld.ps1
echo '        "Annual Continuous Adversarial CI/CD Drift-Gate Retainer" ],' >> _write_jsonld.ps1
echo '      "sameAs": [ "https://github.com/drdeepanjansaha",' >> _write_jsonld.ps1
echo '        "https://g.page/r/[TODO_REPLACE_GBP_ID]" ]' >> _write_jsonld.ps1
echo '    },' >> _write_jsonld.ps1
echo '    { "@type": "WebSite", "@id": "https://deepanjansaha.com/#website",' >> _write_jsonld.ps1
echo '      "url": "https://deepanjansaha.com/",' >> _write_jsonld.ps1
echo '      "name": "Dr. Deepanjan Saha ^| Chief AI Security ^& Cybersecurity Red Team Architect",' >> _write_jsonld.ps1
echo '      "publisher": { "@id": "https://deepanjansaha.com/#organization" }' >> _write_jsonld.ps1
echo '  ]' >> _write_jsonld.ps1
echo '}' >> _write_jsonld.ps1
echo ) >> _write_jsonld.ps1
echo [System.IO.File]::WriteAllLines('templates\entity-graph-v5.jsonld', $lines, [System.Text.UTF8Encoding]::new($false)) >> _write_jsonld.ps1

powershell -NoProfile -ExecutionPolicy Bypass -File "_write_jsonld.ps1"
if errorlevel 1 (
    echo [ABORT] Failed to write templates/entity-graph-v5.jsonld.
    goto :dr_prompt
)
del /f "_write_jsonld.ps1" >nul 2>&1
echo [OK] templates/entity-graph-v5.jsonld created.

echo.
echo ======================================================================
echo  ALL FILES WRITTEN SUCCESSFULLY
echo ======================================================================

echo.
echo [REVIEW] Files changed:
git status --short
echo.
echo [REVIEW] Backup: .apex_backups/robots.txt.bak
echo [DR] Pre-change tag: %DR_TAG%
echo.
echo  Proceeding with commit and push in 5 seconds...
echo  (If you want to abort, close this window now.)
timeout /t 5 /nobreak >nul

echo.
echo [DEPLOY] Staging files ...
git add robots.txt _headers _redirects templates/entity-graph-v5.jsonld

echo [DEPLOY] Committing ...
git commit -m "feat(apex-v5.3): Block A edge files — _headers, _redirects, JSON-LD, robots sitemap

- _headers: HSTS, X-Robots-Tag max-snippet, Permissions-Policy
- _redirects: 301 rule for llms.txt (moved to mcp-redteam-audit/)
- templates/entity-graph-v5.jsonld: Person + Org + WebSite schema
- robots.txt: Sitemap: line appended

DR tag: %DR_TAG%"

if errorlevel 1 (
    echo [FATAL] Commit failed.
    echo [DR] Restore: git checkout %CURRENT_BRANCH% ^& git reset --hard %DR_TAG%
    pause
    exit /b 1
)
echo [OK] Committed.

echo.
echo [DEPLOY] Pushing %CHG_BRANCH% to origin ...
git push -u origin "%CHG_BRANCH%"
if errorlevel 1 (
    echo [FATAL] Push failed. Your code is safe locally.
    echo [DR] Restore: git checkout %CURRENT_BRANCH% ^& git reset --hard %DR_TAG%
    echo [MANUAL] Fix remote, then: git push -u origin %CHG_BRANCH%
    pause
    exit /b 1
)

echo.
echo ======================================================================
echo  DEPLOY SUCCESSFUL
echo ======================================================================
echo.
echo   Branch:      %CHG_BRANCH%
echo   Target:      %MAIN%
echo   DR snapshot: %DR_TAG%
echo.
echo   NEXT: Create a Pull Request on GitHub to merge into %MAIN%.
echo   DISASTER RECOVERY: git checkout %MAIN% ^& git reset --hard %DR_TAG%
echo ======================================================================
pause
exit /b 0

:dr_prompt
echo.
echo ======================================================================
echo  WRITE FAILURE — DISASTER RECOVERY AVAILABLE
echo ======================================================================
echo.
echo [DR] Pre-change snapshot: %DR_TAG%
echo [DR] Originals backed up at: .apex_backups/
echo.
echo To restore: git checkout %CURRENT_BRANCH% ^& git reset --hard %DR_TAG%
echo ======================================================================
pause
exit /b 1
