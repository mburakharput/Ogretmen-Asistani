#Requires -Version 5.1
[CmdletBinding()]
param(
    [Parameter(Mandatory = $true)]
    [ValidateNotNullOrEmpty()]
    [string]$Version
)

$ErrorActionPreference = 'Stop'
Set-StrictMode -Version Latest

function Invoke-Native {
    param([string]$Description, [string]$Command, [string[]]$Arguments)
    & $Command @Arguments
    if ($LASTEXITCODE -ne 0) { throw "$Description basarisiz (cikis kodu: $LASTEXITCODE)." }
}

# Version validation MUST happen before touching dependencies, outputs or source files.
if ($Version -notmatch '^(0|[1-9][0-9]*)\.(0|[1-9][0-9]*)\.(0|[1-9][0-9]*)$') {
    throw "Gecersiz -Version '$Version'. Beklenen: MAJOR.MINOR.PATCH (ornegin 1.0.19); on ek, sonek ve bos deger kabul edilmez."
}
foreach ($part in $Version.Split('.')) {
    $number = 0
    if (-not [int]::TryParse($part, [ref]$number) -or $number -gt 65535) {
        throw "Gecersiz -Version '$Version'. Windows dosya surumu icin her bilesen 0..65535 araliginda olmalidir."
    }
}

$root = $PSScriptRoot
$electronDir = Join-Path $root 'desktop\electron'
$electronPackage = Join-Path $electronDir 'package.json'
$builderConfig = Join-Path $root 'desktop\electron-builder.yml'
$standalone = Join-Path $root '.next\standalone'
$dist = Join-Path $root 'dist'
$staging = Join-Path $root ('desktop\_windows-build-staging-' + [guid]::NewGuid().ToString('N'))
$originalPackage = $null
$packageTouched = $false
$previousLocation = Get-Location
$previousAppVersion = [Environment]::GetEnvironmentVariable('NEXT_PUBLIC_APP_VERSION', 'Process')
$previousTelemetry = [Environment]::GetEnvironmentVariable('NEXT_TELEMETRY_DISABLED', 'Process')

