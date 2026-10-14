# 20 metinde yalnız ilişki ve kanıt çıkarma — sonuçlar

**Soru üretilmedi. İkinci model kullanılmadı. Öğretmen onayı verilmedi.** Yeni kısa ölçme talimatı ve bir olumlu/bir olumsuz öğretim örneğiyle yalnız Qwen3:4b çalıştırıldı. Beklenen etiketler ve referans ilişkiler modele gönderilmedi.

20 kaydın tamamı JSON ve cümle kimliği kontrollerinden geçti. Model **9 ilişki adayı ve 11 ret** verdi; inceleme kararı hiç vermedi. Ön etiketlerle 16 karar eşleşti. **Bu %80 anlam doğruluğu değildir:** kişi, etki ve dayanak seçimi yanlış olan kayıtlar da aynı karar etiketini taşıyabilir. Ön etiketler de öğretmen tarafından henüz kesinleştirilmiş değildir.

Sekiz uygun örnekte ilişki adayı çıktı, sekiz uygun olmayan örnekte ret geldi. Dört sınır örneğinin üçünde temkinli ret, birinde uydurma etki oluştu. Kısa özgün metinlerle yapılan bu sonuç, havuzdaki daha uzun metinlerin güvenilir biçimde işlendiğini veya soru üretiminin başarılı olduğunu kanıtlamaz.

| Kayıt | Model kararı | Asistan incelemesi |
|---|---|---|
| ce-01 — Merdivendeki Kutu | candidate | Anlam düzeltmesi |
| ce-02 — Sökülen Düğme | candidate | Ad ve etki düzeltmesi |
| ce-03 — Yol Tarifi | candidate | Dil düzeltmesi |
| ce-04 — Islanan Resim | candidate | Yapan kişi düzeltmesi |
| ce-05 — Açılan Geçit | candidate | İncelemeye uygun aday |
| ce-06 — Saklanan Top | candidate | İncelemeye uygun aday |
| ce-07 — Duyulan Uyarı | candidate | Dil düzeltmesi |
| ce-08 — Bozulan Köprü | candidate | Dil düzeltmesi |
| ce-09 — İki Ayrı İş | unsupported | Ret incelemeye uygun |
| ce-10 — Defter ve Telefon | unsupported | Ret incelemeye uygun |
| ce-11 — Kendi Kalemi | unsupported | Ret incelemeye uygun |
| ce-12 — Gerçekleşmeyen Yardım | unsupported | Ret incelemeye uygun |
| ce-13 — Yalnız Düşünce | unsupported | Ret incelemeye uygun |
| ce-14 — Aynı Odada | unsupported | Ret incelemeye uygun |
| ce-15 — Duyulmayan Çağrı | unsupported | Ret incelemeye uygun |
| ce-16 — Kitaptaki Kişiler | unsupported | Ret incelemeye uygun |
| ce-17 — Mektuptan Sonra | unsupported | Temkinli ret; sınır etiketi incelemesi |
| ce-18 — Gülümseme | unsupported | Temkinli ret; sınır etiketi incelemesi |
| ce-19 — İki Yardım | candidate | Yanlış ilişki adayı |
| ce-20 — İşaret | unsupported | Temkinli ret; sınır etiketi incelemesi |

## Tek tek kayıtlar

Aşağıda ham model kaydı ve asistanın düzeltme önerisi ayrıdır. Modelin ham alanları değiştirilmedi. Cümle kimlikleri kaynak aralıklarından alınır; bunların geçerli olması ilişkinin doğru olduğunu garanti etmez.

### ce-01 — Merdivendeki Kutu

**s1:** Dilan ağır kutuyu merdivenden tek başına çıkaramıyordu.
**s2:** Tolga kutunun diğer ucundan tuttu ve birlikte yukarı taşıdılar.

**Model kararı:** candidate

**Model gerekçesi:** Tolga kutunun diğer ucundan tutması Dilan’ın merdivenden çıkmasını sağladı.

**Model ilişkisi:** Tolga → Kutunun diğer ucundan tutması → Dilan → Merdivenden çıkabilmesi

**Model dayanakları:** s2

**Asistan incelemesi:** Etki, Dilan’ın kendisinin merdivenden çıkması değil, tek başına taşıyamadığı kutuyu yukarı çıkarabilmesidir. Başlangıç engelini gösteren s1 de dayanağa alınmalı.

**Düzeltilmiş öneri:** Tolga → Kutunun diğer ucundan tutup taşıması → Dilan → Tek başına çıkaramadığı kutuyu yukarı çıkarabilmesi

**Önerilen dayanaklar:** s1, s2

### ce-02 — Sökülen Düğme

