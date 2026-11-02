# Dinleme sınavı — isteğe bağlı doğal ses MP3

Dinleme Sınavı, tarayıcıdaki kurulu Türkçe seslerle önizlemeyi anahtarsız kullanır. MP3 indirme için sunucu tarafında Microsoft Azure Speech kaynağı gerekir.

Sunucu veya yerel çalıştırma ortamına (GitHub'a değil) şu iki ortam değişkenini tanıtın:

- `AZURE_SPEECH_KEY`: Azure Speech kaynağı anahtarı
- `AZURE_SPEECH_REGION`: Kaynağın bölgesi (ör. `westeurope`)

Anahtar, uygulama koduna, GitHub'a veya tarayıcıya konulmamalıdır. MP3 talebinde giriş yapmış kullanıcının metni Azure Speech'e gönderilir; bulut servisinin ücret/kota ve veri işleme koşulları geçerlidir. Ayarlar yoksa API 503 ve açıklayıcı mesaj döndürür. Sesler: `tr-TR-EmelNeural` (kadın) / `tr-TR-AhmetNeural` (erkek). Hız 0.75–1.25x, metin sınırı 8000 karakterdir.

Tarayıcı Web Speech önizlemesinden MP3 kaydedilmez; servis yapılandırılmadığında MP3 indirilemez. Uygulama otomatik olarak ücretli kaynak oluşturmaz veya kullanıcı adına abonelik başlatmaz.

Dinleme soruları ayrı kâğıtta basılmaz; mevcut Sınav Merkezi soru havuzuna onaysız aktarılır. Tek A4 yüzünü hedefleme ve manuel cevap satırı ayarı mevcut ExamPrintFlow / ExamPaper bileşenlerinde bulunur.

Bu özellik için PR üzerinde yalnızca kod ve testler eklenir. Kullanıcının isteğiyle GitHub Actions elle çalıştırılmaz, imza ve yayın işlemleri yapılmaz.

## İsteğe bağlı yapay zekâ soru önerileri

Sunucuda `OPENAI_API_KEY` tanımlanırsa Dinleme Sınavı ekranında `Yapay zekâ ile soru öner` düğmesi kullanılabilir. İstenirse `OPENAI_LISTENING_MODEL` ayarlanabilir (varsayılan: `gpt-4.1-mini`). Anahtarlar yalnız sunucuda tutulur; istemciye veya GitHub'a yazılmaz. Metin servise gönderildiği için öğretmen paylaşacağı metin üzerinde karar vermelidir. Kullanım kotaya/ücrete tabi olabilir.

Yapay zekâdan 4 kısa cevaplı + 1 toplu (4–5 sözcüklü) anlam/bulmaca sorusu istenir. Sonuçların metin içinde birebir görünen dayanak cümleleri denetlenir; yine de doğruluk garantisi yoktur ve öğretmen onayı zorunludur. Anahtar tanımlanmamışsa çevrimdışı soru taslağı işlevi kullanılabilir.
