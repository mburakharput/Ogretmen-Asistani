# Metin havuzundan soru üretimi

Okuma üretimi eski sabit kurgu kayıtları yerine 2026-10-13 içerik incelemesindeki 245 aday kaydı kullanır. Bunlar geçerlik/güvenirliği kanıtlanmış soru veya bağımsız 245 soru mekanizması değildir. Koşullu adaylar otomatik üretime kapalıdır. Ek kaynak, görsel, kişinin kendi deneyimi veya henüz gösterilmemiş başlangıç gibi materyal gerektiren adaylar yalnız tam metinle üretilmez. 5.2 uygulamaya ayrılmıştır.

## Akış

1. Kayıtlı metin ve alt bileşen/kurgu seçimi doğrulanır. Eski aday etiketleri üretim seçeneklerini daraltan tek kaynak değildir.
2. Yerel model, seçilen kurgunun gerekli ilişkisini ve metindeki dayanaklarını inceler. Uygun değilse gerekçeyle durur. Dayanakların kaynak metinde gerçekten bulunması ayrıca kodla kontrol edilir.
3. Uygun metinden soru, örnek cevap/alternatifler, ölçütler ve alıntı üretilir. Örnek kurgudaki kişi/olay/sayı metne taşınmaz. Kısa cevap veya gerektiğinde kısa alt sorular kullanılabilir.
4. Ayrı model çağrısında hedef davranış, metin dayanağı, soru–cevap tutarlılığı, ölçüt uyumu ve sade dil kontrol edilir. Eksik/olumsuz kontrol veya metinde olmayan dayanak taslağın dönmesini engeller.
5. Kullanıcı soru, cevap ve ölçütleri görür; düzenleyebilir. Düzenleme otomatik kontrol kaydını geçersiz kılar. Kontrol edilerek kaydedilen soru onaysız taslaktır; son onay soru havuzunda öğretmene aittir.

Aynı metin/soru tekrarları yeni kapsam sayılmaz. Alt bileşen bazında taslak, onaylı soru ve onaylı soru bulunan kurgu sayıları ayrı gösterilir. Bu sayılar tek başına yeterlilik veya çeşitlilik kanıtı değildir.

Metin türü kurgu düzeyinde ön filtredir: hikâye unsurları yalnız öyküleyici, şiir biçimi yalnız şiir, bilgilendirici yapı ve düşünceyi geliştirme adayları bilgilendirici metinde gösterilir. Bölüm ve özet adaylarının öyküleyici/bilgilendirici varyantları ayrılır. Aynı kontrol üretim katmanında da uygulanır; türün uygun olması gerçek içerik bağının bulunduğunu kanıtlamaz, uygunluk aşaması ayrıca gerekir.

Cevap biçimi yalnız kısa açık uçlu değildir. Kurguya göre maddeler, tablo, gerekçeli/kanıtlı cevap, bakış açısıyla yeniden anlatım veya özet paragrafı açılır. Her biçim her kurguya atanmaz. Yeni üretim yönergelerinde sabit cümle/kelime sayıları, zorunlu kanıt sütunları ve hedef dışı gerekçe koşulları kullanılmaz; seçilen biçim üretim ve kontrol bağlamına aktarılır.

## Kayıtlar ve geçiş

`reviewed-reading-blueprints.json` güncel adayların düzeltilmiş yönergelerini ve ortak kurallarını taşır. `reviewed-reading-catalog.ts` bunları resmî bileşenlere bağlar. `reading-generation-pipeline.ts` üç aşamalı üretimi uygular. Eski kurgular aktif okuma seçeneklerinden ve eski sabit üretim uç noktasından çıkarılmıştır; tarihsel kayıtları okuyabilmek için uyumluluk çözümlemesi korunur. Eski sorular yeni kapsamın dayanağı sayılmaz; kayıtlı kullanıcı soruları silinmez veya yeni etiketlere otomatik dönüştürülmez.

İçe aktarma betiği, ilk incelemenin düzeltilmiş kayıtlarını Markdown çalışma klasöründen alır. Varsayılan yerel yol `../../kurgu-calismasi`; başka yerdeki çalışma dosyaları için `node scripts/import-reviewed-reading-blueprints.mjs <klasör>` kullanılır. 245 benzersiz kayıt ve her resmî bileşen için beş aday kontrolü yapılır. Betik başlık/adet bütünlüğünü denetler, pedagojik çeşitliliği kanıtlamaz.

## Doğrulama ve sınırlar

İlk geliştirme kontrolünde sekiz model taklitli davranış testi, TypeScript kontrolü ve değişen dosyaların lint kontrolü çalıştırıldı. Gerçek modelle üretim denenmedi: servis çalışmıyordu, başlatma girişimi oturum izin politikası tarafından reddedildi. Kullanıcı gerçek denemeyi kendisi yapacağını bildirdi; bundan sonra ek test çalıştırılmadı.

