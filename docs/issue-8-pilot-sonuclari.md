# Issue #8 — gerçek yerel model pilotu

Metin: **Karınca ile Güvercin**. Alt bileşen: **T.O.5.13/b**. Beş kurgu ayrı ayrı çalıştırıldı. Üretici Qwen3:4b, ayrı inceleyici Gemma3:4b. Beklenen cevaplar modele gönderilmedi. Üretim, uygulamanın planlama/üretim/düzeltme/inceleme fonksiyonundan geçirildi.

İlk turda inceleme aşamasında Ollama servisi bağlantıyı kesti. Kesinti kaydı ayrı dosyada korundu. Servis yeniden başlatıldı; tamamlanan turda her çağrıdan sonra model bellekten çıkarıldı (`keep_alive:0`). Bunun performans ve model yükleme maliyeti uygulamanın kalıcı bellek ayarından farklıdır. Kesintinin kesin nedeni tespit edilmedi. Sıcaklık 0; bağlam uzunluğu uygulamadaki istem uzunluğuna göre seçildi. Bu tek turdur; modellerin genel yeteneği hakkında başarı oranı değildir.

## Sonuçlar

| Kurgu | Akışın sonucu | Asistanın içerik incelemesi |
|---|---|---|
| 1 — Yer–olay ilişkisi | Plan dayanağında durdu | Anlamca doğru alıntının ilk harfi küçük yazılmış; birebir dayanak kontrolü reddetti. Bu turda soru üretilemedi. |
| 2 — Kahramanın davranışı–sonuç ilişkisi | Üretim ve düzeltme sonrası dayanak kontrolünde durdu | Soru yerine plan açıklaması yazıldı; “ayağını sokağında yürüyerek” şeklinde bozuk/yeni ifade üretildi. İki ayrı kaynak cümlesi aradaki cümle atlanarak tek kesintisiz alıntı gibi birleştirildi. Düzeltme çağrısı gidermedi. |
| 3 — Bir kahramanın diğerine etkisi | Üretildi, Gemma kabul etti | Hedef ve olay zinciri uygun. Cevap cümlesinin öznesi ve dil bilgisi düzeltilmeli; doğrudan öğretmen onayı verilmedi. |
| 4 — Zaman–davranış ilişkisi | Üretildi, Gemma kabul etti | **Yanlış kabul.** Metinde zamanın davranışı belirlediği bir bağlantı yok. “Neden karınca gece beklememişti?” sorusundaki gece ayrıntısı metinde bulunmuyor. Gemma tüm kontrolleri olumlu işaretleyerek bu hatayı kaçırdı. |
| 5 — Olaylar arasındaki ilerletici bağlantı | Plan dayanağında durdu | Dayanakta “kıyıya” yerine “k.ıyıya” yazıldı. Plan açıklamasında kıyıya ulaşma ile suya ulaşma da karıştırıldı. Bu turda soru üretilemedi. |

Akışın döndürdüğü iki soru taslağından yalnız üçüncü kurgu dil düzeltmesiyle öğretmen incelemesine uygun. Dördüncü reddedilmeli. Doğru ret beklenen tek örnekte model ret vermedi. Üç teknik/biçim hatası, hedefin anlamsal olarak yanlış seçilmesiyle aynı tür hata değildir.

## Üçüncü kurgunun öğretmen incelemesi için düzeltilmiş taslağı

Bu cevap aşağıda asistan tarafından düzenlendi; ham model cevabı değiştirilmedi.

**Soru:** Karıncanın avcının ayağını sokması, güvercinin kurtulmasını nasıl sağlamıştır?

**Beklenen cevap:** Avcı acıyla elindeki dalları düşürmüş. Çıkan gürültü güvercini uyarmış ve güvercin uçup gitmiştir.

**Ölçüt:** Ayağın sokulmasını, avcının dalları düşürmesi ve çıkan sesin güvercini uyarması üzerinden kurtuluşla ilişkilendirme. Anlamca eş değer ifadeler kabul edilir; yalnız “güvercini kurtardı” sonucu yeterli değildir.

**Dayanak:** “Adam acıyla tuzak için kullandığı dalları elinden düşürdü. Çıkan gürültü güvercini uyardı; güvercin kanatlarını açarak uçup gitti.”

## Sonraki dar düzeltme

Bu sonuçla 245 kurguya toplu değişiklik yapılmamalı. İlk aday düzeltme, zaman–davranış kurgusunda yalnız olay sırasını gösteren zaman sözünü gerçek zaman etkisinden ayıran planlama ve inceleme talimatıdır. Desteklenen zaman ilişkisi ve desteklenmeyen ardışıklık örneğiyle tekrar sınanmalı. Sadece “gece” sözcüğünü yasaklamak çözüm değildir; başka kaynak metinde gece gerçekten davranışı etkileyebilir.

Dayanak biçim hataları ayrı ele alınmalı. Kaynak alıntısının tek parça olması ve asıl metindeki yazımıyla verilmesi açıklaştırılabilir; anlamca farklı veya uydurulmuş alıntılar kabul edilmemelidir. Model incelemesinin olumlu sonucu öğretmen onayı yerine geçmez.

## Kayıtlar

- Tamamlanan ham tur: `issue-8-local-pilot-qwen3-4b.json` (istemler, yanıtlar, aşamalar, model adları).
- Kesilen ilk tur: `issue-8-local-pilot-qwen3-4b-interrupted.json`.
- Tekrar çalıştırma: `node scripts/run-reading-example-pilot.cjs qwen3:4b`.

Sorular hesaptaki aktif havuza eklenmedi. Uygulamanın model ve üretim kuralları bu test sırasında değiştirilmedi. GitHub’a gönderim yapılmadı.
