# Dinleme sınavı — metin, soru ve seslendirme

Bu bölümde dinleme metni ve soru taslakları hazırlanır. Sorular öğretmenin incelemesi/onayı olmadan kesinleştirilmez. Metnin veya cevapların doğruluğu model tarafından garanti edilmez.

## Ses seçenekleri

- **Tarayıcı sesi:** Sistemde bulunan Türkçe seslerle önizleme yapılabilir; bu yöntemden doğrudan MP3 dosyası çıkarılmaz.
- **Azure Neural MP3 (isteğe bağlı):** Sunucu ortamında `AZURE_SPEECH_KEY` ve `AZURE_SPEECH_REGION` gerekir. `tr-TR-EmelNeural` / `tr-TR-AhmetNeural`, hız 0.75–1.25×, güvenli SSML duraklama/telaffuz ve uygulama içi dinleme akışı bulunur. Metin öğretmenin isteğiyle harici servise iletilir; ücret/kota doğabilir. Anahtarlar istemciye veya GitHub'a eklenmez.

## Soru önerisi yöntemleri

- **Elle/çevrimdışı taslak:** Servis olmadan soru hazırlama ve öğretmen düzenlemesi mümkündür.
- **Ücretsiz yerel Qwen3 4B:** Yalnız paketlenmiş Windows sürümünde çalışan `127.0.0.1:38117` sunucusunun `127.0.0.1:11434` Ollama servisiyle görüşmesiyle çalışır. Bilgisayarda Ollama ve `qwen3:4b` önceden kurulu olmalıdır. Web/Vercel sürümünde otomatik açılmaz. Ayrıntılar: [docs/listening-local-ollama.md](../../docs/listening-local-ollama.md).
- **OpenAI (isteğe bağlı):** Sunucuda `OPENAI_API_KEY` tanımlıysa ayrı, ücret/kota gerektirebilen öneri akışı vardır. `OPENAI_LISTENING_MODEL` isteğe bağlıdır. Metin yalnız öğretmen bu işlemi başlatırsa harici servise gönderilir. Yapılandırma ve ses servisleri: [docs/listening-ai-voice-setup.md](../../docs/listening-ai-voice-setup.md).

Modelden dört kısa cevaplı ve bir sözcük anlamı sorusu istenir. Kanıt cümlesi ve sözcüklerin kaynak metinle eşleşmesi denetlenir; pedagojik doğruluk, sınıf düzeyi ve cevapların uygunluğu öğretmenin sorumluluğundadır.

## Test ve sürüm durumu

PR #13–#16 geliştirme zinciri temel alınmıştır; bu ZIP'de yerel düzeltmeler de vardır. Birleşik paket gerçek Windows/Ollama kabul testinden geçmedi. Mevcut 1.0.0 kurulumunun üzerine yüklenmemelidir.
