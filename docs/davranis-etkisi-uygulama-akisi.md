# Davranış–etki kurgusunun ilk uygulaması

Üçüncü soru dili seçeneği: “Davranış ve etkisi · iki alt soru”. Seçilen tek bağlantı için a) kişinin ne yaptığı, b) bu davranışın diğer kişiyi nasıl etkilediği sorulur. Cevap anahtarı a/b olarak ayrılır; her alt soru 5, toplam 10 puandır. Karşı yöndeki bağlantı seçilirse yapan ve etkilenen kişiler o kayda göre değişir. Bu biçim, soru biçimini rastgele seçme seçeneğine de dahildir. Birden fazla farklı bağlantıyı tek soruda birleştirmek bu seçenekten ayrıdır; henüz eklenmemiştir.

“Kontrol edilenlerden rastgele soru hazırla” düğmesi, kaynak dayanağı ve ad biçimleri tamamlanmış, kullanıcı kontrolü işaretlenmiş uygun bağlantılardan seçim yapar. Varsayılan olarak seçili soru biçimi kullanılır; “Soru biçimini de rastgele seç” ile iki biçim arasında da seçim yapılabilir. Aynı oturumda rastgele hazırlanmış aynı bağlantı–biçim tekrar seçilmez. Aday kalmadığında gerekçe gösterilir. Tekrar takibi bu panel oturumu içindir; kalıcı havuzdaki aynı soru ayrıca mevcut taslak ekleme kontrolüyle engellenir.

T.O.5.13/b üçüncü kurgu seçildiğinde metinden soru hazırlama ekranında ilişki inceleme adımı açılır. Diğer kurgular aynı akışını kullanır.

1. Yerel modelden ilişki önerisi alın veya ilişkiyi kendiniz yazın.
   Model tek kayıt yerine en fazla 12 ayrı ilişki önerir. “Soru hazırlanacak bağlantı” listesinden istediğinizi seçin. Aynı kişinin farklı davranışları, karşılıklı etkiler ve ayrı sonuçlar ayrı adaylardır. Eksik olanı “Başka bağlantı ekle” ile yazabilirsiniz. Modelin bütün ilişkileri bulduğu varsayılmaz.
2. Yapan kişi, davranış, etkilenen kişi, etki ve gerekçeyi inceleyin. Kaynak cümlelerini seçin.
3. Uygunluğu aday, inceleme gerekli veya uygun değil olarak belirtin. Son iki durumda soru hazırlanmaz.
4. Davranış ve etkisi ya da yalnız etkisi biçimini seçin. Kişi adlarını gerekli Türkçe ekleriyle yazın.
5. İlişkiyi ve adları kontrol ettiğinizi işaretleyip soruyu oluşturun.
6. Aşağıdaki soru, cevap ve puanlama taslağını ayrıca kontrol edin. Mevcut düğmeyle havuza onaysız taslak olarak kaydedin.

Davranış ve etkisi biçiminde iki ölçüt 5'er puandır. Yalnız etkisi biçiminde etki ölçütü 10 puandır; davranışı ayrıca yazma şartı yoktur. Sorunun dili kodla hazırlanır; model soru yazmaz. İlişki ya da ad alanlarını düzenlemek önceki kontrol işaretini sıfırlar. Metin değişimi inceleme panelini sıfırlar. Havuzdaki soru kendi kaynak metni ve ilişki kopyasını korur.

Bu ilk sürümde ilişki kaydı soru taslağıyla saklanır. Bütün havuzu tarayan, her metin–kurgu eşleşmesini menüde gösteren uygunluk kataloğu henüz eklenmedi. Modelin önerisi doğruluk kanıtı değildir; kullanıcı kaynak bağlantısını kontrol eder. Ana üretim uç noktası bu kurguyu eski modelden soru yazdırma yoluna göndermeyi reddeder.

Her adayın alanları, kişi adlarının ekli biçimleri, kaynak cümleleri ve kontrol işareti ayrı tutulur. Aday seçimini değiştirmek diğerini silmez. Seçilen adaydan hazırlanmış soru, diğer adayların davranış veya sonucunu kullanmaz. Yeni öneri isteği önceki düzenlemelerin üzerine yazmaz. Çoklu bağlantı değişikliği kod testleriyle doğrulandı; güncellenmiş çoklu istemin gerçek model denemesi ve ekran testi henüz yapılmadı.

Kontroller: TypeScript, yeni bileşen ve API için ESLint, `check-character-effect-questions.cjs` ve `check-corrected-character-effect-records.cjs` başarılı. Ekrandaki kullanım ve oturumla API bağlantısı kullanıcı testini bekliyor. GitHub'a gönderilmedi.
