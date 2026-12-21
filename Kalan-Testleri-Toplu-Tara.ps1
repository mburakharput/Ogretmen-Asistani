#Requires -Version 5.1
[CmdletBinding()]
param(
    [switch]$Build,
    [switch]$WindowsBuild,
    [string]$Version = '1.0.19',
    [switch]$SkipInstall,
    [ValidateRange(1,9999)][int]$StartAt = 70,
    [ValidateRange(0,9999)][int]$ExpectedTotal = 97
)
$ErrorActionPreference = 'Stop'
Set-StrictMode -Version Latest
$root = $PSScriptRoot
$logRoot = Join-Path $root 'test-sonuclari'
$runId = Get-Date -Format 'yyyyMMdd-HHmmss-fff'
$runDir = Join-Path $logRoot ('regresyon-' + $runId)
$report = Join-Path $runDir 'ozet.txt'
$journal = Join-Path $runDir 'ayrintili-gunluk.txt'
$items = New-Object System.Collections.Generic.List[object]
$failed = $false
$skipped = 0
$step = 0
$total = 0
$tsTests = @()
$jsTests = @()
$startedAt = Get-Date
$setupState = 'BASLAMADI'
$previous = Get-Location

function Write-Note([string]$message) {
    $s = ('[{0}] {1}' -f (Get-Date -Format 'HH:mm:ss'), $message)
    Write-Host $s
    Add-Content -LiteralPath $journal -Value $s -Encoding UTF8
}
function Find-Cmd([string[]]$names) {
    foreach ($name in $names) {
        $cmd = Get-Command $name -ErrorAction SilentlyContinue
        if ($null -ne $cmd) { return $cmd.Source }
    }
    throw ('Gerekli program bulunamadi: ' + ($names -join ' / '))
}
# Windows PowerShell 5.1 converts native stderr (npm warnings included)
# into ErrorRecord objects. Under ErrorActionPreference=Stop, that used
# to abort npm ci even when npm itself had exited successfully.
# Change error preference ONLY while a native program runs; retain the
# actual process exit code. Warnings still appear in the stage log.
function Invoke-NativeLogged([string]$program, [string[]]$arguments, [string]$outputFile) {
    $savedErrorPreference = $ErrorActionPreference
    try {
        $ErrorActionPreference = 'Continue'
        $global:LASTEXITCODE = $null
        & $program @arguments 2>&1 |
            ForEach-Object {
                if ($_ -is [System.Management.Automation.ErrorRecord]) { $_.ToString() }
                else { [string]$_ }
            } | Tee-Object -FilePath $outputFile | Out-Host
        if ($null -eq $LASTEXITCODE) { return 1 }
        return [int]$LASTEXITCODE
    }
    finally {
        $ErrorActionPreference = $savedErrorPreference
    }
}

