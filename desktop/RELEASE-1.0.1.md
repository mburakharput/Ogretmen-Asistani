# Öğretmen Asistanı 1.0.1 — yayın öncesi kontrol

**8 Kasım 2026 itibarıyla durum: YAYINA HAZIR DEĞİL.**

- Temel kod: PR #16 (`feature/listening-local-ollama-qwen3-20261107`), commit `f980c6b2eb86dea38972bef9412607ae27b61e85`; bağımlı PR'lar #13–#15.
- Bu kaynak ZIP'i GitHub commitine ek olarak **15 yerel düzeltme** içerir, GitHub'a commit/push yapılmamıştır.
- PR #16 için TypeScript/ESLint/regresyon ve Windows aday derlemesi/smoke/SHA-256 kontrolleri GitHub CI üzerinde başarılıdır; **birleştirilmiş ZIP için bu testler yeniden çalıştırılmadı**.
- PR'larda depolama tüketimini azaltmak için Windows workflow artifact yüklemesi `skipped`; bu hata veya ZIP'in içinde EXE bulunduğu anlamına gelmez.

## Yayın engelleri

- [ ] Birleştirilmiş kaynakta TypeScript, ESLint, regresyon testleri ve Windows gerçek derlemesi.
- [ ] Kurulum adayı EXE ve `.sha256` doğrulaması, gerekirse imza/bütünlük kanıtı.
- [ ] Ollama `qwen3:4b` ile gerçek Windows testi: bağlantı, model yok, uzun ve Türkçe karakterli metin, beş soru, hata/timeout.
- [ ] 1.0.0 installer'ın kurulum kimliği/kapsamı ve veri dizini kontrollü olarak doğrulansın.
- [ ] Sahte kayıtlarla kurulu **izole Windows test ortamında** yükseltme/geri dönüş ve kayıt korunumu doğrulansın; eski sürümü canlı bilgisayarda kaldırmayın.
- [ ] Giriş, Sınav Merkezi, PDF/A4 çıktı ve bulut yedek/eşitleme akışı, kişisel veri içermeyen test hesabıyla doğrulansın.
- [ ] PR #13 → #14 → #15 → #16 bağımlılıkları, diğer açık PR'lar ve birleşim çatışmaları yeniden incelensin.
- [ ] Yayına geçilecekse, `mburakharput/uygulama-guncellemeleri` içinde Öğretmen Asistanı'na özel taslak sürüm, eski 1.0.0 ile uyumlu manifest ve **çevrimdışı imza** kontrolü yapılsın; özel anahtar GitHub'a eklenmesin.
- [ ] Ancak bu kanıtlardan sonra yayın ve otomatik güncelleme davranışı onaylansın.

## Güvenlik

Geçmiş CI günlüğünde gizli anahtarın yanlışlıkla kullanılmış olabileceği tarihsel bir uyarı bulunuyor. İptal edildiği bilgisi daha önce bildirilmiş olsa da günlük erişimi ve anahtar iptali gerektiğinde güvenli kanaldan tekrar doğrulanmalıdır; anahtar değerlerini raporlara taşımayın.

**Bu belge bir sürüm yayınlandığını, Windows EXE oluşturulduğunu veya mevcut uygulamanın yükseltildiğini iddia etmez.**
