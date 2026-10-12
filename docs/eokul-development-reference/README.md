# Gelişim düzeyi yardımcı taslağı

Asistan: /e-okul/gelisim-duzeyleri

Sınıf ve yıllık plan seçilir. Tema seçimi çıktı kapsamını ve tarih aralığını belirler. Öğrenci için Otomatik öner veya elle dört düzeyden seçim yapılır. Hesaba kaydetme sınıf/yıl/plan/tema kapsamında saklanır. Öğrencinin JSON taslağı indirilebilir.

Önceki yıl görsellerinde tam okunabilen dört ölçüt aktarıldı. Diğer çıktılar için katalogdaki başlık ve süreç bileşenlerinden dört öğretmen taslağı üretilir. Kesilmiş seçenekler resmî metin olarak tamamlanmadı. Güncel resmî metinler doğrulanmış değildir.

Otomatik öneri yalnızca seçilen sınıfın, yılın ve tema tarih aralığının ilgili çıktı koduyla eşleşen puanlı sorularını kullanır. 40/60/80 taslak eşikleri resmî değildir. Dinleme/konuşma toplam notu bütün çıktılara yayılmaz. Yönetme ve değerlendirme süreçlerinde öğretmen gözlemi istenir. Kanıt olmayan çıktıya düzey atanmaz.

Eklenti: Masaüstündeki mevcut eklenti 3.0.3 olarak güncellendi; manifest content_scripts listesine development-reference.js eklendi. Bu kaynak kopyası tek başına kurulabilir bir eklenti değildir.

Edge uzantılarında Yeniden yükle yapılır, e-Okul sayfası yenilenir. Gelişim Düzeyleri Girişi ekranındaki mevcut sağ panelde JSON yüklenir. Sınıf, öğrenci, tema ve yıl kontrol edilerek eşleşme doğrulanır. Taslak aynı ekranın yanında görünür. Radyo alanlarına yazma, otomatik tıklama, form gönderme, Kaydet veya ağ isteği yoktur. Dosya yalnızca panel belleğinde tutulur; yenilemede yeniden yüklenir.

Güncel e-Okul öğrenci listesi aktif olmadığı için otomatik öğrenci algılama ve canlı ölçüt eşleştirmesi doğrulanamadı. Şimdilik bir öğrencinin dosyası elle açılır; başka öğrenciye geçildiğinde o öğrencinin taslağı açılmalıdır.
## Dosya içe aktarma (3.0.3)
JSON dışında XLSX/XLS, ODS, CSV/TSV, tablolu DOCX, metin içeren PDF, HTML ve TXT desteklenir. HTML biçimli DOC okunabilir; eski ikili DOC, DOCX olarak kaydedilmelidir. Sütun başlık satırı seçilir, numara/çıktı/düzey/açıklama/seçenekler eşleştirilir. Sınıf, yıl ve tema ortak bilgi olarak da girilebilir. Düzey yalnızca 1–4 olabilir. Eksik resmî seçenekler varsayılmaz: dört açıklama yoksa dört öğretmen taslağı oluşturulur. Kısmen dolu dört seçenek alanı reddedilir. Birden fazla öğrenci/tema dosyadan seçilebilir. PNG/JPG ve taranmış PDF için OCR henüz desteklenmez. Dosyalar dış sunucuya gönderilmez.