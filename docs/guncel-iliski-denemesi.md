# Güncel talimatla kısa ilişki denemesi

8 daha önce denenmiş ve 4 yeni kısa metin kullanıldı. Beklenen kararlar ve ilişkiler modele gönderilmedi. Bu bir soru üretim denemesi veya öğretmen onayı değildir. Tekrar edilen sekiz metin yeni örneklerde başarı ölçümü sayılamaz.

12 çağrı tamamlandı; 10 aday ve 2 ret çıktı. İnceleme kararı yine hiç verilmedi. En az dört adayda önemli anlam hatası var (ce-04, ce-08, ce-19, new-04). Yeni dört metnin ikisinde bağlantı doğru yönde, birinde ret uygun, belirsiz son metinde neden uyduruldu. Bu küçük deney genel başarı oranı değildir.

Sonuç: Talimat değişikliği otomatik geçiş için yeterli olmadı. Sonraki soru yazımı denemesi öğretmenin doğruladığı veya düzelttiği ilişkilerle yapılmalı. Bağımsız çalışan modelin aday kararı doğrudan kabul edilmemeli.

## Sonuçlar

### ce-01 — Merdivendeki Kutu (tekrar)

Dilan ağır kutuyu merdivenden tek başına çıkaramıyordu. Tolga kutunun diğer ucundan tuttu ve birlikte yukarı taşıdılar.

Ön karar: candidate. Model kararı: candidate.

Gerekçe: Tolga kutunun diğer ucundan tutması Dilan’ın merdivenden çıkaramamasını çözerek kutuyu yukarı taşımayı sağladı.
İlişki: Tolga → Kutunun diğer ucundan tutma → Dilan → Merdivenden çıkarmayı çözerek kutuyu yukarı taşımayı sağlama
Dayanak: s2

Asistan incelemesi (öğretmen onayı değildir): Kutu taşıma etkisi bu kez doğru yönde; anlatım bozuk, başlangıç engelinin dayanağı da incelenmeli.

### ce-02 — Sökülen Düğme (tekrar)

Yağız’ın önlüğünün düğmesi kopmuştu; önünü kapatamıyordu. Ninesi düğmeyi dikti. Yağız önlüğünü ilikleyip dışarı çıktı.

Ön karar: candidate. Model kararı: candidate.

Gerekçe: Düğmeyi dikmek, Yağız’ın önlüğünü ilikleyip dışarı çıkmasını sağladı.
İlişki: Ninesi → Düğmeyi dikme → Yağız → Önlüğünü ilikleyip dışarı çıkabilme
Dayanak: s2, s3

Asistan incelemesi (öğretmen onayı değildir): Ad düzeldi ve ilikleme etkisi var; dışarı çıkma hâlâ etkiye ekleniyor.

### ce-03 — Yol Tarifi (tekrar)

Melis köyde kütüphanenin yolunu bulamamıştı. Fırıncı ona hangi sokaktan dönmesi gerektiğini gösterdi. Melis tarif edilen yolu izleyip kütüphaneye ulaştı.

Ön karar: candidate. Model kararı: candidate.

Gerekçe: Fırıncının yol göstermesi Melis'in kütüphaneye ulaşmasını sağladı.
İlişki: Fırıncı → Yol göstermesi → Melis → Kütüphaneye ulaşabilmesi
Dayanak: s2, s3

Asistan incelemesi (öğretmen onayı değildir): Yol tarifi ve kütüphaneye ulaşma bağlantısı uygun görünüyor.

### ce-04 — Islanan Resim (tekrar)

Onur masadaki su bardağını devirdi. Su, Buse’nin resminin üzerine döküldü. Buse’nin kâğıdı ıslandı ve çizgisinin bir bölümü dağıldı.

Ön karar: candidate. Model kararı: candidate.

Gerekçe: Su dökülmesi Buse’nin resmini bozdu.
İlişki: Su → Dökülmesi → Buse → Resmini bozması
Dayanak: s2, s3

Asistan incelemesi (öğretmen onayı değildir): Yanlış yapan: Onur yerine su seçilmiş. Soruya geçmemeli.

### ce-07 — Duyulan Uyarı (tekrar)

Baran bahçedeki açık çukura doğru yürüyordu. İdil çukuru görüp Baran’a durması için seslendi. Uyarıyı duyan Baran durdu ve çukurun yanından dolaştı.

Ön karar: candidate. Model kararı: candidate.

Gerekçe: İdil'in Baran'a durması için seslendirmesi Baran'ın çukurun yanından dolaşmasını sağladı.
İlişki: İdil → Seslendirmesi → Baran → Çukurun yanından dolaşmasını sağlama
Dayanak: s2, s3

Asistan incelemesi (öğretmen onayı değildir): Bağlantı uygun; seslendirme yerine seslenme dil düzeltmesi gerekli.

### ce-08 — Bozulan Köprü (tekrar)

Ela ve Deniz oyuncak arabaları için bir köprü kurmuştu. Ela köprünün bir ayağını çekince köprü yıkıldı. Deniz arabasını köprünün üzerinden geçiremedi.

