# Doğrudan soru hazırlama

Davranış–etki kurgusunda önceki ilişki düzenleme ve kişi adı eklerini doldurma ekranı kaldırıldı. Kullanıcı metin, alt bileşen, kurgu ve soru biçimini seçip “Soruyu hazırla” düğmesine basar. Sonuç soru, cevap ve puanlamayla görünür. Birden fazla sonuç varsa hazır sorular arasından seçim veya rastgele taslağa alma yapılabilir. Son kontrol ve havuza taslak kaydı mevcut ekran üzerinden devam eder.

Karınca ile Güvercin'in iki karşılıklı bağlantısı, Ayakkabıcı ile Küçük Yardımcılar ve Akrep ile Kurbağa'nın denenen bağlantıları incelenmiş kaynak sürümlerine bağlı kurallarla hazırlanır. Bu metinlerde modelin yeni yanlış önerileri kayıtlı bağlantıların yerini almaz. Kaynak metin değişmişse bu kayıtlı kurallar kullanılmaz.

Diğer metinlerde ilişki çıkarma, kaynak/kurgu kontrolü ve ad biçimlerini hazırlama arka planda çalışır. Model incelemesi doğruluk garantisi veya öğretmen onayı değildir. Sonuçlar onaysız taslaklardır. Kontrolden geçmeyen veya belirsiz bağlantılar hazır soru olarak gösterilmez; gerekçe döner.

Bu değişiklik yalnız T.O.5.13/b üçüncü kurguya bağlıdır. Diğer kurguların mevcut üretim akışı sürer. Bütün kurguların ve havuzun kesin uygunluk incelemesi tamamlanmış değildir.

TypeScript, ESLint ve doğrudan üretim testleri geçti. Testler kaynak değişiminde hazır kaydın devre dışı kalmasını, iki karşılıklı bağlantıyı, üç soru biçimini ve eksik/yanlış ad alanlarının kabul edilmemesini kapsar. Diğer metinlerin yeni model kontrol akışı ve oturumlu ekran testi henüz yapılmadı. GitHub'a gönderilmedi.