İçerik incelemesi aynı yerel modele ayrı çağrıdır, farklı bağımsız uzman değildir. Metinde alıntının bulunması kodla doğrulanır; ilişkinin anlamsal doğruluğu ve ölçme niteliği model/öğretmen kontrolüne bağlıdır. Son öğretmen onayı kaldırılmadı. Kaynak eşleştirme, gerçek metin uygunluğu, koşullu adaylar ve kurgu çeşitliliği boşlukları sürer.

Bu aşama tek kayıtlı metin üzerindeki üretim altyapısıdır; havuzun tamamını otomatik tarayıp her alt bileşen için yeterli çeşitlilikte soru doldurma ve ek materyalli/süreç görevleri ayrı geliştirme gerektirir. Yerel model ile ilk kullanıcı denemesi için “Karınca ile Güvercin”, T.O.5.13/b, “Yer–olay ilişkisi” seçilebilir. Örnek beklenen bağlantı akıntıya kapılma–boğulma tehlikesidir. Üretimin bunu bulması ve öğretmen onayı olmadan sınava girmemesi kontrol edilir.

## Hızlı üretim güncellemesi

Varsayılan akış tek model çağrısında metne uygunluk, soru, cevap, ölçüt ve dayanak üretir. JSON şeması ile supported dahil gerekli alanlar zorunludur. Alt bileşen, kurgu ve cevap türü sunucu tarafından bağlanır. Temel kayıt/biçim ve alıntının metinde bulunması kodla kontrol edilir. Sonuç `structural-checks-passed` olarak kaydedilir; anlamsal inceleme yapılmış sayılmaz.

“Ek model incelemesi yap” seçilirse ikinci çağrıda beş içerik kontrolü uygulanır. Başarılıysa `automated-checks-passed` kaydı oluşur. Her iki durumda da öğretmen son onayı gerekir. Düzenleme otomatik kontrol kaydını geçersiz kılar.

İstemden tespit/geçmiş ve ilgisiz bileşen paragrafları çıkarılır; kurgu koşulları, kanıt ve kapsam sınırları korunur. Kısa metinlerde 4096 bağlam, uzunluk gerektiğinde 8192/16384 kullanılır. Kısa üretimde çıktı üst sınırı 900, yeniden anlatım/özette 1250, ek incelemede 700 tokendir. Bunlar soru uzunluğu/puanlama şartı değildir. Model 30 dakika bellekte tutulur; bu yeniden yükleme maliyetini azaltabilir, hız garantisi değildir.

Eski üç çağrılı akış ve ilk test sonuçları yukarıda tarihsel kayıt olarak kalır. Test dosyası yeni sözleşmeye uyarlandı, kullanıcı isteği doğrultusunda yeniden çalıştırılmadı; gerçek model hız/kalite denemesi yapılmadı.

## Eksik cevap/ölçüt ve dayanak hatası

Üretim yönergesi, ilişki sorusunda yalnız sonuç etiketi yerine metne bağlı bağlantıyı açıklayan kısa cevap ister. Ölçütlerde üretim alan adları ve talimatları öğrenci başarısı gibi kabul edilmez. Bilinen genel talimat tekrarları ve 5.13/b için çıplak sonuç etiketleri kodla reddedilir; bu dar kontrol tüm anlamsal hataları yakaladığı iddiası taşımaz.

Alıntının kaynakta bulunmaması, talimatı tekrar eden ölçüt veya bilinen eksik ilişki cevabında en fazla bir düzeltme çağrısı yapılır. Tekrar hatalı çıktı kabul edilmez; sınırsız yeniden deneme yoktur. Normal geçerli çıktı tek çağrıda kalır. Dayanak bulunmaması, tek başına alt bileşenin metne uygun olmadığını göstermez. Model denemesi/test çalıştırılmadı.

## Kaydetme ekranının beklemesi

Sabit üretim beceri/kurguları sayfa ömrü boyunca önbelleğe alınır; her uygunluk/cevap türü kontrolünde tüm katalog yeniden kurulmaz. Metne ait seçenekler ve kapsam tablosu ilgili React verisi değiştiğinde hesaplanır. Yerel kayıt doğrulaması, kapasite sınırı ve hesaba ait kalıcı koruma kopyası korunur. Başarılı yerel yazımdan sonra ekran durumu güncellenir; ortak kopya ve bulut isteğinin başlatılması sonraki göreve bırakılır. Bulut sonuç/revizyon/çakışma kontrolleri sürer; son bulut kaydı gelmeden aktarım tamamlanmış sayılmaz. Kullanıcı denemesi/performans testi çalıştırılmadı.