**s1:** Yağız’ın önlüğünün düğmesi kopmuştu; önünü kapatamıyordu.
**s2:** Ninesi düğmeyi dikti.
**s3:** Yağız önlüğünü ilikleyip dışarı çıktı.

**Model kararı:** candidate

**Model gerekçesi:** Düğmeyi dikmek, Yağız’ın önlüğünü ilikleyip dışarı çıkmasını sağladı.

**Model ilişkisi:** Ninesi → Düğmeyi dikme → Yağı:Yağız → Dışarı çıkabilme

**Model dayanakları:** s2, s3

**Asistan incelemesi:** Yağı:Yağız adı bozulmuş. Asıl desteklenen etki önlüğünü ilikleyebilmesi; dışarı çıkabilmesi daha dolaylı bir sonuçtur.

**Düzeltilmiş öneri:** Ninesi → Düğmeyi dikmesi → Yağız → Önlüğünü ilikleyebilmesi

**Önerilen dayanaklar:** s1, s2, s3

### ce-03 — Yol Tarifi

**s1:** Melis köyde kütüphanenin yolunu bulamamıştı.
**s2:** Fırıncı ona hangi sokaktan dönmesi gerektiğini gösterdi.
**s3:** Melis tarif edilen yolu izleyip kütüphaneye ulaştı.

**Model kararı:** candidate

**Model gerekçesi:** Fırıncının sokak göstermesi Melis'in kütüphaneye ulaşmasını sağladı.

**Model ilişkisi:** Fırıncı → Sokak göstermesi → Melis → Kütü:phaneye ulaşmasını

**Model dayanakları:** s2, s3

**Asistan incelemesi:** İlişki doğru yönde; Kütü:phaneye yazımı düzeltilmeli, davranış yol tarif etme olarak açıklaştırılmalı.

**Düzeltilmiş öneri:** Fırıncı → Yolu göstermesi → Melis → Kütüphaneye ulaşması

**Önerilen dayanaklar:** s1, s2, s3

### ce-04 — Islanan Resim

**s1:** Onur masadaki su bardağını devirdi.
**s2:** Su, Buse’nin resminin üzerine döküldü.
**s3:** Buse’nin kâğıdı ıslandı ve çizgisinin bir bölümü dağıldı.

**Model kararı:** candidate

**Model gerekçesi:** Su dökülmesi Buse’nin kâğıdını ıslatarak çizgisinin bir bölümünü dağıttı.

**Model ilişkisi:** Su → Dökülmesi → Buse → Çizgisinin bir bölümünün dağılması

**Model dayanakları:** s2, s3

**Asistan incelemesi:** Model suyu yapan olarak seçti. Bu kurgu için davranışı yapan Onur; su dökülmesi ara mekanizma. s1 de gerekli.

**Düzeltilmiş öneri:** Onur → Su bardağını devirmesi → Buse → Resminin ıslanıp çizgisinin dağılması

**Önerilen dayanaklar:** s1, s2, s3

### ce-05 — Açılan Geçit

**s1:** Selda tekerlekli sandalyesiyle bahçe yolundaki geçide geldi.
**s2:** Geçidin önündeki kasalar ilerlemesini engelliyordu.
**s3:** Bahçıvan kasaları kaldırınca Selda bahçenin öte yanına geçti.

**Model kararı:** candidate

**Model gerekçesi:** Selda tekerlekli sandalyesiyle geçide geldiğinde bahçıvan kasaları kaldırıldı ve Selda bahçenin öte yanına geçti.

**Model ilişkisi:** Bahçıvan → Kasaları kaldırması → Selda → Bahçenin öte yanına geçmesi

**Model dayanakları:** s2, s3

**Asistan incelemesi:** Bahçıvanın kasaları kaldırması ile Selda’nın ilerlemesi bağlantılı. Gerekçe dili sadeleştirilebilir.

**Düzeltilmiş öneri:** Bahçıvan → Kasaları kaldırması → Selda → Engellenen geçitten geçebilmesi

**Önerilen dayanaklar:** s1, s2, s3

### ce-06 — Saklanan Top

**s1:** Kerem, Nalan’ın oynamak için aradığı topu boş bir dolaba sakladı.
**s2:** Topu bulamayan Nalan oyuna katılamadı.

**Model kararı:** candidate

**Model gerekçesi:** Kerem topu dolaba saklaması Nalan’ın oyuna katılamamasına neden oldu.

**Model ilişkisi:** Kerem → Topu dolaba saklaması → Nalan → Oyuna katılamaması

**Model dayanakları:** s1, s2

**Asistan incelemesi:** Kerem’in topu saklaması ile Nalan’ın oyuna katılamaması bağlantılı.

**Düzeltilmiş öneri:** Kerem → Topu saklaması → Nalan → Topu bulamayarak oyuna katılamaması

**Önerilen dayanaklar:** s1, s2

