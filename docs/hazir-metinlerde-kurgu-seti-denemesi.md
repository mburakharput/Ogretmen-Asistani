# Hazır metinlerde beş-kurgu setinin gerçek denemesi

Yeni öğretim seti üç hazır metnin beşer kurgusunda denendi: **15 eşleşme**. Üretici Qwen3:4b, inceleyici Gemma3:4b. Deneme boyunca normal zaman–davranış üretimi kapalı kaldı. Yeni set yalnız deneysel çağrılara verildi.

**Akış çıktısı:** 3 soru taslağı döndü, 4 ret döndü, 8 kayıt hata nedeniyle tamamlanamadı. Bu sayılar pedagojik başarı oranı değildir. Dönen 3 taslaktan Akrep için yazılanı açıkça yanlıştır. İki taslak düzenleme gerektirir. İnceleyicinin reddettiği iki başka üretim de düzenlenerek öğretmen incelemesine sunulabilir.

Örnek setinin öğretmen tarafından denemeye uygun görülmesi, üretilen soruların öğretmen onayı anlamına gelmez. Aşağıdaki incelemeyi asistan yaptı; soruların onayı bekliyor.

| Metin | Kurgu | Asistan incelemesi | Açıklama |
|---|---|---|---|
| Karınca ile Güvercin | Yer–olay ilişkisi | Düzenlenebilir taslak | Soru ve cevap metne bağlı; iki ölçüt aynı ilişkiyi tekrar ediyor. Tek, somut ilişki ölçütüyle sadeleştirilmeli. |
| Karınca ile Güvercin | Kahramanın davranışı–sonuç ilişkisi | Üretim hatası | Uygunluk planı gerçek dayanak vermedi; soru üretimine geçilemedi. Ret kararı sayılmaz. |
| Karınca ile Güvercin | Bir kahramanın diğerine etkisi | Düzenlenebilir taslak | Soru doğru; cevapta dalları düşüren özne karınca gibi yazılmış. Dalları düşüren avcı olarak açıklaştırılmalı. |
| Karınca ile Güvercin | Zaman–davranış ilişkisi | Yanlış plan; kodda durdu | Bir süre sonra zaman etkisi sayılmış; zamanın davranışa etkisi yok. Üretim alıntısı da metinden kesintisiz alınmadığı için durdu. |
| Karınca ile Güvercin | Olaylar arasındaki ilerletici bağlantı | Servis hatası | Ollama HTTP 500; içerik açısından kabul/ret sonucu çıkarılamaz. |
| Ayakkabıcı ile Küçük Yardımcılar | Yer–olay ilişkisi | Ret kararı uygun; gerekçe dar | Mekân özelliğinin etkisi belirtilmediği için ret uygun. Ancak akıntı yok gerekçesi kurguya gereksiz biçimde özel bir örneğin koşulunu taşıyor. |
| Ayakkabıcı ile Küçük Yardımcılar | Kahramanın davranışı–sonuç ilişkisi | Hatalı taslak; akışta durdu | Ayakkabıcı için Tavşan–Kaplumbağa sorusu ve cevabı yazıldı. Geçerli ayakkabıcı alıntısı bu taşımayı meşrulaştırmaz. |
| Ayakkabıcı ile Küçük Yardımcılar | Bir kahramanın diğerine etkisi | Yanlış ret | Yardımcıların ayakkabıcıya etkisi metinde var. Karınca ve güvercin olmaması, bu kurgu için ret nedeni değildir. |
| Ayakkabıcı ile Küçük Yardımcılar | Zaman–davranış ilişkisi | Düzenlenebilir taslak; yanlış inceleme | Gece bekleme ilişkisi gerçek metinde bulunuyor. Model incelemesi geceyi yok saydı. Soru öznesi, cevap cümlesi ve ölçüt sadeleştirilmeli. |
| Ayakkabıcı ile Küçük Yardımcılar | Olaylar arasındaki ilerletici bağlantı | Düzenlenebilir taslak; aşırı ret | Satış parası–yeni deri bağlantısı doğru. Yeni ayakkabılara kadar bağlantı cevapta tamamlanabilir; inceleyicinin tüm ilişkiyi metin dışı sayması yanlış. |
| Akrep ile Kurbağa | Yer–olay ilişkisi | Hatalı kabul | Akrep metninde karınca ve akıntı yok; soru ve cevap başka örnekten taşınmış. Model incelemesi bunu kabul ederek ciddi hata yaptı. Yer–olay kurgusunun bu metne uygunluğu sınır örneği olsa da bu taslak açıkça yanlıştır. |
| Akrep ile Kurbağa | Kahramanın davranışı–sonuç ilişkisi | Yanlış ret | Akrebin sokma davranışı ile kurbağanın gücünün azalması ve birlikte batma sonucu arasında bağlantı var. Model yalnız sırtına alma davranışını düşünüp diğer uygun davranışı gözden kaçırdı. |
| Akrep ile Kurbağa | Bir kahramanın diğerine etkisi | Hatalı taslak; akışta durdu | Kurbağanın akrebin ayağını soktuğu yazıldı; gerçek metinde akrep kurbağayı sokuyor. Dayanak kontrolünde durdu. |
| Akrep ile Kurbağa | Zaman–davranış ilişkisi | Yanlış plan; kodda durdu | Metin zaman–davranış ilişkisi sağlamıyor. Model uygun dediği hâlde gerekli gerçek zaman dayanağını veremedi; kod durdurdu. |
| Akrep ile Kurbağa | Olaylar arasındaki ilerletici bağlantı | Yanlış ret | Zehir yayılması–gücün azalması–yüzememe–batma zinciri incelenebilir. İlk satış gibi başka örneğin olaylarının bulunması gerekli değildir. |

