# Öğretmen Asistanı 1.0.1 – yayın kontrolü

## Derleme
- Kaynak dal: `master`; sürüm: `1.0.1`.
- GitHub Actions: `Teacher Assistant Windows candidate`.
- Derleme çıktısı: `OgretmenAsistani-1.0.1-windows-candidate` adlı Actions artifact ZIP.
- Paket içinde `OgretmenAsistani-1.0.1-Setup-x64.exe` ve `.sha256` bulunmalıdır.
- Artifact, GitHub Release değildir; kendi başına otomatik güncelleme başlatmaz.
- Gizli `sb_secret_` anahtarını CI, uygulama veya bu dosyalara ASLA eklemeyin.

## Yayın engelleri (hepsi çözülmeden genel dağıtım yapmayın)
1. 1.0.0 kurulumunun Inno Setup `AppId`, kurulum kapsamı, yükleme konumu ve veri dizini eski kurulum kaynakları veya izole test makinesindeki kaldırıcı kayıtları üzerinden doğrulansın.
2. 1.0.0 üzerine 1.0.1 test kurulumu yapılarak eski uygulama/veri/kısayol ve giriş davranışı kontrol edilsin; kurulum eski uygulamayı ikinci ayrı program olarak bırakmamalı.
3. Sınav Merkezi hesap kaydetme ve bulut yedekleme işlemleri Windows dağıtımında test edilsin. Öğrenci verileri canlı sistemde değiştirilmesin.
4. İndirilen EXE için `.sha256` doğrulaması yapılsın.
5. `OgretmenAsistani-v1.0.1` etiketiyle dağıtım deposunda taslak Release açılsın; uygun kökten **çevrimdışı imzalanmış** 1.0.1 manifest ve `.sig` doğrulanıp yüklensin. Özel Ed25519 anahtar GitHub'a yüklenmesin. İmza formatı/kök anahtar 1.0.0 uygulamasıyla uyumlu olmadan dağıtım yapılmasın.
6. Ancak bunlardan sonra taslak Release yayımlansın ve mevcut 1.0.0 kullanıcıları için güncelleme kontrolü test edilsin.

### Güvenlik notu
2026-10-26 tarihinde önceki Windows CI kaydına yanlışlıkla bir `sb_secret_` değeri eklenmişti. Kullanıcı anahtarı Supabase'de iptal ettiğini bildirdi. Bunun yanında eski CI çalışmasının günlüklerinin depoda hâlâ erişilebilir olup olmadığı denetlenmeli.

Bu dosyanın varlığı, yükseltme veya imza doğrulaması yapılmış olduğu anlamına **gelmez**.
