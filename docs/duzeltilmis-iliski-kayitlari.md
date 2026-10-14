# Düzeltilmiş ilişki kayıtları

20 kısa deneme metni için ayrı bir düzenlenmiş kayıt dosyası oluşturuldu: `app/sinavlar/character-effect-corrected-records.json`. Ham model yanıtları değiştirilmedi.

- Sekiz adayda kişi, davranış, etki ve gerekli kaynak cümleleri düzeltildi. Kutunun taşınması kişinin merdivene çıkmasından; önlüğün iliklenmesi dışarı çıkma olayından ayrıldı. Suyu döken Onur davranışı yapan kişi olarak kaydedildi.
- Sekiz bağlantısız metin ret durumunda kaldı.
- Dört belirsiz metin incelemeye alındı. İki Yardım metnindeki uydurma kurutma etkisi kaldırıldı; kesin bir neden atanmadı.

Çıkarma talimatına yapan kişi ile ara mekanizmayı ayırma, adları koruma, doğrudan etkiyi seçme ve belirsiz durumda inceleme kararı verme kuralları eklendi. İnceleme kararı için üçüncü kısa öğretim örneği eklendi. Bu değişiklik modelin ağırlıklarını eğitmez. Güncellenmiş talimatla yeni gerçek model denemesi henüz yapılmadı.

İlişki denemesi için hazırlanan geçiş kontrolü, öğretmen onayı ve onaylanan kaydın kopyasını ister. Kaynak metin veya ilişki kaydı değişirse geçiş kapanır. Bu kontrol anlam doğruluğunu kanıtlamaz; öğretmen kararını aynı kaynak ve kayda bağlar. Yirmi kaydın tamamı henüz öğretmen incelemesi bekler.

Bu çalışma deney aşamasındadır; ana uygulamanın soru üretim akışına henüz bağlanmamıştır. Aktif soru havuzuna soru eklenmedi.

Doğrulama: `node scripts/check-corrected-character-effect-records.cjs` ve `npx tsc --noEmit` başarılı. Kontroller kaynak kimliklerini, belirsiz kaydın kapalı kalmasını, kişi düzeltmesini ve metin/kayıt değişiminde onayın geçersizleşmesini kapsar.
