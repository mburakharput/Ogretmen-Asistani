# Açık tanımdan kavram: ilk kontrollü üretim

Hedef: T.O.5.6/b, `reviewed-reading:T.O.5.6:b:1`. Tanımı verilen kavramı kaynak metinden bulma; dış bilgi, olay sonucu ve anlam tahmini kabul edilmez.

## Altı referans metin

Tam metinler ve beklenen kararlar `app/sinavlar/explicit-definition-fixtures.json` dosyasındadır. Bunlar özgün kontrol metinleridir; gerçek üretim modelinin başarılı çalıştığının kanıtı olarak sunulmaz.

| Metin | Beklenen sonuç | Kontrol |
| --- | --- | --- |
| Kuraklık | Soru üret; cevap “kuraklık” | Uzun süre yeterli yağış olmaması açıkça bu kavrama bağlanıyor. |
| Geri dönüşüm | Soru üret; cevap “Geri dönüşüm” | Terimin anlamı açıkça veriliyor. |
| Biyoçeşitlilik | Soru üret; cevap “Biyoçeşitlilik” | Kavram açıkça tanımlanıyor. |
| Tanım yok | Reddet | Yağmur ve kuru toprak anlatılması dış bilgiden kuraklık cevabı çıkarmaya izin vermez. |
| Yalnız kavram adı | Reddet | Geri dönüşüm hakkında afiş yapılması kavramın tanımı değildir. |
| Belirsiz tanım | Reddet | Aynı kavrama farklı tanımlar verilmiş; biri rastgele seçilemez. |

Örnek beklenen soru: “Metinde ‘Bir bölgede uzun süre yeterli yağış olmamasına’ ifadesiyle tanımlanan kavramı yazınız.” Soru dilindeki tanım parçası kaynak cümlesinden alınır. Cevap: kuraklık. Tek ölçüt: ilgili tanımın karşılığı olarak kuraklık kavramını doğru yazma. Kaynak cümlesi göstermeyi ayrıca istemedikçe buna puan verilmez.

## İlk sürümün sınırı

Bu pilot, tırnak içindeki kavramla birlikte “denir”, “terimi, … anlamına gelir” ve “… olarak tanımlanır” biçimindeki açık bağlantıları kabul eder. Son iki yapının tırnaksız biçimleri de desteklenir. Farklı dil yapılarındaki doğru tanımlar da ihtiyatlı biçimde reddedilebilir. Bu ret, metnin pedagojik olarak kesinlikle uygunsuz olduğu anlamına gelmez; mevcut kontrollü çözümleyicinin tanımı doğrulayamadığı anlamına gelir.

Bu kurguda yerel model çağrılmaz. Soru, cevap ve ölçüt aynı doğrulanmış çiftten oluşturulur. Diğer kurguların üretimi ayrı kalır. Öğretmen son incelemesi sürer.

Varyasyonlar: tek tanımda temel soru, kaynak cümlesini gösterme ve tanımdan kavram; çoklu soru ve bulmacada en az iki tanım gerekir. Çengel bulmacada kesişme zorunludur. Varyasyon koşulu sağlanmıyorsa soru üretilmez.

Tekrarlanabilir kontrol: `node scripts/check-explicit-definition-pilot.cjs`. Bu kontrol üretim hattını çağırır, pilotta model kullanılmadığını da doğrular. Arayüz/hesap kaydı testi ve diğer kurguların gerçek model üretimi ayrı işlerdir.
