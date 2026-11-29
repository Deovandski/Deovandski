<#
.SYNOPSIS
  Shrinks the site's photos, then drops their old versions from git history: the full-size originals and every
  copy that still holds GPS coordinates (Deo's rule #373). One run, step by step, with a check and a typed
  confirmation before anything changes.

.DESCRIPTION
  Works in a folder of its own (a fresh clone and a mirror), never in your working copy.
    1. Checks the tools: git, node, npm, Python and git-filter-repo 2.47+ (offers to install it with pip), and
       lists open pull requests with gh when gh is installed.
    2. Clones main and checks the photos. Any over 2400px get resized (npm run photos:resize, then
       photos:strip-gps), committed and pushed: straight to main, or to a branch for a pull request.
    3. Mirrors the whole history and reports what would go (scripts/photos-history-rewrite.mjs).
    4. Rewrites the mirror. main's files must come out identical, or it stops.
    5. Force-pushes the new history, checks that GitHub has it, and tells you what's left: re-clone, the
       GitHub Support request (written for you), and turning force push back off.
  A log of the run is kept in the work folder (run.log).

.PARAMETER ReportOnly
  Check and report only: nothing is resized, rewritten or pushed. Start with this.

.PARAMETER IncludeDeleted
  Also drop every picture that's no longer on main (removed or renamed), not only the ones with a location.

.PARAMETER SkipResize
  Don't resize photos first; only clean up history.

.EXAMPLE
  powershell -ExecutionPolicy Bypass -File .\scripts\photos-history-rewrite.ps1 -ReportOnly

.EXAMPLE
  powershell -ExecutionPolicy Bypass -File .\scripts\photos-history-rewrite.ps1
#>
[CmdletBinding()]
param(
  [string]$Repo = 'https://github.com/Deovandski/Deovandski.git',
  [string]$WorkDir = (Join-Path ([IO.Path]::GetTempPath()) 'deovandski-photo-cleanup'),
  [switch]$ReportOnly,
  [switch]$IncludeDeleted,
  [switch]$SkipResize
)

Set-StrictMode -Version 2
# git writes its progress to stderr, so errors are judged by exit codes, checked by hand below.
$ErrorActionPreference = 'Continue'
$RepoPage = 'https://github.com/Deovandski/Deovandski'
$Transcript = $false

function Write-Step([string]$Text) { Write-Host ''; Write-Host "== $Text" -ForegroundColor Cyan }
function Write-Ok([string]$Text) { Write-Host "   $Text" -ForegroundColor Green }
function Write-Note([string]$Text) { Write-Host "   $Text" -ForegroundColor Yellow }
function Stop-Run([string]$Text, [int]$Code = 1) {
  Write-Host ''
  if ($Code -eq 0) { Write-Host $Text -ForegroundColor Green } else { Write-Host $Text -ForegroundColor Red }
  if ($script:Transcript) { try { Stop-Transcript | Out-Null } catch { } }
  exit $Code
}
function Confirm-Word([string]$Word, [string]$Question) {
  $answer = Read-Host "$Question Type $Word to go on (anything else stops)"
  if ($answer -cne $Word) { Stop-Run 'Stopped. Nothing past this point was changed.' }
}
# Runs a program, shows its output, and returns its exit code (stops the run on failure unless -AllowFail).
function Invoke-Tool {
  param([string]$Exe, [string[]]$ArgList, [switch]$AllowFail)
  & $Exe @ArgList | Out-Host
  $code = $LASTEXITCODE
  if ($code -ne 0 -and -not $AllowFail) { Stop-Run "Failed (exit $code): $Exe $($ArgList -join ' ')" }
  return $code
}

# ------------------------------------------------------------------------------------------------- 1. tools
Write-Step '1. Checking the tools'
foreach ($tool in @('git', 'node', 'npm')) {
  if (-not (Get-Command $tool -ErrorAction SilentlyContinue)) { Stop-Run "$tool isn't installed, or isn't on PATH." }
}
Write-Ok ((& git --version) + ', node ' + (& node --version))

$Python = $null
foreach ($candidate in @('python', 'py', 'python3')) {
  if (Get-Command $candidate -ErrorAction SilentlyContinue) {
    & $candidate --version *> $null
    if ($LASTEXITCODE -eq 0) { $Python = $candidate; break }
  }
}
function Test-FilterRepo {
  $help = (& git filter-repo -h 2>$null) -join "`n"
  if ($help -match 'sensitive-data-removal') { return $true }
  if ($script:Python) {
    $help = (& $script:Python -m git_filter_repo -h 2>$null) -join "`n"
    if ($help -match 'sensitive-data-removal') { return $true }
  }
  return $false
}
if (-not (Test-FilterRepo)) {
  if (-not $Python) { Stop-Run 'git-filter-repo needs Python 3. Install it from python.org (tick "Add python.exe to PATH"), then run this again.' }
  Write-Note 'git-filter-repo 2.47 or newer is missing (it does the history rewrite).'
  $yes = Read-Host 'Install it now with pip? [y/N]'
  if ($yes -notmatch '^[Yy]') { Stop-Run 'Install it with "pip install --upgrade git-filter-repo", then run this again.' }
  Invoke-Tool $Python @('-m', 'pip', 'install', '--upgrade', 'git-filter-repo') | Out-Null
  if (-not (Test-FilterRepo)) { Stop-Run 'git-filter-repo still not found after installing. Open a new PowerShell window and try again.' }
}
Write-Ok 'git-filter-repo 2.47+ found.'

if (Get-Command gh -ErrorAction SilentlyContinue) {
  $open = @(& gh pr list --repo Deovandski/Deovandski --state open --json number,title --jq '.[] | "#\(.number) \(.title)"' 2>$null)
  if ($LASTEXITCODE -eq 0) {
    if ($open.Count -gt 0) {
      Write-Note 'Open pull requests (a rewrite breaks them; merge or close them first):'
      foreach ($line in $open) { Write-Note "  $line" }
      if (-not $ReportOnly) { Confirm-Word 'OK' 'Go on anyway?' }
    } else { Write-Ok 'No open pull requests.' }
  } else { Write-Note "Couldn't list pull requests with gh. Check $RepoPage/pulls yourself: merge or close them first." }
} else { Write-Note "gh isn't installed: check $RepoPage/pulls yourself and merge or close open pull requests first." }

# ------------------------------------------------------------------------------------------------- work folder
if (Test-Path -LiteralPath $WorkDir) {
  Write-Note "$WorkDir is left from an earlier run."
  Confirm-Word 'DELETE' 'Delete it and start fresh?'
  Remove-Item -LiteralPath $WorkDir -Recurse -Force
}
New-Item -ItemType Directory -Path $WorkDir | Out-Null
Start-Transcript -Path (Join-Path $WorkDir 'run.log') | Out-Null
$Transcript = $true
Write-Ok "Working in $WorkDir"

# ------------------------------------------------------------------------------------------------- 2. photos on main
Write-Step '2. Photos on main'
$Work = Join-Path $WorkDir 'work'
Invoke-Tool git @('clone', '--depth', '1', $Repo, $Work) | Out-Null
foreach ($file in @('scripts/photos-resize.mjs', 'scripts/photos-history-rewrite.mjs', 'scripts/strip-gps.mjs')) {
  if (-not (Test-Path -LiteralPath (Join-Path $Work $file))) { Stop-Run "main doesn't have $file yet. Merge the performance pull request first, then run this again." }
}
Push-Location $Work
try {
  if ($SkipResize) {
    Write-Note 'Skipping the resize (-SkipResize).'
  } else {
    Write-Ok 'Installing the site''s packages (the resize uses sharp)...'
    Invoke-Tool npm @('ci', '--no-audit', '--no-fund') | Out-Null
    $oversized = Invoke-Tool node @('scripts/photos-resize.mjs', '--check') -AllowFail
    if ($oversized -eq 0) {
      Write-Ok 'No photo is over 2400px. Nothing to resize.'
    } elseif ($ReportOnly) {
      Write-Note 'Report only: these would be resized first.'
    } else {
      Confirm-Word 'RESIZE' 'Shrink these photos to 2400px on the long side (JPEG, upright, date taken kept)?'
      Invoke-Tool node @('scripts/photos-resize.mjs') | Out-Null
      Invoke-Tool node @('scripts/strip-gps.mjs') | Out-Null
      Invoke-Tool node @('scripts/strip-gps.mjs', '--check') | Out-Null
      Invoke-Tool node @('scripts/photos-resize.mjs', '--check') | Out-Null
      $changed = @(& git status --porcelain -- content).Count
      Write-Ok "$changed photos changed."
      Invoke-Tool git @('add', '-A', '--', 'content') | Out-Null
      Invoke-Tool git @('commit', '-m', 'Photos: shrink to 2400px on the long side', '-m', 'npm run photos:resize, then npm run photos:strip-gps: JPEG quality 88, turned upright, date taken kept, no GPS.') | Out-Null
      $where = Read-Host 'Push the resize straight to main (M), or to a branch for a pull request (B)? [M/B]'
      if ($where -match '^[Mm]') {
        $pushed = Invoke-Tool git @('push', 'origin', 'HEAD:main') -AllowFail
        if ($pushed -ne 0) { Stop-Run 'GitHub refused the push to main (branch rules?). Run again and pick B for a pull request.' }
        Write-Ok 'Resize pushed to main.'
      } else {
        Invoke-Tool git @('push', 'origin', 'HEAD:refs/heads/photos/resize-2400') | Out-Null
        Write-Ok "Open the pull request: $RepoPage/compare/main...photos/resize-2400?expand=1"
        Stop-Run 'Merge it, then run this script again: it will see the photos are done and go on to the history.' 0
      }
    }
  }
} finally {
  Pop-Location
}

# ------------------------------------------------------------------------------------------------- 3. report
Write-Step '3. Mirroring the whole history (a couple of GB, this takes a while)'
$Mirror = Join-Path $WorkDir 'mirror.git'
Invoke-Tool git @('clone', '--mirror', $Repo, $Mirror) | Out-Null
$NodeArgs = @((Join-Path $Work 'scripts/photos-history-rewrite.mjs'), $Mirror)
if ($IncludeDeleted) { $NodeArgs += '--include-deleted' }

Write-Step '4. What would go'
Invoke-Tool node $NodeArgs | Out-Null
if ($ReportOnly) { Stop-Run 'Report only: nothing was resized, rewritten or pushed. Run without -ReportOnly to do it.' 0 }

# ------------------------------------------------------------------------------------------------- 4. rewrite
Confirm-Word 'REWRITE' 'Rewrite the mirror''s history? (Nothing reaches GitHub yet.)'
Invoke-Tool node ($NodeArgs + '--apply') | Out-Null

# ------------------------------------------------------------------------------------------------- 5. push
Write-Step '5. Pushing the new history to GitHub'
Write-Note 'This replaces the history of every branch on GitHub. Before you go on:'
Write-Note "  - In $RepoPage/settings/rules (or Settings > Branches), let main take a force push for now."
Write-Note '  - Make sure nobody (you, a Claude session) pushes anything until this is done.'
Confirm-Word 'PUSH' 'Force-push the rewritten history?'
$OutLog = Join-Path $WorkDir 'push-out.log'
$ErrLog = Join-Path $WorkDir 'push-err.log'
Start-Process -FilePath 'git' -ArgumentList "-C `"$Mirror`" push --force --mirror origin" -NoNewWindow -Wait `
  -RedirectStandardOutput $OutLog -RedirectStandardError $ErrLog | Out-Null
$lines = @(Get-Content -LiteralPath $OutLog, $ErrLog)
$lines | Out-Host
# GitHub keeps refs/pull/* read-only, so those always come back rejected. Anything else rejected is a real problem.
$rejected = @($lines | Where-Object { $_ -match '\[(remote )?rejected\]' })
$pullRefs = @($rejected | Where-Object { $_ -match 'refs/pull/' })
$problems = @($rejected | Where-Object { $_ -notmatch 'refs/pull/' })
Write-Ok "$($pullRefs.Count) pull request refs refused, as expected (GitHub keeps them read-only)."
if ($problems.Count -gt 0) {
  Write-Note 'These were refused too:'
  foreach ($line in $problems) { Write-Note "  $line" }
}
# Every branch on GitHub must now point at the rewritten commits.
$localRefs = @{}
foreach ($line in (& git -C $Mirror for-each-ref --format='%(refname) %(objectname)' refs/heads)) {
  $parts = $line -split ' '
  $localRefs[$parts[0]] = $parts[1]
}
$wrong = @()
foreach ($line in (& git ls-remote --heads $Repo)) {
  $parts = $line -split "\s+"
  if ($localRefs.ContainsKey($parts[1]) -and $localRefs[$parts[1]] -ne $parts[0]) { $wrong += $parts[1] }
}
if ($wrong.Count -gt 0 -or $problems.Count -gt 0) {
  Stop-Run ("GitHub doesn't have the new history for: $($wrong -join ', '). Allow force push on those branches, then push again from the " +
    "mirror: git -C `"$Mirror`" push --force --mirror origin")
}
Write-Ok 'GitHub has the new history on every branch.'

# ------------------------------------------------------------------------------------------------- what's left
Write-Step 'Done. Three things left for you'
Write-Host '   1. Turn force push on main back off in the repo settings.'
Write-Host '   2. Clone the repo again everywhere it lives. On this computer: rename the old folder (keep it until you''re sure),'
Write-Host "      then git clone $Repo and npm ci. Never push from an old clone: it would bring every dropped photo back."
Write-Host '      Claude sessions clone fresh, so they need nothing.'
$request = Join-Path $Mirror 'github-support-request.txt'
Write-Host '   3. Ask GitHub Support to purge the old pull request diffs and cached views (the old photos had locations):'
Write-Host "      https://support.github.com/request, with the text in $request"
$openIt = Read-Host 'Open the request text and the Support page now? [y/N]'
if ($openIt -match '^[Yy]') {
  Start-Process notepad.exe -ArgumentList "`"$request`""
  Start-Process 'https://support.github.com/request'
}
Stop-Run "All done. The work folder ($WorkDir) can be deleted once you're happy." 0