try {
    foreach ($file in @((Join-Path $root 'package-lock.json'), $electronPackage, $builderConfig, (Join-Path $root 'next.config.ts'))) {
        if (-not (Test-Path -LiteralPath $file -PathType Leaf)) { throw "Gerekli proje dosyasi bulunamadi: $file" }
    }
    $npm = (Get-Command npm.cmd -ErrorAction SilentlyContinue)
    if (-not $npm) { $npm = Get-Command npm -ErrorAction SilentlyContinue }
    if (-not $npm) { throw 'Node.js/npm bulunamadi. LTS Node.js kurun ve PATH ayarini kontrol edin.' }
    $node = Get-Command node.exe -ErrorAction SilentlyContinue
    if (-not $node) { throw 'node.exe bulunamadi. Windows Node.js kurulu olmali.' }
    $npx = Get-Command npx.cmd -ErrorAction SilentlyContinue
    if (-not $npx) { $npx = Get-Command npx -ErrorAction SilentlyContinue }
    if (-not $npx) { throw 'npx bulunamadi.' }

    Set-Location -LiteralPath $root
    $env:NEXT_PUBLIC_APP_VERSION = $Version
    $env:NEXT_TELEMETRY_DISABLED = '1'

    # Reproducible project dependencies; existing application checks stay mandatory.
    Invoke-Native 'npm ci' $npm.Source @('ci')
    Invoke-Native 'TypeScript kontrolu' $npx.Source @('--no-install', 'tsc', '--noEmit')
    Invoke-Native 'ESLint kontrolu' $npm.Source @('run', 'lint')
    $desktopTests = @(Get-ChildItem -LiteralPath (Join-Path $root 'desktop\tests') -Filter '*.test.cjs' -File | ForEach-Object { $_.FullName })
    if ($desktopTests.Count -eq 0) { throw 'Desktop test dosyalari bulunamadi.' }
    Invoke-Native 'Desktop sozlesme testleri' $node.Source (@('--test') + $desktopTests)
    $url = [Environment]::GetEnvironmentVariable('NEXT_PUBLIC_SUPABASE_URL', 'Process')
    $publishable = [Environment]::GetEnvironmentVariable('NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY', 'Process')
    if ($url -notmatch '^https://[^/]+/?$' -or $publishable -notmatch '^sb_publishable_[A-Za-z0-9_-]+$') {
        throw 'NEXT_PUBLIC_SUPABASE_URL (HTTPS host) ve NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY (sb_publishable_) gerekli. Gizli servis anahtari kullanmayin.'
    }
    Invoke-Native 'Next.js derlemesi' $npm.Source @('run', 'build')
    if (-not (Test-Path -LiteralPath (Join-Path $standalone 'server.js') -PathType Leaf)) {
        throw 'Next.js standalone/server.js olusmadi; next.config.ts output=standalone olmalidir.'
    }

    $staticTarget = Join-Path $standalone '.next\static'
    New-Item -ItemType Directory -Path $staticTarget -Force | Out-Null
    Copy-Item -Path (Join-Path $root '.next\static\*') -Destination $staticTarget -Recurse -Force
    $public = Join-Path $root 'public'
    if (Test-Path -LiteralPath $public) { Copy-Item -LiteralPath $public -Destination (Join-Path $standalone 'public') -Recurse -Force }

    # Preserve the production-module preparation used by the existing Electron CI.
    Copy-Item -LiteralPath (Join-Path $root 'package.json') -Destination (Join-Path $standalone 'package.json') -Force
    Copy-Item -LiteralPath (Join-Path $root 'package-lock.json') -Destination (Join-Path $standalone 'package-lock.json') -Force
    Invoke-Native 'Standalone uretim bagimliliklari' $npm.Source @('ci', '--omit=dev', '--prefix', $standalone)
    if (-not (Test-Path -LiteralPath (Join-Path $standalone 'node_modules\next\package.json'))) {
        throw 'Standalone Next.js uretim motoru eksik.'
    }

    # Runtime config contains public Supabase data only; no secret/private keys.
    $runtime = Join-Path $electronDir 'server-runtime.json'
    # Avoid modifying the tracked source or leaving runtime config behind.
    $previousRuntime = if (Test-Path -LiteralPath $runtime) { [IO.File]::ReadAllBytes($runtime) } else { $null }
    try {
        $json = @{ NEXT_PUBLIC_SUPABASE_URL = $url; NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY = $publishable } | ConvertTo-Json -Compress
        [IO.File]::WriteAllText($runtime, $json, (New-Object System.Text.UTF8Encoding($false)))
        Copy-Item -LiteralPath $node.Source -Destination (Join-Path $electronDir 'node.exe') -Force

        # Electron Builder reads the app package version to stamp the EXE FileVersion/ProductVersion.
        # Restore the original version after packaging: only the build artifact is versioned.
        $originalPackage = [IO.File]::ReadAllText($electronPackage)
        $pkg = $originalPackage | ConvertFrom-Json
        $pkg.version = $Version
        [IO.File]::WriteAllText($electronPackage, ($pkg | ConvertTo-Json -Depth 20), (New-Object System.Text.UTF8Encoding($false)))
        $packageTouched = $true

        Invoke-Native 'Electron paketleme araclari' $npm.Source @('install', '--no-save', '--package-lock=false', 'electron@35', 'electron-builder@26')
        # --dir: unpacked desktop application ONLY. No NSIS/Inno or Setup EXE.
        Invoke-Native 'Electron klasor derlemesi' $npx.Source @('--no-install', 'electron-builder', '--win', '--x64', '--dir', '--config', 'desktop/electron-builder.yml', "--config.directories.output=$staging", '--publish', 'never')
    }
    finally {
        if ($packageTouched) { [IO.File]::WriteAllText($electronPackage, $originalPackage, (New-Object System.Text.UTF8Encoding($false))); $packageTouched = $false }
        if ($null -ne $previousRuntime) { [IO.File]::WriteAllBytes($runtime, $previousRuntime) }
        elseif (Test-Path -LiteralPath $runtime) { Remove-Item -LiteralPath $runtime -Force }
        $nodeCopy = Join-Path $electronDir 'node.exe'
        if (Test-Path -LiteralPath $nodeCopy) { Remove-Item -LiteralPath $nodeCopy -Force }
    }

    $unpacked = Join-Path $staging 'win-unpacked'
    if (-not (Test-Path -LiteralPath $unpacked -PathType Container)) { throw "Electron win-unpacked ciktisi bulunamadi: $unpacked" }
    $mainExe = Join-Path $unpacked 'OgretmenAsistani.exe'
    if (-not (Test-Path -LiteralPath $mainExe -PathType Leaf)) {
        $candidates = @(Get-ChildItem -LiteralPath $unpacked -Filter '*.exe' -File)
        if ($candidates.Count -ne 1) { throw 'Ana Electron EXE tespit edilemedi.' }
        $mainExe = $candidates[0].FullName
    }
    if (-not (Test-Path -LiteralPath (Join-Path $unpacked 'resources\server\server.js'))) { throw 'Paket sunucusu eksik.' }
    if (-not (Test-Path -LiteralPath (Join-Path $unpacked 'resources\node.exe'))) { throw 'Paket Node.js motoru eksik.' }
    $unsafe = @(Get-ChildItem -LiteralPath $unpacked -Recurse -File | Where-Object { $_.Name -match '^(\.env.*|credentials\.json|token\.json|release\.key|.*private.*\.pem)$' })
    if ($unsafe.Count -gt 0) { throw 'Paket icinde gizli dosya tespit edildi; cikti olusturulmadi.' }

    # Publish only after ALL checks succeed. A previous dist never mixes with new files.
    if (Test-Path -LiteralPath $dist) { Remove-Item -LiteralPath $dist -Recurse -Force }
    New-Item -ItemType Directory -Path $dist -Force | Out-Null
    Copy-Item -Path (Join-Path $unpacked '*') -Destination $dist -Recurse -Force
    $exeName = Split-Path $mainExe -Leaf
    $exeInDist = Join-Path $dist $exeName
    if (-not (Test-Path -LiteralPath $exeInDist)) { throw 'Ana EXE dist klasorune kopyalanamadi.' }
    $exeVersion = (Get-Item -LiteralPath $exeInDist).VersionInfo.ProductVersion
    if ($exeVersion -notin @($Version, ($Version + '.0'))) { throw "EXE ProductVersion '$exeVersion', istenen '$Version' ile eslesmiyor." }
    $exeCount = @(Get-ChildItem -LiteralPath $dist -Filter '*.exe' -File).Count
    $buildMeta = Join-Path $root 'windows-build.json'
    if ($exeCount -gt 1) {
        $meta = [ordered]@{ executable = $exeName }
        [IO.File]::WriteAllText($buildMeta, ($meta | ConvertTo-Json -Depth 4), (New-Object System.Text.UTF8Encoding($false)))
    } elseif (Test-Path -LiteralPath $buildMeta) {
        Remove-Item -LiteralPath $buildMeta -Force
    }
    Write-Host "Windows uygulamasi hazir: $exeInDist (ProductVersion $Version). Setup uretilmedi."
}
catch {
    Write-Error "Windows derlemesi basarisiz: $($_.Exception.Message)"
    exit 1
}
finally {
    if ($packageTouched -and $null -ne $originalPackage) {
        [IO.File]::WriteAllText($electronPackage, $originalPackage, (New-Object System.Text.UTF8Encoding($false)))
    }
    [Environment]::SetEnvironmentVariable('NEXT_PUBLIC_APP_VERSION', $previousAppVersion, 'Process')
    [Environment]::SetEnvironmentVariable('NEXT_TELEMETRY_DISABLED', $previousTelemetry, 'Process')
    if (Test-Path -LiteralPath $staging) { Remove-Item -LiteralPath $staging -Recurse -Force }
    Set-Location $previousLocation
}
