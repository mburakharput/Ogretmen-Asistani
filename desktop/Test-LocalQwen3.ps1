# Read-only acceptance test for an *isolated, already-built* Windows candidate.
# Does not install, upgrade, modify user databases or stop existing processes.
param(
  [string]$CandidateDirectory = (Join-Path $PSScriptRoot '..\dist\OgretmenAsistani'),
  [switch]$StatusOnly
)
$ErrorActionPreference = 'Stop'
$port = 38117
$base = "http://127.0.0.1:$port"
$ollama = 'http://127.0.0.1:11434'
$node = Join-Path $CandidateDirectory 'node.exe'
$app = Join-Path $CandidateDirectory 'app'
if (!(Test-Path $node) -or !(Test-Path (Join-Path $app 'server.js'))) {
  throw 'Test adayi eksik. PR #16 kaynak kodunu ayri klasorde derleyin; kurulu 1.0.0 dosyalarini kullanmayin.'
}
try {
  $tags = Invoke-RestMethod "$ollama/api/tags" -TimeoutSec 5
} catch {
  throw 'Ollama calismiyor. Ayrica PowerShell penceresinde ollama serve komutunu calistirin.'
}
if (!($tags.models | Where-Object { $_.name -eq 'qwen3:4b' -or $_.model -eq 'qwen3:4b' })) {
  throw 'qwen3:4b yuklu degil. ollama pull qwen3:4b komutunu calistirin.'
}
$tcp = [System.Net.Sockets.TcpClient]::new()
try {
  $tcp.Connect('127.0.0.1', $port)
  throw "Port $port dolu. Calisan uygulamayi kendiniz kapatip yeniden deneyin; test mevcut surecleri durdurmaz."
} catch [System.Net.Sockets.SocketException] {
  # Expected: no server is listening on candidate port.
} finally { $tcp.Dispose() }
$logs = Join-Path ([System.IO.Path]::GetTempPath()) ("teacher-qwen-test-" + [guid]::NewGuid().ToString('N'))
New-Item -Path $logs -ItemType Directory -Force | Out-Null
$server = $null
$previous = @{}
foreach ($key in @('HOSTNAME','PORT','NODE_ENV','TEACHER_DESKTOP_LOCAL_AI')) {
  $previous[$key] = [Environment]::GetEnvironmentVariable($key,'Process')
}
try {
  $env:HOSTNAME = '127.0.0.1'
  $env:PORT = [string]$port
  $env:NODE_ENV = 'production'
  $env:TEACHER_DESKTOP_LOCAL_AI = '1'
  $server = Start-Process -FilePath $node -ArgumentList 'server.js' -WorkingDirectory $app -PassThru -WindowStyle Hidden -RedirectStandardOutput (Join-Path $logs 'stdout.txt') -RedirectStandardError (Join-Path $logs 'stderr.txt')
  $ready = $false
  for ($i = 0; $i -lt 50; $i++) {
    if ($server.HasExited) { throw 'Izole uygulama sunucusu erken kapandi.' }
    try {
      $status = Invoke-RestMethod "$base/api/dinleme-soru-yerel" -TimeoutSec 2
      if ($status.desktop -eq $true) { $ready = $true; break }
    } catch { }
    Start-Sleep -Milliseconds 250
  }
  if (!$ready) { throw 'Izole uygulama sunucusu yerel AI endpointini baslatamadi.' }
  if (!$status.available) { throw "Model kullanilamiyor: $($status.reason)" }
  Write-Host 'OK: Izole Windows adayi Ollama qwen3:4b modelini goruyor.'
  if (!$StatusOnly) {
    $sample = "Ziya Pasa Adana'da insanlarin sagligi icin calisiyordu. Kentte sitma ile mucadele etmek istiyordu. Bu nedenle cevreye fidanlar ve agaclar dikilmesini sagladi. Halk bu calismayi destekledi. Buyuyen fidanlar zamanla agac oldu. Cocuklar bahcede yeni agaclari gordu."
    $requestBody = @{text=$sample;grade=5} | ConvertTo-Json -Compress
    try {
      $result = Invoke-RestMethod -Uri "$base/api/dinleme-soru-yerel" -Method Post -ContentType 'application/json; charset=utf-8' -Headers @{Origin=$base;'Sec-Fetch-Site'='same-origin'} -Body ([Text.Encoding]::UTF8.GetBytes($requestBody)) -TimeoutSec 130
    } catch {
      throw 'Model testte 5 gecerli soru uretmedi veya zaman asimina ugradi. Detay icin endpoint yanitini uygulama testinde inceleyin.'
    }
    if ($result.questions.Count -ne 5) { throw "Beklenen 5 soru, alinan $($result.questions.Count)." }
    Write-Host 'OK: 5 soru taslagi uretildi. Cevaplarin dogrulugu ogretmen tarafindan kontrol edilmeli.'
    foreach ($q in $result.questions) {
      Write-Host ("- {0}: {1}" -f $q.type,$q.question)
    }
  }
} finally {
  if ($server -and !$server.HasExited) { Stop-Process -Id $server.Id -Force -ErrorAction SilentlyContinue }
  foreach ($key in $previous.Keys) {
    [Environment]::SetEnvironmentVariable($key,$previous[$key],'Process')
  }
  Remove-Item $logs -Recurse -Force -ErrorAction SilentlyContinue
}
