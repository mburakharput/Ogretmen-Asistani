$ErrorActionPreference = "Stop"
$root = (Resolve-Path (Join-Path $PSScriptRoot "..")).Path
Set-Location $root
$version = "1.0.1"
if (-not (Test-Path "node_modules")) { throw "Run npm ci before packaging." }
if (Test-Path ".next") { Remove-Item ".next" -Recurse -Force }
$env:NEXT_TELEMETRY_DISABLED = "1"
npm run build
if ($LASTEXITCODE -ne 0) { throw "Next.js build failed." }
$standalone = Join-Path $root ".next\standalone"
if (-not (Test-Path (Join-Path $standalone "server.js"))) { throw "Standalone server missing." }
$dist = Join-Path $root "dist\OgretmenAsistani"
if (Test-Path $dist) { Remove-Item $dist -Recurse -Force }
New-Item -ItemType Directory -Path "$dist\app" -Force | Out-Null
Copy-Item "$standalone\*" "$dist\app" -Recurse -Force
New-Item -ItemType Directory -Path "$dist\app\.next\static" -Force | Out-Null
Copy-Item ".next\static\*" "$dist\app\.next\static" -Recurse -Force
if (Test-Path "public") { Copy-Item "public" "$dist\app\public" -Recurse -Force }
Copy-Item (Get-Command node.exe).Source "$dist\node.exe"
Copy-Item "desktop\Launch-TeacherAssistant.ps1" "$dist\Launch-TeacherAssistant.ps1"
Get-ChildItem $dist -Recurse -File | Where-Object { $_.Name -match '^(\.env.*|credentials\.json|token\.json|release\.key)$' } | ForEach-Object { throw "Sensitive file in bundle: $($_.FullName)" }
$iscc = @("${env:ProgramFiles(x86)}\Inno Setup 6\ISCC.exe", "$env:ProgramFiles\Inno Setup 6\ISCC.exe") | Where-Object { Test-Path $_ } | Select-Object -First 1
if (-not $iscc) { throw "Inno Setup 6 is not installed." }
$setupScript = Join-Path $root 'desktop\setup.iss'
if ($env:PM_INNO_SETUP_SCRIPT) {
  $candidate = [System.IO.Path]::GetFullPath((Join-Path $root $env:PM_INNO_SETUP_SCRIPT))
  $desktopDir = [System.IO.Path]::GetFullPath((Join-Path $root 'desktop'))
  if ([System.IO.Path]::GetExtension($candidate) -ine '.iss' -or
      [System.IO.Path]::GetDirectoryName($candidate) -ine $desktopDir -or
      -not (Test-Path -LiteralPath $candidate -PathType Leaf)) {
    throw 'Invalid PM_INNO_SETUP_SCRIPT: expected existing .iss inside desktop directory.'
  }
  $setupScript = $candidate
}
& $iscc "/DAppVersion=$version" $setupScript
if ($LASTEXITCODE -ne 0) { throw "Inno Setup failed." }