## Öğretmen incelemesi için düzeltilmiş dört aday

Bunlar ham model çıktıları değildir. Modelin ürettiği adaylar dil, özne ve puanlama yönünden asistan tarafından aşağıdaki gibi düzenlendi. Aktif havuza eklenmediler.

### 1. Karınca ile Güvercin — yer ve olay

**Soru:** Irmağın akıntısı, karıncanın yaşadığı tehlikeyi nasıl oluşturmuştur?

**Cevap:** Karınca akıntıya kapıldığı için boğulma tehlikesi yaşamıştır.

**Ölçüt:** Akıntıya kapılmayla boğulma tehlikesi arasında ilişki kurma: 10 puan. Aynı ilişki iki ayrı ölçütle tekrar puanlanmaz.

### 2. Karınca ile Güvercin — bir kahramanın diğerine etkisi

**Soru:** Karıncanın avcının ayağını sokması, güvercinin kurtulmasını nasıl sağlamıştır?

**Cevap:** Avcı acıyla dalları elinden düşürmüş. Çıkan gürültü güvercini uyarmış ve güvercin uçup gitmiştir.

**Ölçütler:** Ayağın sokulmasını avcının dalları düşürmesiyle ilişkilendirme: 5 puan; çıkan sesin güvercini uyararak uçup kurtulmasına yol açmasını açıklama: 5 puan. Anlamca uygun kısa cevaplar kabul edilir.

### 3. Ayakkabıcı ile Küçük Yardımcılar — zaman ve davranış

**Soru:** Ayakkabıcı ile karısı, yardımcıları görmek için neden gece beklemiştir?

**Cevap:** Yardımcılar gece gelip çalıştıkları için onları görebilmek amacıyla gece beklemişlerdir.

**Ölçüt:** Yardımcıların geliş zamanı ile karı kocanın bekleme zamanı arasında bağlantı kurma: 10 puan. Yalnız gece cevabı yeterli değildir. Bu soru elle incelenebilir; kurgunun normal otomatik üretimi açılmadı.

### 4. Ayakkabıcı ile Küçük Yardımcılar — olaylar arasındaki bağlantı

**Soru:** İlk ayakkabıların satılması, daha fazla ayakkabı yapılmasını nasıl sağlamıştır?

**Cevap:** Satıştan gelen parayla yeni deriler alınabilmiş; bu derilerle daha fazla ayakkabı yapılmıştır.

**Ölçüt:** Satış parası, yeni deri alımı ve yeni ayakkabıların yapılması arasında olanak sağlayan bağlantıyı açıklama: 10 puan. Kaç çift deri alındığını ayrıca söylemek zorunlu değildir.

## Bulgu ve sonraki dar adım

Model yalnız yeni öğretim metnini değil, kurgu açıklamasındaki eski hazır soru örneklerini de görüyor. Ayakkabıcı için Tavşan, Akrep için Karınca sorusu üretmesi bu örnekleri gerçek metne uyarlamadan taşıdığını gösteriyor. İnceleyici de geçerli alıntı görüp yanlış soru/cevabı kabul edebiliyor veya doğru bağlantıyı reddedebiliyor.

Bu sonuçla yeni set normal üretime yayılmadı; 245 kurguya toplu değişiklik yapılmadı. Bir sonraki karşılaştırma için aynı hazır metinlerde üretim talimatından eski kişi/olay içeren soru örnekleri çıkarılarak yalnız soyut hedef ve tek yeni öğretim örneği bırakılabilir. Önce bu değişikliğin etkisi dar kapsamda sınanmalı. Veri setini büyütmek tek başına bu metin kullanma hatasını gidermiyor.

## Sınırlar ve kayıtlar

Her eşleşme tek tur çalıştırıldı; tekrarlı başarı ölçümü değildir. Bazı hatalar bozuk/eksik alıntıdan veya servis yanıtından kaynaklandı; anlamsal yanlış ret/kabulden ayrı tutuldu. Öğretim paketindeki ayrı sınama metinleri ve beklenen cevaplar modele aktarılmadı. Hazır metinler, bunların hedeflediği ilişkiler ve alıntılar ham kayıtta korunuyor.

Ham kayıt ve istemler: `prepared-text-teacher-pilot.json`. Tekrar çalışma: `node scripts/run-prepared-text-teacher-pilot.cjs` (aynı ham dosyayı günceller). GitHub’a gönderim ve soru havuzuna ekleme yapılmadı.
