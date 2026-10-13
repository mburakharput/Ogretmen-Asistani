# Yerel model denemesi — 14 Ekim 2026

Bilgisayar: NVIDIA GeForce GTX 1650, 4 GB VRAM. Qwen3:4b önceden kurulu, Gemma3:4b bu çalışma sırasında indirildi. Modeller Ollama üzerinden gerçekten çalıştırıldı. Uygulamanın varsayılan modeli değiştirilmedi.

## Aynı koşullarda karşılaştırma

İki modele aynı altı özgün metin ve aynı Türkçe üretim talimatı verildi. Beklenen karar ve cevaplar modele gönderilmedi. Sıcaklık 0, bağlam 4096, çıktı sınırı 900 token; JSON şeması ve düşünme kapalı ayarı kullanıldı. Her model sırayla çalıştırıldı ve turun sonunda bellekten çıkarıldı.

Kontroller: beklenen uygunluk kararı, doğru kavram cevabı, kaynakta gerçekten bulunan dayanak, tek hedefe bağlı puanlama yapısı ve cevabın soru kökünde verilmemesi. Ret kararında soru/cevap/dayanak alanlarının boş olması da kontrol edildi. Puanlama kontrolü yapısaldır; tam pedagojik değerlendirme değildir.

| Model | Doğru uygunluk kararı | Bütün otomatik kontrolleri geçen | Altı çağrının toplam süresi |
| --- | --- | --- | --- |
| Qwen3:4b | 3/6 | 2/6 | 119,9 saniye |
| Gemma3:4b | 3/6 | 0/6 | 105,5 saniye |

İlk çağrı model yükleme süresini içerir. Bunlar tek tur sonuçlarıdır; genel Türkçe yeteneği veya diğer kurgular için sıralama değildir.

## İçerik incelemesi

Qwen üç uygun tanım metnini de reddetti. İlkinde açık tanımı görmesine rağmen çelişkili ve tekrar eden gerekçe verdi. İki olumsuz örneği temiz biçimde reddetti; çelişkili tanım örneğini reddederken boş olması gereken cevabı doldurdu.

Gemma ilk iki uygun metni reddetti. Üçüncüde tanımdan kavramı buldurmak yerine kavramın anlamını sordu; hedefi tersine çevirdi. Tanımsız metinlerde ret kararı verse de soru ve cevap üretti. Çelişkili tanımların birini seçerek uygun dedi.

Sonuç: Bu deneme Gemma'ya geçmeyi desteklemiyor. Serbest üretimi iki modelden biriyle güvenilir sayamayız. Dar tanım kurgusunda kodla doğrulanan üretim korunur. Model seçim alanı yalnız karşılaştırma içindir; öğretmen onayı sürer.

Uygulamada modelle çalışan kurguların üretim alanında **Yerel model** seçimi bulunur. “Açık tanımdan kavram” kontrollü üretim kullandığından bu seçim o kurguda gösterilmez. Üretilen model taslaklarında kullanılan model adı korunur. Hesap kaydı bu denemede değiştirilmedi; metinler veya sorular gerçek havuza eklenmedi.

Ham sonuçlar: `docs/local-model-comparison.json`; model başına dosyalar aynı dizindedir. Tekrar çalıştırma: `node scripts/compare-local-question-models.cjs qwen3:4b gemma3:4b`. Bu komut gerçek yerel model çağrıları yapar ve her sonuçtan sonra raporu kaydeder.