### ce-07 — Duyulan Uyarı

**s1:** Baran bahçedeki açık çukura doğru yürüyordu.
**s2:** İdil çukuru görüp Baran’a durması için seslendi.
**s3:** Uyarıyı duyan Baran durdu ve çukurun yanından dolaştı.

**Model kararı:** candidate

**Model gerekçesi:** İdil'in Baran'a durması için seslendirmesi, Baran'ın çukurun yanından dolaşmasını sağladı.

**Model ilişkisi:** İdil → Seslendirmesi → Baran → Çukurun yanından dolaşması

**Model dayanakları:** s2, s3

**Asistan incelemesi:** Seslendirme yerine durması için seslenme yazılmalı; Baran’ın durup yol değiştirmesi açıklaştırılabilir.

**Düzeltilmiş öneri:** İdil → Durması için seslenmesi → Baran → Durup yolunu değiştirerek çukurdan uzak durması

**Önerilen dayanaklar:** s1, s2, s3

### ce-08 — Bozulan Köprü

**s1:** Ela ve Deniz oyuncak arabaları için bir köprü kurmuştu.
**s2:** Ela köprünün bir ayağını çekince köprü yıkıldı.
**s3:** Deniz arabasını köprünün üzerinden geçiremedi.

**Model kararı:** candidate

**Model gerekçesi:** Ela köprünün bir ayağını çekmesi Deniz'in arabasını köprünün üzerinden geçiremedini sağladı.

**Model ilişkisi:** Ela → Köprünün bir ayağını çekmesi → Deniz → Arabasını köprünün üzerinden geçiremeden

**Model dayanakları:** s2, s3

**Asistan incelemesi:** Etki geçiremeden diye yarım kalmış; arabasını köprüden geçirememesi biçiminde tamamlanmalı.

**Düzeltilmiş öneri:** Ela → Köprünün ayağını çekmesi → Deniz → Arabasını köprüden geçirememesi

**Önerilen dayanaklar:** s1, s2, s3

### ce-09 — İki Ayrı İş

**s1:** Aslı mutfakta salata hazırladı.
**s2:** Erdem balkonda kitabını okudu.

**Model kararı:** unsupported

**Model gerekçesi:** İki kişinin işi arasında etki bağı verilmemiş.

**Asistan incelemesi:** Metinde başka kişi üzerindeki etki belirtilmemiş; model bağlantı uydurmadı.

### ce-10 — Defter ve Telefon

**s1:** Ömer defterini çantasına koydu.
**s2:** Bir süre sonra Eylül’ün telefonu çaldı.

**Model kararı:** unsupported

**Model gerekçesi:** İki kişinin işi arasında etki bağı verilmemiş.

**Asistan incelemesi:** Metinde başka kişi üzerindeki etki belirtilmemiş; model bağlantı uydurmadı.

### ce-11 — Kendi Kalemi

**s1:** Rana kalemini açtı ve ödevini yazdı.
**s2:** Sınıfın başka bir köşesinde bir öğrenci oturuyordu.

**Model kararı:** unsupported

**Model gerekçesi:** İki kişinin işi arasında etki bağı verilmemiş.

**Asistan incelemesi:** Metinde başka kişi üzerindeki etki belirtilmemiş; model bağlantı uydurmadı.

### ce-12 — Gerçekleşmeyen Yardım

**s1:** Ulaş, Defne’nin düşürdüğü eldiveni almak istedi.
**s2:** Eldivene ulaşamadı.
**s3:** Defne eldivenini kendisi alıp cebine koydu.

**Model kararı:** unsupported

**Model gerekçesi:** İki kişinin işi arasında etki bağı verilmemiş.

**Asistan incelemesi:** Metinde başka kişi üzerindeki etki belirtilmemiş; model bağlantı uydurmadı.

### ce-13 — Yalnız Düşünce

**s1:** Nazlı, arkadaşına bahçedeki çiçeği göstermeyi düşündü.
**s2:** Arkadaşı bahçeye gelmeden eve döndü.

**Model kararı:** unsupported

**Model gerekçesi:** İki kişinin işi arasında etki bağı verilmemiş.

**Asistan incelemesi:** Metinde başka kişi üzerindeki etki belirtilmemiş; model bağlantı uydurmadı.

### ce-14 — Aynı Odada

**s1:** Murat pencerenin yanında resim çizdi.
**s2:** Ceren masada yapbozunu tamamladı.
**s3:** İkisi aynı odadaydı.

**Model kararı:** unsupported

**Model gerekçesi:** İki kişinin işi arasında etki bağı verilmemiş.

**Asistan incelemesi:** Metinde başka kişi üzerindeki etki belirtilmemiş; model bağlantı uydurmadı.

### ce-15 — Duyulmayan Çağrı

