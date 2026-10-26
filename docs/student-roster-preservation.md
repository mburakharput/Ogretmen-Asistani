# Öğrenci kayıtlarının korunması

Güncelleme, kullanıcı eşleşmeleri onaylamadan yazmaz. e-Okul listesinde görünmeyen öğrenci fiziksel olarak silinmez; öğretmen seçerse hesap/yıl/sınıf kapsamında arşivlenir. Öğrenci kartı ve mevcut kitap, BEP ve değerlendirme kayıtları aynı kimlikte kalır. Numara değişen öğrenci önizlemede eski kaydıyla eşleştirilebilir. Aynı kimlikle listesine dönen öğrenci yeniden etkinleşir.

Güncelleme tek PostgreSQL fonksiyonunda yürür. Öğrenci listesi veya arşiv revizyonu değişmişse işlem reddedilir; son kayıt aşaması dahil herhangi bir hata bütün yazmaları geri alır. Fonksiyon kurulmamışsa eski ekleme/silme yoluna dönülmez.

Sınav geçmişi silinmez. e-Okul'a aktarılacak geçmiş puanın kimliği, numarası ve adı güncel öğrenciyle uyuşmak zorundadır. Önceden içe alınan veya elle düzenlenen aktarım listeleri de güncel numara ve adlarla kontrol edilir. 2.12.6'dan eski veya sürümü doğrulanamayan eklentiyle doğrudan öğrenci alma başlatılmaz.

## Yayına almadan önce

Kullanıcının isteğiyle bu değişikliklerde test çalıştırılmadı. Canlı veritabanında hiçbir komut yürütülmedi.

`202610120001_safe_student_roster.sql` yalnızca mevcut `students`, `account_preferences` ve `save_account_preference` kurulumuyla birlikte uygulanmalıdır. Önce öğrencilerin kullanıcı/sınıf yetkisini sağlayan RLS politikaları ve kitap yabancı anahtarları doğrulanmalıdır. Yeni fonksiyon `security invoker` kullanır; mevcut RLS politikalarını aşmaz. Öğrenci veya kitap tablosunu silmez/değiştirmez ve yeni öğrenci durum sütunu eklemez.

Sonraki kabul turu: eşleşen öğrencinin kitap/BEP/değerlendirmesi; eksik öğrenciyi arşivleme; numara düzeltmesi; arşivden dönüş; son yazma hatasında tam geri alma; başka hesaba erişimin reddi; numarası yeniden kullanılan öğrencide eski not aktarımının engellenmesi.

Bu değişiklik uygulama deposundadır. Ayrı eklenti deposu değiştirilmedi; ad ve kimlik kontrolü uygulamanın gönderme adımında yapılır. Eklentinin bağımsız dosya içe aktarma araçları bu kontrolün kapsamı dışındadır.
