# Inspect the legacy 1.0.0 installation without changing or copying any data.
# Prints only installer metadata, application binary names, and data-directory existence.
$ErrorActionPreference = 'Stop'
$uninstallRoots = @(
  'HKCU:\Software\Microsoft\Windows\CurrentVersion\Uninstall\*',
  'HKLM:\Software\Microsoft\Windows\CurrentVersion\Uninstall\*',
  'HKLM:\Software\WOW6432Node\Microsoft\Windows\CurrentVersion\Uninstall\*'
)
$installed = @(Get-ItemProperty -Path $uninstallRoots -ErrorAction SilentlyContinue |
  Where-Object { $_.DisplayName -match 'Öğretmen Asistanı|OgretmenAsistani|Ogretmen Asistani' })
Write-Host '=== Kurulum metadata (NO KEYS/CONTENTS) ==='
$installed | Select-Object DisplayName, DisplayVersion, PSChildName, InstallLocation, Publisher |
  Format-List | Out-Host
Write-Host '=== Uninstaller type and installed executables ==='
foreach ($root in @("$env:ProgramFiles\OgretmenAsistani", "${env:ProgramFiles(x86)}\OgretmenAsistani")) {
  if (Test-Path -LiteralPath $root) {
    Write-Host "Install folder exists under Program Files."
    Get-ChildItem -LiteralPath $root -File -ErrorAction SilentlyContinue |
      Where-Object { $_.Extension -in @('.exe', '.dll') } |
      Select-Object Name, Length | Format-Table | Out-Host
  }
}
Write-Host '=== Potential app-data folder presence (no file contents) ==='
foreach ($base in @($env:APPDATA, $env:LOCALAPPDATA)) {
  foreach ($name in @('OgretmenAsistani', 'ogretmen-asistani', 'Öğretmen Asistanı')) {
    $p = Join-Path $base $name
    if (Test-Path -LiteralPath $p) {
      Write-Host ("Found data directory under " + (Split-Path $base -Leaf) + " / " + $name)
      $entries = @(Get-ChildItem -LiteralPath $p -Force -ErrorAction SilentlyContinue)
      Write-Host ("Entry count: " + $entries.Count)
    }
  }
}
Write-Host 'No changes were made.'
