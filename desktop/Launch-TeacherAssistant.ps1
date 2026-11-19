$ErrorActionPreference = 'Stop'
$dir = Split-Path -Parent $MyInvocation.MyCommand.Path
$node = Join-Path $dir 'node.exe'
$app = Join-Path $dir 'app'
if (-not (Test-Path $node) -or -not (Test-Path (Join-Path $app 'server.js'))) {
    throw 'Kurulum eksik; uygulamayı yeniden kurun.'
}
$port = 38117
$client = New-Object System.Net.Sockets.TcpClient
try {
    $client.Connect('127.0.0.1', $port)
    throw "Port $port is already in use. Close the application using it first."
} catch [System.Net.Sockets.SocketException] {
    # No existing service may be reused. Launch only our own local server.
} finally { $client.Dispose() }
$env:HOSTNAME = '127.0.0.1'
$env:PORT = [string]$port
$env:NODE_ENV = 'production'
# Local Qwen3 access is exclusively enabled by the packaged Windows launcher.
$env:TEACHER_DESKTOP_LOCAL_AI = '1'
$server = Start-Process -FilePath $node -ArgumentList 'server.js' -WorkingDirectory $app -PassThru -WindowStyle Hidden
$ready = $false
for ($i = 0; $i -lt 80; $i++) {
    Start-Sleep -Milliseconds 250
    if ($server.HasExited) { throw 'Öğretmen Asistanı sunucusu başlatılamadı.' }
    try {
        $response = Invoke-WebRequest -Uri "http://127.0.0.1:$port/" -UseBasicParsing -TimeoutSec 2
        if ($response.StatusCode -ge 200) { $ready = $true; break }
    } catch { }
}
if (-not $ready) { Stop-Process -Id $server.Id -ErrorAction SilentlyContinue; throw 'Yerel sunucu başlatma zaman aşımı.' }
Start-Process "http://127.0.0.1:$port/"
