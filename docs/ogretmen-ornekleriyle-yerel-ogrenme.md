# Öğretmen örnekleriyle yerel öğrenme verisi

Yerel kayıt: `local-learning/teacher-examples.json`. Bu klasör Git dışında tutulur. Metin, kapsam, çıktı, alt bileşen, kurgu, soru, cevap, puanlama, kaynak dayanağı ve öğretmen düzeltmesi birlikte saklanır.

İlk kayıt kullanıcının kafein metnidir. Soru, cevap ve puanlama kullanıcı öğretmen tarafından onaylandı; örnek eğitim verisine aktarılır. Genetik farklılıkları belirten eş değer cevaplar kabul edilir; CYP1A2 adı zorunlu değildir. “Açık bilgi bulma” öğretmen tasarımı olarak kaydedildi; ilgisiz bir katalog kurgusuna zorla bağlanmadı.

`node scripts/export-teacher-learning.cjs` tam onaylı kayıtları yerel `train.jsonl` ve `evaluation.jsonl` dosyalarına çıkarır. Aynı metin veya aynı kaynak grubunun iki bölüme birden girmesini engeller. Model üretimlerine otomatik öğretmen onayı vermez. Onaylanmış sorunun kaynak dayanağını kontrol eder.

Bu aşama veri hazırlığıdır. Yerel modelin ağırlıkları değiştirilmedi, ince ayar eğitimi yapılmadı, üretim isteğine örnekler henüz eklenmedi. Tam onaylı örnekler arttığında önce örnek göstererek üretim denemesi yapılacak; bağımsız kaynak grubunda değerlendirme olmadan başarı ilan edilmeyecek.

Bir sonraki kayıt için öğretmen metni, hedef kurguyu ve düzeltilmiş soru/cevap/puanlamayı belirler. Asistan bu dosyaya ekler; öğretmen kontrolü açıkça kaydedilir. Örnek düzeltmeleri, gerçekten hatalı içerik ile yalnız üslup tercihini ayrı açıklar.
