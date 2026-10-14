# İlişki önerisindeki yanıt hatası

Ollama sunucusu erişilebilir durumdaydı. Uygulamanın genel JSON modundaki isteği tekrar çalıştırıldığında HTTP 500 ve `prediction aborted, token repeat limit reached` döndü. Sorun servis bağlantısından değil, üretim sırasında tekrar sınırına takılmaktan kaynaklandı.

İlişki uç noktası, daha önceki denemelerde kullanılan alanları belirlenmiş JSON şemasına geçirildi. Kısa istemlerde bağlam 8192 yerine 4096 yapıldı. Aynı Karınca ile Güvercin isteği düzeltmeden sonra HTTP 200 ile tamamlandı. Genel model yardımcısı tekrar sınırı hatasını artık bağlantı hatası gibi göstermiyor.

Başarılı HTTP yanıtı doğru ilişki anlamına gelmez: bu kontrolde model karıncanın yaprağa çıkması ile güvercinin uçmasını yanlış bağladı. Bu aday öğretmen düzeltmesi olmadan kullanılmamalı. İlişki inceleme adımı ve kaynak cümlesi kontrolleri bu nedenle korunuyor.

TypeScript, iki soru hedefi/puanlama ve ilişki onay kontrolleri geçti. Oturumla uygulama ekranındaki yeni istek kullanıcı tarafından yeniden denenmeli.