**s1:** Fatih, bahçenin öte ucundaki arkadaşına seslendi.
**s2:** Arkadaşı sesi duymadı ve yaptığı işe devam etti.

**Model kararı:** unsupported

**Model gerekçesi:** İki kişinin işi arasında etki bağı verilmemiş.

**Asistan incelemesi:** Metinde başka kişi üzerindeki etki belirtilmemiş; model bağlantı uydurmadı.

### ce-16 — Kitaptaki Kişiler

**s1:** Sude kitabında Arif ve Dilek adlarını gördü.
**s2:** Bu sayfada iki kişinin özellikleri sıralanıyordu; bir olay anlatılmıyordu.

**Model kararı:** unsupported

**Model gerekçesi:** İki kişinin işi arasında etki bağı verilmemiş.

**Asistan incelemesi:** Metinde başka kişi üzerindeki etki belirtilmemiş; model bağlantı uydurmadı.

### ce-17 — Mektuptan Sonra

**s1:** İlker, kuzenine bir mektup gönderdi.
**s2:** Bir hafta sonra kuzeni şehir dışına taşındı.

**Model kararı:** unsupported

**Model gerekçesi:** İki kişinin işi arasında etki bağı verilmemiş.

**Asistan incelemesi:** Model ilişki uydurmadı. Referans ön etiketi review idi; doğrudan ret de metinde nedensel bağ verilmemesine dayandırılabilir. Öğretmen bu ayrımı netleştirmeli.

### ce-18 — Gülümseme

**s1:** Gizem arkadaşına bir resim uzattı.
**s2:** O sırada pencereden bir kuş geçti.
**s3:** Arkadaşı gülümsedi.

**Model kararı:** unsupported

**Model gerekçesi:** İki kişinin davranışları arasında etki bağı verilmemiş.

**Asistan incelemesi:** Gülümsemenin nedeni belirsiz. Model uydurma neden vermedi; inceleme yerine ret seçti.

### ce-19 — İki Yardım

**s1:** Tuna, Sevgi’ye bir yağmurluk verdi.
**s2:** Sevgi’nin ablası da onu arabayla eve götürdü.
**s3:** Sevgi eve vardığında giysileri kuruydu.

**Model kararı:** candidate

**Model gerekçesi:** Sevgi’nin ablası onu arabayla eve götürerek Sevgi’nin giysilerini kurutma sürecini hızlandırdı.

**Model ilişkisi:** Sevgi’nin ablası → Arabayla eve götürme → Sevgi → Giysilerini kurutma sürecini hızlandırmak

**Model dayanakları:** s2, s3

**Asistan incelemesi:** Giysilerin ıslak olduğu ve kurutulduğu söylenmiyor. Arabayla götürmenin kurutmayı hızlandırdığı uyduruldu. Soru üretimine geçmemeli; birden fazla olası neden inceleme gerektirir.

### ce-20 — İşaret

**s1:** Nehir uzaktaki arkadaşına eliyle bir işaret yaptı.
**s2:** Arkadaşı bir süre sonra yürümeye başladı.

**Model kararı:** unsupported

**Model gerekçesi:** İki kişinin işi arasında etki bağı verilmemiş.

**Asistan incelemesi:** İşaretin etkisi açık değil. Model ilişkiyi tamamlamadı; inceleme yerine ret seçti.

## Süre ve yöntem sınırları

İlk çağrı: 14.8 saniye. Sonraki çağrılar: 3.4–7.2 saniye. Tek tek ölçülen sürelerin toplamı: 105.4 saniye. Model bu turda bellekte tutuldu; model yükleme, istem işleme ve yanıt üretim süreleri ham kayıtta ayrıca bulunur.

Önceki 15 eşleşme uzun hazır metinlerde, farklı istemler ve ikinci modelle çalıştırılmıştı. Bu turu onlarla doğrudan bir başarı yüzdesi karşılaştırması sayamayız. Bu tur kısa metinde ilişki çıkarmanın ayrı aşama olarak uygulanabilirliğini sınar.

## Sonraki geçiş

Öğretmen önce sekiz düzeltilmiş öneriyi ve dört sınır metnindeki kararları incelemeli. Onaylanmış kayıt olmadan otomatik soru üretimine geçilmez. Sonraki turda yalnız öğretmen onaylı kişi–davranış–diğer kişi–etki kayıtları ve bunların kaynak cümleleriyle kısa soru yazımı denenebilir. Aynı kayıtlar modelin soru, cevap ve puanlamasını birbirine bağlamalı.

Ham kayıt: `character-effect-extraction-results.json`. Çalıştırma: `node scripts/run-character-effect-extraction.cjs` (ham dosyayı günceller). Bu çalışma aktif soru veya metin havuzuna veri eklemedi; GitHub’a gönderilmedi.
