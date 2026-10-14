# 2.9.6 — kitaplık ve menü düzeltmesi

- Boş sınıf kitaplığında e-Okul sütun başlıklarını üretmiyor. Yetkili kitaplık ekranındaki görünür “Kayıt Bulunamadı.” mesajı ve geçerli sınıf seçimi kontrol edilerek bu durum boş liste olarak tanınır. Yüklenmemiş, belirsiz veya çelişkili ekranlarda kayıt başlamaz.
- Bir kitabı dene / Kalanları yükle aşamaları kaldırıldı. Seçilen kitapları ekle düğmesi, seçili hazır grubu veya yüklenen CSV/JSON dosyasını sırayla işler. Aynı adla mevcut kitaplar atlanır; her yeni kayıt listede doğrulanır. Belirsiz kayıt yeniden gönderilmez.
- Durdur düğmesi yeni kayıt gönderimini keser. Gönderilmiş kayıt geri alınmaz; sonucu doğrulanmaya devam eder.
- Dosyadan kitap listesi alanı görünür hale getirildi. CSV: Kitap Adı ve Sayfa Sayısı zorunlu; Kitap Türü/Sınıf isteğe bağlı. JSON kitap dizisi veya books/kitaplar dizisi kabul edilir. Hatalı ve tekrar eden kayıtlar reddedilir.
- E-Okul açıldığında menü grupları kapalıdır. İşlem içeriği ancak kullanıcı menüden seçtiğinde açılır.

Yerel testler: boş liste, yüklenmemiş/yanlış ekran reddi, geçerli sınıf, dolu liste doğrulaması, çoklu tablo belirsizliği, CSV ve yinelenen kitap kontrolü; kurum geçişi testleri ve JavaScript sözdizimi geçti.

Canlı düzeltme testi ve mağazaya yeni sürüm gönderimi henüz tamamlanmadı. Kaynaklar Masaüstü’ndeki mevcut paketlenmemiş eklentiye uygulandı; eski dosyalar saklandı.
