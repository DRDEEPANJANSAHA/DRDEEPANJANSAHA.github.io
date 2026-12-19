$errors = 0 
 
$allFiles = @(git -c core.quotepath=false ls-files) + (git -c core.quotepath=false diff --name-only --diff-filter=ACMR) + (git ls-files --others --exclude-standard) 
foreach ($f in $allFiles) { 
  if (-not (Test-Path $f)) { continue } 
  $content = Get-Content $f -Raw -ErrorAction SilentlyContinue 
  if (-not $content) { continue } 
  if ($content -match 'SAHA31') { Write-Host '[L2 BLOCK] SAHA31 in' $f; $errors++ } 
  if ($content -match 'googlesecurity\.cv') { Write-Host '[L2 BLOCK] googlesecurity.cv in' $f; $errors++ } 
