# Ed25519 açık anahtar tanımı — 1.0.19

- `desktop/electron/update-trust.cjs` artık yalnızca yeni yayın zinciri için **açık** Ed25519 anahtarını içeriyor.
- Açık anahtar, kullanıcının sağladığı `OgretmenAsistani.key` özel anahtar tohumundan türetildi ve ayrıca sağlanan `OgretmenAsistani-public.pem` ile birebir karşılaştırıldı.
- **Özel `.key` veya `.pem` hiçbir kaynağa eklenmedi.** Testler geçici, bağımsız anahtarlarla çalışır.
- Kullanıcı eski GitHub yayınlarını kullanmayacağını belirttiğinden geçmiş yayın manifestleriyle güven sürekliliği doğrulanmadı. Gelecek manifestler aynı anahtar çiftiyle imzalanmalıdır.
- Daha önce özel anahtarın sohbet ortamına yüklenmiş olması nedeniyle gelecekte güvenli anahtar rotasyonu önerilir.
- Gerçek Windows uygulaması/PackPilot yayın hattında uçtan uca üretim doğrulaması bu pakette yapılmadı.