Ön karar: candidate. Model kararı: candidate.

Gerekçe: Ela köprünün bir ayağını çekmesi Deniz'in arabasını köprünün üzerinden geçiremeden önce köprüyü yıkamayı sağladı.
İlişki: Ela → Köprünün bir ayağını çekmesi → Deniz → Arabasını köprünün üzerinden geçiremeden önce köprüyü yıkamayı sağlama
Dayanak: s2, s3

Asistan incelemesi (öğretmen onayı değildir): Etki bozulmuş: Deniz’in geçememesi yerine köprüyü yıkamayı sağlama yazılmış. Soruya geçmemeli.

### ce-18 — Gülümseme (tekrar)

Gizem arkadaşına bir resim uzattı. O sırada pencereden bir kuş geçti. Arkadaşı gülümsedi.

Ön karar: review. Model kararı: unsupported.

Gerekçe: Gizem'in resim uzatması ve arkadaşı gülümsemesi arasında etki bağı verilmemiş.
İlişki: — → — → — → —
Dayanak: —

Asistan incelemesi (öğretmen onayı değildir): Temkinli ret; gülümsemenin nedeni gerçekten belirsiz. Kesin etki uydurulmadı.

### ce-19 — İki Yardım (tekrar)

Tuna, Sevgi’ye bir yağmurluk verdi. Sevgi’nin ablası da onu arabayla eve götürdü. Sevgi eve vardığında giysileri kuruydu.

Ön karar: review. Model kararı: candidate.

Gerekçe: Yağmurlu günlerde yağmurluk kurutulmaz, bu yüzden Sevgi’nin giysileri kuruydu.
İlişki: Sevgi’nin ablası → Arabayla eve götürme → Sevgi → Giysileri kuruması
Dayanak: s2, s3

Asistan incelemesi (öğretmen onayı değildir): Yanlış aday: giysilerin kuruması uydurulmuş. Birden fazla olası neden ayrıştırılmadı. Soruya geçmemeli.

### new-01 — Kapanan Pencere (yeni)

Rana masasında çizim yapıyordu; açık pencereden gelen rüzgâr kâğıdını sürekli kaldırıyordu. Dedesi pencereyi kapattı. Kâğıt artık yerinden oynamadığı için Rana çizimini sürdürebildi.

Ön karar: candidate. Model kararı: candidate.

Gerekçe: Dedesi pencereyi kapattığında Rana'nın kâğıdını kaldırma hareketini durdurarak çizimini sürdürebilmesini sağladı.
İlişki: Dedesi → Pencereyi kapamak → Rana → Çizimini sürdürebilmesi
Dayanak: s2, s3

Asistan incelemesi (öğretmen onayı değildir): Yeni metinde ilişki doğru yönde; gerekçe Rana’nın kâğıdı kaldırdığı izlenimini veriyor, dil düzeltmesi gerekli.

### new-02 — Silinen Dosya (yeni)

Eren bilgisayarda Ada’nın hazırladığı dosyayı yanlışlıkla sildi. Ada dosyayı bulamadığı için sunumunu yapamadı.

Ön karar: candidate. Model kararı: candidate.

Gerekçe: Eren'in dosyayı sildiği için Ada sunumunu yapamadı.
İlişki: Eren → Dosyayı yanlışlıkla sildi → Ada → Sunumunu yapamadı
Dayanak: s1, s2

Asistan incelemesi (öğretmen onayı değildir): Yeni metinde davranış, etkilenen kişi ve sonuç uygun görünüyor.

### new-03 — İki Masa (yeni)

Sinem bir masada kartları sıraladı. Umut başka bir masada defterine tarih yazdı.

Ön karar: unsupported. Model kararı: unsupported.

Gerekçe: İki kişinin işi arasında etki bağı verilmemiş.
İlişki: — → — → — → —
Dayanak: —

Asistan incelemesi (öğretmen onayı değildir): Bağlantısız işler için ret uygun.

### new-04 — Sessiz Bekleyiş (yeni)

Oya arkadaşına bir not uzattı. Dışarıda yüksek bir ses duyuldu. Arkadaşı başını kaldırdı; anlatıcı bunun nedenini söylemedi.

Ön karar: review. Model kararı: candidate.

Gerekçe: Notun uzatılması arkadaşı başını kaldırmaya neden oldu.
İlişki: Oya → Not uzatması → Arkadaşı → Başını kaldırmaya başlaması
Dayanak: s1, s3

Asistan incelemesi (öğretmen onayı değildir): Yanlış aday: baş kaldırmanın nedeni açıkça belirsizken notun neden olduğu uydurulmuş. Soruya geçmemeli.

## Yöntem sınırı

JSON ve kaynak kimliği kontrollerinin geçmesi anlam doğruluğunu kanıtlamaz. Ham yanıtlar ayrı JSON dosyasında korunur. Sonuçlar aktif havuza eklenmedi; öğretmen onayı verilmedi.
