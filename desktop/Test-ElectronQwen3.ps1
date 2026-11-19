# Read-only acceptance test for a separate Electron 1.0.19 Windows candidate.
# No installer is executed. No installed application or personal profile is modified.
param(
  [Parameter(Mandatory=$true)][string]$CandidateExe
)
$ErrorActionPreference = 'Stop'
$exe = (Resolve-Path -LiteralPath $CandidateExe -ErrorAction Stop).Path
if ([IO.Path]::GetFileName($exe) -match '(?i)(setup|installer)' -or [IO.Path]::GetExtension($exe) -ne '.exe') { throw 'CandidateExe must point to the unpacked Electron application EXE, not a Setup installer.' }
if (!(Test-Path -LiteralPath $exe -PathType Leaf)) { throw 'Electron candidate executable not found.' }
# Avoid accidentally launching the user's installed 1.0.0 application.
$blockedRoots = @($env:ProgramFiles, ${env:ProgramFiles(x86)})
if ($env:LOCALAPPDATA) { $blockedRoots += (Join-Path $env:LOCALAPPDATA 'Programs') }
foreach ($blocked in $blockedRoots) {
  if ($blocked -and $exe.StartsWith(([IO.Path]::GetFullPath($blocked).TrimEnd('\') + '\'), [StringComparison]::OrdinalIgnoreCase)) {
    throw 'Use an unpacked, isolated candidate outside the Windows application installation directories.'
  }
}
$check = Join-Path ([IO.Path]::GetTempPath()) ('teacher-qwen-acceptance-' + [guid]::NewGuid().ToString('N') + '.json')
$ollama = 'http://127.0.0.1:11434'
try {
  $tags = Invoke-RestMethod "$ollama/api/tags" -TimeoutSec 8
} catch { throw 'Ollama server unavailable on 127.0.0.1:11434.' }
if (!($tags.models | Where-Object { $_.name -eq 'qwen3:4b' -or $_.model -eq 'qwen3:4b' })) {
  throw 'Required qwen3:4b model is not installed.'
}
# Only this child process receives its unique report destination.
$oldReport = [Environment]::GetEnvironmentVariable('TEACHER_ACCEPTANCE_REPORT', 'Process')
[Environment]::SetEnvironmentVariable('TEACHER_ACCEPTANCE_REPORT', $check, 'Process')
try {
  $proc = Start-Process -FilePath $exe -ArgumentList '--ollama-smoke-test' -PassThru
} finally {
  [Environment]::SetEnvironmentVariable('TEACHER_ACCEPTANCE_REPORT', $oldReport, 'Process')
}
try {
  $deadline = [DateTime]::UtcNow.AddSeconds(220)
  while (!(Test-Path -LiteralPath $check) -and [DateTime]::UtcNow -lt $deadline) {
    Start-Sleep -Milliseconds 700
    $proc.Refresh()
    if ($proc.HasExited) { break }
  }
  if (!(Test-Path -LiteralPath $check)) { throw 'Electron acceptance test ended without a report.' }
  $report = Get-Content -LiteralPath $check -Raw | ConvertFrom-Json
  if ($report.status -ne 'passed' -or $report.model -ne 'qwen3:4b' -or $report.questionCount -ne 5 -or $report.rewriteAccepted -ne $true -or $report.portBinding -ne $true -or $report.version -ne '1.0.19') {
    throw "Acceptance failed: $($report.error)"
  }
  Write-Host 'PASS: Electron dynamic port, local Qwen3 availability, 4+1 questions and question-stem rewrite validated.'
  Write-Host "Candidate version: $($report.version)"
} finally {
  if (!$proc.HasExited) { Stop-Process -Id $proc.Id -Force -ErrorAction SilentlyContinue }
  Remove-Item -LiteralPath $check -Force -ErrorAction SilentlyContinue
}