function Run-Step([string]$label, [string]$program, [string[]]$arguments) {
    $script:step++
    if ($script:step -lt $StartAt) {
        # Skipped steps are not run, and NEVER counted as passed.
        $script:skipped++
        $script:items.Add([pscustomobject]@{
            No = $script:step; Test = $label; Sonuc = 'ATLANDI'
            Saniye = 0; Kod = ''; Gunluk = ''
        }) | Out-Null
        return
    }
    $percent = [math]::Floor((($script:step - $StartAt) / [math]::Max(1, ($script:total - $StartAt + 1))) * 100)
    Write-Progress -Activity 'Ogretmen Asistani tam regresyonu' -Status $label -PercentComplete $percent
    Write-Note ('[{0}/{1}] BASLADI: {2}' -f $script:step, $script:total, $label)
    $watch = [System.Diagnostics.Stopwatch]::StartNew()
    $outputFile = Join-Path $runDir ('asama-{0:D3}.log' -f $script:step)
    # Stream warnings to the log without mistaking them for a failed process.
    # Only the program's real exit code determines pass/fail.
    try {
        $code = Invoke-NativeLogged -program $program -arguments $arguments -outputFile $outputFile
    } catch {
        $code = 1
        $exceptionText = $_ | Out-String
        Add-Content -LiteralPath $outputFile -Value $exceptionText -Encoding UTF8
        Write-Note ('CALISTIRMA HATASI: ' + $exceptionText.Trim())
    }
    $watch.Stop()
    $ok = ($code -eq 0)
    $status = if ($ok) { 'GECTI' } else { 'KALDI' }
    $items.Add([pscustomobject]@{
        No = $script:step; Test = $label; Sonuc = $status
        Saniye = [math]::Round($watch.Elapsed.TotalSeconds, 2)
        Kod = $code; Gunluk = [IO.Path]::GetFileName($outputFile)
    }) | Out-Null
    Write-Note ('[{0}/{1}] {2}: {3} | {4:N1} saniye | cikis {5}' -f $script:step, $script:total, $status, $label, $watch.Elapsed.TotalSeconds, $code)
    if (-not $ok) { $script:failed = $true; Write-Note ('HATA KAYDEDILDI; DIGER TESTLER DEVAM EDECEK: ' + $label + ' (cikis ' + $code + ')') }
}
try {
    if (-not (Test-Path (Join-Path $root 'package.json') -PathType Leaf)) { throw 'package.json bulunamadi. Dosyalar kaynak kokunde olmali.' }
    if (-not (Test-Path (Join-Path $root 'desktop\tests') -PathType Container)) { throw 'desktop/tests bulunamadi.' }
    $node = Find-Cmd -names @('node.exe', 'node')
    $npm = Find-Cmd -names @('npm.cmd', 'npm')
    $npx = Find-Cmd -names @('npx.cmd', 'npx')
    $psHost = Find-Cmd -names @('powershell.exe', 'powershell')
    if ($Build -and $WindowsBuild) { throw '-Build ve -WindowsBuild birlikte kullanilmaz; WindowsBuild kendi Next/Electron derlemesini yapar.' }
    if ($WindowsBuild -and $Version -notmatch '^\d+\.\d+\.\d+$') { throw 'Gecersiz -Version; beklenen: 1.0.19' }
    $tsTests = @(Get-ChildItem (Join-Path $root 'app') -File -Recurse | Where-Object { $_.Name -match '\.test\.tsx?$' } | Sort-Object FullName)
    $jsTests = @(Get-ChildItem -LiteralPath @((Join-Path $root 'app'), (Join-Path $root 'desktop')) -File -Recurse | Where-Object { $_.Name -match '\.test\.(cjs|js)$' } | Sort-Object FullName)
    if ($tsTests.Count -eq 0 -or $jsTests.Count -eq 0) { throw 'Beklenen TS veya CJS testleri yok; eksik kaynakla baslatilmadi.' }
    New-Item -ItemType Directory -Path $runDir -Force | Out-Null
    Set-Location -LiteralPath $root
    # SwitchParameter cannot be cast to Int32 on Windows PowerShell 5.1.
    # Evaluate each switch as a Boolean and count explicitly instead.
    $installCount = if ($SkipInstall.IsPresent) { 0 } else { 1 }
    $buildCount = if ($Build.IsPresent) { 1 } else { 0 }
    $winBuildCount = if ($WindowsBuild.IsPresent) { 1 } else { 0 }
    $script:total = 3 + $tsTests.Count + $jsTests.Count + $installCount + $buildCount + $winBuildCount
    if ($ExpectedTotal -gt 0 -and $script:total -ne $ExpectedTotal) {
        throw ('Test listesi degismis: bulunan ' + $script:total + ', beklenen ' + $ExpectedTotal + '. Yanlis asamadan baslamamak icin durduruldu.')
    }
    if ($StartAt -gt $script:total) { throw ('Baslangic asamasi toplam asamayi asiyor: ' + $StartAt + '/' + $script:total) }
    Write-Note ('DEVAM MODU: 1-' + ($StartAt - 1) + ' TEST ASAMASI ATLANACAK, ' + $StartAt + '-' + $script:total + ' CALISACAK. Bu bir TAM regresyon sonucu DEGILDIR.')
    Write-Note ('Kaynak: ' + $root)
    Write-Note ('TS test dosyasi: {0}; JS test dosyasi: {1}; toplam asama: {2}' -f $tsTests.Count, $jsTests.Count, $script:total)
    Write-Note 'Yalniz kaynak klasoru icinde test islemleri yapilir; kurulu uygulama / ogrenci veri tabani / yedekler kullanilmaz.'

    # Preparation is ALWAYS separate from numbered tests. Even in resume mode,
    # npm ci and the tsx test runner must be prepared before stage 70.
    # Preparation must NEVER be counted as a passed test stage.
    $script:setupState = 'BASLADI'
    Write-Note 'HAZIRLIK: Testlerden once gerekli Node bagimliliklari kontrol ediliyor.'
    $nodeModules = Join-Path $root 'node_modules'
    if (-not $SkipInstall) {
        Write-Note 'HAZIRLIK: npm ci (package-lock.json ile temiz kurulum)'
        $setupLog = Join-Path $runDir 'hazirlik-npm-ci.log'
        $setupCode = Invoke-NativeLogged -program $npm -arguments @('ci', '--no-audit', '--no-fund') -outputFile $setupLog
        if ($setupCode -ne 0) {
            throw ('HAZIRLIK BASARISIZ: npm ci (cikis ' + $setupCode + '). Ayrinti: ' + $setupLog)
        }
    } elseif (-not (Test-Path -LiteralPath $nodeModules -PathType Container)) {
        throw '-SkipInstall kullanildi ancak node_modules bulunamadi. -SkipInstall olmadan yeniden calistirin.'
    } else {
        Write-Note 'HAZIRLIK: -SkipInstall secildi, mevcut node_modules kullaniliyor.'
    }
    $tsx = Join-Path $root 'node_modules\.bin\tsx.cmd'
    if (-not (Test-Path -LiteralPath $tsx -PathType Leaf)) {
        if ($SkipInstall) {
            throw '-SkipInstall kullanildi ancak tsx test motoru yok. -SkipInstall olmadan yeniden calistirin.'
        }
        Write-Note 'HAZIRLIK: tsx@4.20.6 kuruluyor (package.json ve package-lock.json degismeyecek).'
        $tsxInstallLog = Join-Path $runDir 'hazirlik-tsx-kurulum.log'
        $tsxInstallCode = Invoke-NativeLogged -program $npm -arguments @('install', '--no-save', '--package-lock=false', '--no-audit', '--no-fund', 'tsx@4.20.6') -outputFile $tsxInstallLog
        if ($tsxInstallCode -ne 0) {
            throw ('HAZIRLIK BASARISIZ: tsx kurulumu (cikis ' + $tsxInstallCode + '). Ayrinti: ' + $tsxInstallLog)
        }
    } else {
        Write-Note 'HAZIRLIK: tsx test motoru hazir.'
    }
    if (-not (Test-Path -LiteralPath $tsx -PathType Leaf)) { throw 'HAZIRLIK BASARISIZ: tsx.cmd bulunamadi.' }
    $script:setupState = 'GECTI'
    Write-Note 'HAZIRLIK TAMAMLANDI. 70-97 testleri sirayla, hata olsa da digerlerine devam edilerek calisacak.'

    # Preserve 1-69 positions exactly as the full regression runner defines them.
    # The stage-2 npm ci step is intentionally marked ATLANDI here because it was
    # performed in the separate preparation phase, not as a counted test pass.
    Run-Step 'Node surumu (Node 24 onerilir)' $node @('--version')
    if (-not $SkipInstall) { Run-Step 'Bagimliliklarin temiz kurulumu - npm ci' $npm @('ci', '--no-audit', '--no-fund') }
    Run-Step 'TypeScript - npx tsc --noEmit' $npx @('--no-install', 'tsc', '--noEmit')
    Run-Step 'Tam ESLint - npm run lint' $npm @('run', 'lint')
    foreach ($test in $jsTests) {
        $relative = $test.FullName.Substring($root.Length + 1)
        Run-Step ('Node testi: ' + $relative) $node @('--experimental-strip-types', '--test', $test.FullName)
    }
    foreach ($test in $tsTests) {
        $relative = $test.FullName.Substring($root.Length + 1)
        Run-Step ('TypeScript testi: ' + $relative) $tsx @('--test', $test.FullName)
    }
    if ($Build) {
        Write-Note 'Derleme icin yalniz public Supabase degiskenleri gereklidir; gizli servis anahtari kullanmayin.'
        Run-Step 'Next.js production build' $npm @('run', 'build')
    }
    if ($WindowsBuild) {
        if (-not (Test-Path (Join-Path $root 'build-windows.ps1') -PathType Leaf)) { throw 'build-windows.ps1 bulunamadi.' }
        Run-Step ('Gercek Windows/Electron dist derlemesi ' + $Version) $psHost @('-NoProfile', '-ExecutionPolicy', 'Bypass', '-File', (Join-Path $root 'build-windows.ps1'), '-Version', $Version)
    }
    Write-Progress -Activity 'Ogretmen Asistani tam regresyonu' -Completed
    if ($script:failed) { Write-Note 'TOPLU TARAMA TAMAMLANDI: Bazi testler basarisiz; tum hata gunlukleri kaydedildi.' } else { Write-Note 'TUM PLANLANAN ASAMALAR BASARILI.' }
}
catch {
    $failed = $true
    if (-not (Test-Path -LiteralPath $runDir)) { New-Item -ItemType Directory -Path $runDir -Force | Out-Null }
    if (-not (Test-Path -LiteralPath $journal)) { New-Item -ItemType File -Path $journal -Force | Out-Null }
    Write-Note ('HATA: ' + $_.Exception.Message)
}
finally {
    Set-Location $previous
    Write-Progress -Activity 'Ogretmen Asistani tam regresyonu' -Completed
    $passed = @($items | Where-Object { $_.Sonuc -eq 'GECTI' }).Count
    $notRun = [math]::Max(0, $total - $items.Count)
    $plannedRun = [math]::Max(0, $total - $StartAt + 1)
    $status = if ($failed) { 'BASARISIZ' } else { 'BASARILI' }
    $lines = @(
        'OGRETMEN ASISTANI - KALAN TESTLER TOPLU HATA TARAMASI',
        ('Sonuc: ' + $status),
        ('Kaynak: ' + $root),
        ('Baslangic: ' + $startedAt.ToString('yyyy-MM-dd HH:mm:ss')),
        ('Bitis: ' + (Get-Date).ToString('yyyy-MM-dd HH:mm:ss')),
        ('Gecen (sadece calistirilan): ' + $passed),
        ('Atlanan (BASARILI SAYILMAZ): ' + $skipped),
        ('Devam baslangici: ' + $StartAt),
        ('Test oncesi arac hazirligi: ' + $setupState),
        ('Bagimlilik kurulumu: ' + $(if ($SkipInstall) { 'mevcut node_modules' } else { 'npm ci' })),
        ('Bu modda planlanan: ' + $plannedRun),
        ('Toplam planlanan: ' + $total),
        ('Calistirilmayan: ' + $notRun),
        ('Basarisiz asama sayisi: ' + @($items | Where-Object { $_.Sonuc -eq 'KALDI' }).Count),
        ('Node/CJS testi dosyasi: ' + $jsTests.Count),
        ('TypeScript testi dosyasi: ' + $tsTests.Count),
        ('Next.js build: ' + $(if ($Build) { 'istendi' } else { 'KAPSAM DISI (istege bagli -Build)' })),
        ('Windows/Electron build: ' + $(if ($WindowsBuild) { 'istendi' } else { 'KAPSAM DISI (istege bagli -WindowsBuild)' })),
        '', 'TEST AYRINTILARI'
    )
    foreach ($r in $items) { $lines += ('[{0}] {1} - {2} - {3}s - {4}' -f $r.No, $r.Sonuc, $r.Test, $r.Saniye, $r.Gunluk) }
    $lines += '', 'BASARISIZ ASAMALAR'
    foreach ($r in $items | Where-Object { $_.Sonuc -eq 'KALDI' }) { $lines += ('[{0}] {1} - {2}' -f $r.No, $r.Test, $r.Gunluk) }
    $lines | Set-Content -LiteralPath $report -Encoding UTF8
    Write-Host ''
    Write-Host ('SONUC: ' + $status + ' | GECEN: ' + $passed + '/' + $plannedRun + ' | ATLANAN: ' + $skipped + ' | HATADAN SONRA CALISTIRILMAYAN: ' + $notRun)
    Write-Host ('Ozet: ' + $report)
    Write-Host ('Gunluk: ' + $journal)
}
if ($failed) { exit 1 } else { exit 0 }
