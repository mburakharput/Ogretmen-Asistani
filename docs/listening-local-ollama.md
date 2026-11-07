# Ücretsiz yerel Qwen3 soru önerisi (Windows)

Öğretmen Asistanı Windows sürümünde dinleme sınavı sorularını **Ollama qwen3:4b** üzerinden, bulut yapay zekâ API'si olmadan oluşturur.

## Gereksinimler

- Ollama Windows bilgisayarda kurulu ve çalışır olmalı. Sunucu varsayılan olarak `127.0.0.1:11434` üzerinde dinler.
- PowerShell'de `ollama pull qwen3:4b` ile yerel model kurulur.
- `ollama list` modelin kurulu olduğunu, `Invoke-RestMethod http://127.0.0.1:11434/api/version` sunucunun çalıştığını doğrular.
- Model yaklaşık 2,5 GB indirme gerektirir; üretim süresi ekran kartı ve RAM'e göre değişebilir.
- Modelin indirilmesi internete ihtiyaç duyar. Yerel modelle soru üretimi için ücretli API anahtarı gerekmez.

## Nasıl çalışır?

- Windows başlatıcısı yalnızca paketlenmiş yerel sunucuya `TEACHER_DESKTOP_LOCAL_AI=1` tanımlar ve `127.0.0.1:38117` üzerinde çalışır.
- Uygulama **Ücretsiz Qwen3 ile soru öner** düğmesine basıldığında kendi sunucusuna istek gönderir; sunucu yalnızca `127.0.0.1:11434` üzerindeki Ollama API'sine bağlanır.
- Host, Origin ve Fetch Metadata kontrolü yabancı sitelerin yerel modeli tetiklemesini engeller. Geliştirme sunucusu ve Vercel bu yolu varsayılan olarak kullanamaz.
- `think:false` ve JSON şeması ile yalnızca soru önerileri istenir; düşünme metni cevap olarak kabul edilmez.
- Dört kısa cevap ve bir 4–5 sözcüklü anlam sorusu beklenir. Kanıt cümlesi metnin birebir parçası ve sözcükler metinden olmalıdır. Doğrulanmayan sonuç reddedilir.
- Var olan çevrimdışı Türkçe denetiminin **yazım** önerileri soru köklerine uygulanır. Anlamı değiştirebilecek üslup önerileri öğretmen incelemesine bırakılır.
- Soru önerileri yalnız düzenlenebilir taslaktır; öğretmen onaylamadan kesinleştirilmez.
- Öğretmenin metni Supabase'e, OpenAI'a veya Azure'a soru üretimi amacıyla aktarılmaz. Uygulamanın diğer kayıt/oturum özellikleri mevcut akışlarında çalışmaya devam eder.

## Hata giderme

- **Ollama çalışmıyor**: Ollama'yı başlatın veya ayrı PowerShell penceresinde `ollama serve` çalıştırın.
- **Model bulunamadı**: `ollama pull qwen3:4b`.
- **Yanıt süresi doldu**: Metni kısaltıp yeniden deneyin; sistem belleğini ve modeli kontrol edin.
- **Sorular doğrulanmadı**: Daha uzun ve açık bilgi içeren dinleme metni kullanın; modelin uydurduğu bilgi otomatik kabul edilmez.
- **Web sürümünde yerel model görünmüyor**: Bu beklenen davranıştır. Supabase/Vercel sunucusu bilgisayarınızdaki loopback servisini kullanamaz.

## Yayın öncesi

PR #15, #14, #13 bağımlılıkları kontrol edilmeli, derleme ve CI geçmeli; ayrıca gerçek Windows kurulumunda Ollama açık/kapalı, model eksik, uzun Türkçe metin ve 1.0.0→1.0.1 veri koruma testleri tamamlanmalıdır. Mevcut kurulu sürüm değiştirilmez.
