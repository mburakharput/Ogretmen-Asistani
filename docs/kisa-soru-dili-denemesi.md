# Kısa soru dili — yerel model denemesi

Qwen3:4b aynı sekiz kısa metinde, asistanın düzelttiği sabit ilişkilerle yalnız soru yazdı. Önceki ham sonuçlar ayrı dosyada korundu. Cevap ve puanlama model tarafından yeniden üretilmedi.

Sekiz sorunun tamamı 9 sözcükten oluşuyor. Kaynak olaylar soruya kopyalanmadı; davranış ve etki cevabı verilmedi. Sorular davranışı ve diğer kişideki etkisini birlikte soruyor. Ninesi ve Fırıncı sözcükleri iki soruda gereksiz büyük harfle yazılmış; anlamı değiştirmeyen yazım düzeltmesi gerekir.

Bu sonuç yalnız bu sekiz metinde, hazır doğru ilişki verildiğinde soru dilinin kısaltılabildiğini gösterir. Bağımsız ilişki çıkarma hatalarını çözmez; bütün çıktılar ve kurgular için başarı kanıtı değildir. Öğretmen onayı verilmedi ve havuza aktarılmadı.

## ce-01 — Merdivendeki Kutu

Dilan ağır kutuyu merdivenden tek başına çıkaramıyordu. Tolga kutunun diğer ucundan tuttu ve birlikte yukarı taşıdılar.

**Modelin ham sorusu:** Metne göre Tolga ne yapmış ve Dilan nasıl etkilenmiştir?

**Sabit cevap:** Davranış: Kutunun diğer ucundan tutup taşıması. Etki: Tek başına çıkaramadığı kutuyu yukarı çıkarabilmesi.

**Puanlama:**
- Tolga tarafından yapılan davranışı belirtir: Kutunun diğer ucundan tutup taşıması. 5 puan.
- Davranışı Dilan üzerindeki şu etkiyle ilişkilendirir: Tek başına çıkaramadığı kutuyu yukarı çıkarabilmesi. 5 puan.

## ce-02 — Sökülen Düğme

Yağız’ın önlüğünün düğmesi kopmuştu; önünü kapatamıyordu. Ninesi düğmeyi dikti. Yağız önlüğünü ilikleyip dışarı çıktı.

**Modelin ham sorusu:** Metne göre Ninesi ne yapmış ve Yağız nasıl etkilenmiştir?

**Sabit cevap:** Davranış: Düğmeyi dikmesi. Etki: Önlüğünü ilikleyebilmesi.

**Puanlama:**
- Ninesi tarafından yapılan davranışı belirtir: Düğmeyi dikmesi. 5 puan.
- Davranışı Yağız üzerindeki şu etkiyle ilişkilendirir: Önlüğünü ilikleyebilmesi. 5 puan.

## ce-03 — Yol Tarifi

Melis köyde kütüphanenin yolunu bulamamıştı. Fırıncı ona hangi sokaktan dönmesi gerektiğini gösterdi. Melis tarif edilen yolu izleyip kütüphaneye ulaştı.

**Modelin ham sorusu:** Metne göre Fırıncı ne yapmış ve Melis nasıl etkilenmiştir?

**Sabit cevap:** Davranış: Yolu göstermesi. Etki: Kütüphaneye ulaşması.

**Puanlama:**
- Fırıncı tarafından yapılan davranışı belirtir: Yolu göstermesi. 5 puan.
- Davranışı Melis üzerindeki şu etkiyle ilişkilendirir: Kütüphaneye ulaşması. 5 puan.

## ce-04 — Islanan Resim

Onur masadaki su bardağını devirdi. Su, Buse’nin resminin üzerine döküldü. Buse’nin kâğıdı ıslandı ve çizgisinin bir bölümü dağıldı.

**Modelin ham sorusu:** Metne göre Onur ne yapmış ve Buse nasıl etkilenmiştir?

**Sabit cevap:** Davranış: Su bardağını devirmesi. Etki: Resminin ıslanıp çizgisinin dağılması.

**Puanlama:**
- Onur tarafından yapılan davranışı belirtir: Su bardağını devirmesi. 5 puan.
- Davranışı Buse üzerindeki şu etkiyle ilişkilendirir: Resminin ıslanıp çizgisinin dağılması. 5 puan.

## ce-05 — Açılan Geçit

Selda tekerlekli sandalyesiyle bahçe yolundaki geçide geldi. Geçidin önündeki kasalar ilerlemesini engelliyordu. Bahçıvan kasaları kaldırınca Selda bahçenin öte yanına geçti.

**Modelin ham sorusu:** Metne göre bahçıvan ne yapmış ve Selda nasıl etkilenmiştir?

**Sabit cevap:** Davranış: Kasaları kaldırması. Etki: Engellenen geçitten geçebilmesi.

**Puanlama:**
- Bahçıvan tarafından yapılan davranışı belirtir: Kasaları kaldırması. 5 puan.
- Davranışı Selda üzerindeki şu etkiyle ilişkilendirir: Engellenen geçitten geçebilmesi. 5 puan.

## ce-06 — Saklanan Top

Kerem, Nalan’ın oynamak için aradığı topu boş bir dolaba sakladı. Topu bulamayan Nalan oyuna katılamadı.

**Modelin ham sorusu:** Metne göre Kerem ne yapmış ve Nalan nasıl etkilenmiştir?

**Sabit cevap:** Davranış: Topu saklaması. Etki: Topu bulamayarak oyuna katılamaması.

**Puanlama:**
- Kerem tarafından yapılan davranışı belirtir: Topu saklaması. 5 puan.
- Davranışı Nalan üzerindeki şu etkiyle ilişkilendirir: Topu bulamayarak oyuna katılamaması. 5 puan.

## ce-07 — Duyulan Uyarı

Baran bahçedeki açık çukura doğru yürüyordu. İdil çukuru görüp Baran’a durması için seslendi. Uyarıyı duyan Baran durdu ve çukurun yanından dolaştı.

**Modelin ham sorusu:** Metne göre İdil ne yapmış ve Baran nasıl etkilenmiştir?

**Sabit cevap:** Davranış: Durması için seslenmesi. Etki: Durup yolunu değiştirerek çukurdan uzak durması.

**Puanlama:**
- İdil tarafından yapılan davranışı belirtir: Durması için seslenmesi. 5 puan.
- Davranışı Baran üzerindeki şu etkiyle ilişkilendirir: Durup yolunu değiştirerek çukurdan uzak durması. 5 puan.

## ce-08 — Bozulan Köprü

Ela ve Deniz oyuncak arabaları için bir köprü kurmuştu. Ela köprünün bir ayağını çekince köprü yıkıldı. Deniz arabasını köprünün üzerinden geçiremedi.

**Modelin ham sorusu:** Metne göre Ela ne yapmış ve Deniz nasıl etkilenmiştir?

**Sabit cevap:** Davranış: Köprünün ayağını çekmesi. Etki: Arabasını köprüden geçirememesi.

**Puanlama:**
- Ela tarafından yapılan davranışı belirtir: Köprünün ayağını çekmesi. 5 puan.
- Davranışı Deniz üzerindeki şu etkiyle ilişkilendirir: Arabasını köprüden geçirememesi. 5 puan.

