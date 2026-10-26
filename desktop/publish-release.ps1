param([switch]$Publish)
$ErrorActionPreference='Stop'
$repo='mburakharput/uygulama-guncellemeleri'
$version=(Get-Content -LiteralPath (Join-Path $PSScriptRoot 'package.json') -Raw | ConvertFrom-Json).version
$tag="OgretmenAsistani-v$version"
$credentialInput="protocol=https`nhost=github.com`n`n"
$credentialOutput=$credentialInput | git credential fill
if($LASTEXITCODE -ne 0){throw 'GitHub oturumu bulunamadı.'}
$passwordLine=$credentialOutput | Where-Object {$_ -like 'password=*'} | Select-Object -First 1
if(-not $passwordLine){throw 'GitHub yayınlama kimliği bulunamadı.'}
$token=$passwordLine.Substring(9)
$headers=@{Authorization="Bearer $token";Accept='application/vnd.github+json';'X-GitHub-Api-Version'='2022-11-28'}
$api="https://api.github.com/repos/$repo"
$files=@("OgretmenAsistani-$version-Setup-x64.exe","OgretmenAsistani-$version-Setup-x64.exe.sha256","OgretmenAsistani-$version-manifest.json","OgretmenAsistani-$version-manifest.json.sig",'startup-check.json','build-provenance.json')
foreach($name in $files){if(-not(Test-Path -LiteralPath (Join-Path $PSScriptRoot "dist/$name"))){throw "Yayın dosyası eksik: $name"}}
$manifest=Get-Content -LiteralPath (Join-Path $PSScriptRoot "dist/OgretmenAsistani-$version-manifest.json") -Raw | ConvertFrom-Json
$exe=Join-Path $PSScriptRoot "dist/OgretmenAsistani-$version-Setup-x64.exe"
if((Get-FileHash -LiteralPath $exe -Algorithm SHA256).Hash.ToLowerInvariant() -ne $manifest.sha256){throw 'Kurulum özeti değişmiş.'}
$releases=Invoke-RestMethod "$api/releases?per_page=100" -Headers $headers
$release=$releases | Where-Object {$_.tag_name -eq $tag} | Select-Object -First 1
if($release -and -not $release.draft){throw 'Bu sürüm zaten yayımlanmış; dosyalar değiştirilmeyecek.'}
if(-not $release){
 $notes=@"
## Öğretmen Asistanı $version — Windows x64

- Uygulama ve yerel sunucu kurulumun içindedir; Vercel veya ayrı Node.js kurulumu gerekmez.
- Dinleme sınavı: 5 soru / 100 puan, ayrı öğretmen metni ve cevap anahtarı.
- En az 4 sözcüklü anlam bulma, anlam yazma ve bulmaca seçenekleri.
- A4 sınav kâğıdında dengeli cevap alanları, ardışık metin soruları ve eşit görsel/cevap alanı.
- Özgün logo, Türkçe kurulum ve kaldırma ekranı.
- Ed25519 imzalı güncelleme kaydı ve SHA-256 denetimi.

**Kurulum:** OgretmenAsistani-$version-Setup-x64.exe dosyasını indirin. Program Files kurulumu yönetici onayı ister. Windows yayıncı sertifikası bulunmadığından bilinmeyen yayıncı uyarısı görülebilir.

**Bağlantı:** Program Windows'ta yerel çalışır; mevcut hesaba giriş, bulut kayıtları ve dış kaynak işlemleri internet gerektirir. Bu sürüm tam çevrimdışı veritabanı sürümü değildir.

Kaynak kod, oturumlar, özel anahtarlar ve öğrenci kayıtları bu dağıtım deposuna yüklenmez. Yalnız kurulum, imzalı sürüm kaydı ve kişisel veri içermeyen açılış kontrolü dağıtılır.

Doğrulananlar: üretim derlemesi, gerçek Windows EXE açılışı, beş soruluk dinleme kâğıdı, öğrenci/öğretmen ayrımı, imza ve değiştirilmiş kayıt reddi. İlk sürümde yerinde yeniden kurulum/kaldırma testi yapılmadı.
"@
 $body=@{tag_name=$tag;name="Öğretmen Asistanı $version · Windows";body=$notes;draft=$true;prerelease=$false;make_latest='false'} | ConvertTo-Json
 $release=Invoke-RestMethod "$api/releases" -Method Post -Headers $headers -ContentType 'application/json; charset=utf-8' -Body ([Text.Encoding]::UTF8.GetBytes($body))
}
foreach($name in $files){
 if($release.assets.name -contains $name){continue}
 $path=Join-Path $PSScriptRoot "dist/$name"
 $upload="https://uploads.github.com/repos/$repo/releases/$($release.id)/assets?name=$([Uri]::EscapeDataString($name))"
 $null=Invoke-RestMethod $upload -Method Post -Headers $headers -ContentType 'application/octet-stream' -InFile $path -TimeoutSec 600
}
$release=Invoke-RestMethod "$api/releases/$($release.id)" -Headers $headers
foreach($name in $files){
 $asset=$release.assets | Where-Object {$_.name -eq $name -and $_.state -eq 'uploaded'}
 if($asset.Count -ne 1){throw "Yükleme doğrulanamadı: $name"}
 $localHash=(Get-FileHash -LiteralPath (Join-Path $PSScriptRoot "dist/$name") -Algorithm SHA256).Hash.ToLowerInvariant()
 if($asset.digest -ne "sha256:$localHash"){throw "Yüklenen dosya özeti eşleşmiyor: $name"}
}
$remoteExe=$release.assets | Where-Object {$_.name -eq "OgretmenAsistani-$version-Setup-x64.exe"}
if($remoteExe.digest -ne "sha256:$($manifest.sha256)" -or $remoteExe.size -ne $manifest.size){throw 'GitHub kurulum özeti eşleşmiyor.'}
if($Publish){
 $release=Invoke-RestMethod "$api/releases/$($release.id)" -Method Patch -Headers $headers -ContentType 'application/json' -Body '{"draft":false,"make_latest":"false"}'
 $readme=Invoke-RestMethod "$api/contents/README.md" -Headers $headers
 $text=[Text.Encoding]::UTF8.GetString([Convert]::FromBase64String($readme.content))
 $row="| Öğretmen Asistanı | $version | [Setup indir](https://github.com/$repo/releases/download/$tag/OgretmenAsistani-$version-Setup-x64.exe) |"
 if($text -notmatch '(?m)^\| Öğretmen Asistanı \|'){$text=$text.Replace('|---|---|---|',"|---|---|---|`n$row")}
 $update=@{message="Öğretmen Asistanı $version Windows indirmesini ekle";sha=$readme.sha;content=[Convert]::ToBase64String([Text.Encoding]::UTF8.GetBytes($text))} | ConvertTo-Json
 $null=Invoke-RestMethod "$api/contents/README.md" -Method Put -Headers $headers -ContentType 'application/json; charset=utf-8' -Body ([Text.Encoding]::UTF8.GetBytes($update))
}
[PSCustomObject]@{url=$release.html_url;draft=$release.draft;assets=$release.assets.Count;sha256=$manifest.sha256} | ConvertTo-Json
$token=$null;$headers=$null;$credentialOutput=$null
