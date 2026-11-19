# Eski araştırma ve pilot notları (birleştirilmiş)

> Bunlar tamamlanmış veya tarihsel geliştirme kayıtlarının birebir metinleridir. Güncel özellik/CI kanıtı değildir.


---

## Önceki dosya: `docs/adana-mersin-efsaneleri.md`

# Adana–Mersin efsane paketi

5. sınıf için üç kısa, kaynak temelli yeniden anlatım hazırlandı. Metin türü öyküleyici, alt tür Efsane. Yeni diyalog veya kesin olay tarihi eklenmedi. Kaynak metinler aynen aktarılmadı; tarihsel olay belgesi ya da sağlık önerisi olarak sunulmadı. Kaynak sayfalarının güncelleme tarihleri, anlatının gerçekleşme tarihi değildir.

| Başlık | Yöre | İncelenen kaynak |
| --- | --- | --- |
| Kızkalesi Efsanesi | Erdemli / Mersin | [Kültür Portalı — Kız Kalesi](https://kulturportali.gov.tr/turkiye/mersin/gezilecekyer/kizkalesi-deniz-kalesi) |
| Şahmeran ve Cemşab | Tarsus / Mersin | [Kültür Portalı — Şahmaran Efsanesi](https://www.kulturportali.gov.tr/turkiye/mersin/kulturatlasi/sahmeran-tarsus) |
| Lokman Hekim’in Kaybolan Defteri | Misis / Adana | [Adana İl Kültür ve Turizm Müdürlüğü — Efsaneler](https://adana.ktb.gov.tr/TR-219098/efsaneler.html) |

Şahmeran için Tarsus sürümü kullanıldı; Adana/Yılankale sürümündeki olaylar bu sürüme karıştırılmadı. Ölüm ve kayıp olayları ayrıntılı şiddet betimlemesi olmadan korundu. Öğretmen isteğiyle anlatımlar doğal hikâye diliyle yeniden yazıldı; ana fikir, ders ve gerçeklik açıklamaları öğrenci metninin sonundan kaldırıldı. Kaynak ve efsane niteliği öğretmen notlarında korunur.

## Havuzda kullanım

Metin havuzundaki **Adana–Mersin efsanelerini ekle (3)** düğmesi yalnız bu paketin eksik metinlerini hesaba kaydeder. Önceki sürümler kayıtlıysa **Adana–Mersin efsanelerini güncelle** düğmesi görünür; yalnız eski paket metniyle birebir aynı kayıtlar güncellenir. Elle değiştirilmiş kayıtlar korunur. İlgili metnin **Soru hazırla** ekranında iki soru, cevap, 10 puanlık ölçüt ve uyarlama içindeki kaynak dayanağı incelenebilir. **Onaysız taslağı soru havuzuna ekle** düğmesi öğretmen onayı vermez. Metin sonradan değiştirilirse hazır örnekler otomatik uygulanmaz. Önceki sorular kendi metin kopyasını korur; yeni soru örnekleri ayrı sürüm kimliği taşır.

Her metnin ilk sorusu T.O.5.13/a — mekân kurgusuna bağlıdır. İkinci sorular davranış–sonuç veya bir kahramanın diğerine etkisi kapsamındadır. Kesin yıllar olmadığı için tarihli sıralama kurgusuna bağlanmadı; tanım bulunmadığı için açık tanımdan kavram kurgusu için hazır sayılmadı.

Altı örnek aynı zamanda yerel öğrenme kaydına tam onaysız taslak olarak eklendi. Kafein metninin önceki öğretmen onayı korundu. Bu altı örnek henüz eğitim dışa aktarımına alınmaz. Lokman Hekim metninin iki örneği bağımsız değerlendirme bölümüne ayrıldı; onay sonrasında da eğitim örneklerine karıştırılmaz. Yeni örnek sayısı, modelin eğitildiği veya güvenilirliğinin arttığı anlamına gelmez.

Yerel dosyalar: `app/sinavlar/regional-legend-texts.json` ve `app/sinavlar/regional-legend-samples.json`. Paket hazırlama betiği mevcut öğretmen kayıtlarını silmez. Kontrol komutu: `node scripts/check-regional-legends.cjs`.



---

## Önceki dosya: `docs/genel-inceleme-2026-10-11.md`

# Genel inceleme ve geliştirme raporu — 11 Ekim 2026

## İnceleme kapsamı

82 sayfanın ve 391 kaynak dosyasının envanteri çıkarıldı. Menü tanımları, yönlendirmeler, ortak formlar ve veri yükleme/kaydetme akışları incelendi. 232 sabit iç bağlantının hedefi mevcut; bu kontrol dinamik parametrelerin bütün değerlerini veya canlı tarayıcı davranışını doğrulamaz. Sınav sayfalarındaki boş sayfa bileşenleri üst yerleşimde çalışan Sınav Merkezi'ni kullanıyor; bunlar eksik ekran olarak değerlendirilmedi.

## Bu incelemede uygulananlar

- Kitap & Okuma için tüm sınıfları gösteren giriş sayfası eklendi. Ana panel ve sol menü bu sayfaya yönlendirildi.
- e-Okul Merkezi'ne sınıf seçimi eklendi. Karne görüşleri, gelişim düzeyleri, ders içi etkinlik, sınav notları, kitap ve aktarım bağlantıları seçilen sınıfı taşıyor. Sınıf doğrulama ve bağlantı oluşturma tek yardımcıda toplandı.
- Altıdan fazla öğesi olan ortak menülere başlık, açıklama ve grup adına göre arama eklendi. Sonuç bulunmadığında temizleme seçeneği gösteriliyor.
- Evrak araçlarının başlık simgeleri aracın veya grubun simgesiyle eşleştirildi. Ana panelde Maarif simgesi ayrıştırıldı.
- Ayarlarda kaydedilmemiş değişiklik bildirimi, vazgeçme ve geçersiz kayıt koruması düzenlendi. Hesaptaki bilgiler yüklenmeden yanlışlıkla boş kayıt gönderilmesi önlendi.
- Sınav notlarında sınav değiştirirken kaydedilmemiş düzenlemeler için uyarı eklendi. Ana panel hatırlatmalarına da çıkış koruması eklendi.
- Ortak hesap verisi yükleme akışı kayıt anahtarıyla sınırlandırıldı; eski isteğin yeni ekranın verisini değiştirmesi ve yanlış anahtara kayıt yapılması engellendi.
- Sınıf verileri ait oldukları sınıfla sınırlandırıldı; sınıf değişiminde önceki öğrencilerin veya kitapların yeni sınıfta görünmesi engellendi.
- Kayıtlı Maarif listesinde pencereye dönüşle başlayan eski istekler iptal ediliyor; çakışan yanıtların listeyi geri değiştirmesi önlendi.
- Dosya arşivi ve özel gündem havuzundaki yükleme başlangıçları düzenlendi. Sınav Merkezi'ndeki üç iç bağlantı uygulamanın ortak bağlantı bileşenine geçirildi.

Önceki çalışmalarda yapılan Maarif metni temizliği, tören programları, dilekçe/tutanak taslakları ve alt gezinme düğmeleri korundu. Mevcut kullanıcı kayıtları silinmedi veya topluca dönüştürülmedi. Kullanıcının settings.json değişikliğine dokunulmadı.

## Menü bazında bulgular ve sonraki geliştirmeler

| Bölüm | Durum ve kalan iş | Öncelik |
|---|---|---|
| Ana Panel | Kitap girişinin sınıf kapsamı düzeltildi; hatırlatma düzenlemeleri korunuyor. Yaklaşan teslim ve görevleri ortak takvimden göstermek kullanımı kolaylaştırır. | Orta |
| Sınıflarım | Sınıf değişiminde veri karışması önlendi. Sınıf/şube tanımlarının sabit okul verisi yerine hesap ayarlarından yönetilmesi daha kapsamlı bir geliştirme gerektiriyor. | Yüksek |
| Kitap & Okuma | Bütün sınıflara erişim var. Büyük kitaplıkta arama, sayfalama ve aktarım sonrası özet, toplu işlemleri kolaylaştırır. | Orta |
| Planlama | Yıllık, haftalık ve günlük araçların bağlantıları mevcut. Ay-hafta eşleştirmesinin Maarif ile ortaklaştırılması ve aya göre toplu üretim yararlı olur. | Orta |
| Sınav Merkezi | Not değişimi korundu ve iç bağlantılar düzeltildi. Büyük tek bileşen, kullanılmayan kod ve kalan yükleme etkileri bakım işi gerektiriyor; baskı akışı ayrıca canlı sınanmalı. | Yüksek |
| e-Okul | Seçilen sınıf alt araçlara taşınıyor. Hazırlanıyor olarak gösterilen davranış/sosyal duygusal alanlar çalışan özellik sayılmamalı. Gelişim seçenekleri sistem açılınca resmî metinlerle güncellenmeli. | Yüksek |
| Rehberlik | Formlar ve bağlantılar mevcut. Devamsızlık ve görüşme kayıtlarından rapor üretmek için doğrulanmış veri bağlantısı gerekli; gerçekleşmemiş gözlemler yazılmamalı. | Orta |
| Maarif | Eski/yeni kayıt listesi ve yenileme akışı incelendi. 6–8. sınıf resmî süreç bileşenleri doğrulaması ve ay değişiminde elle düzenlenen metni koruma canlı kontrolü gerekli. | Yüksek |
| Evrak Merkezi | Araç başlık simgeleri düzeltildi. Genel arşivin eski belge kayıtlarıyla yeni araç arşivlerini birlikte göstermesi ve tek arama sunması yararlı olur. | Orta |
| Tören & Etkinlikler | Önceki gün profilleri ve kişi atama sistemi korunuyor. Her programın çıktı uzunluğu, pano ZIP içeriği, PNG/PDF kalitesi ve otomatik indirme davranışı gerçek tarayıcıda kontrol edilmeli. Kaynak siteye erişilemeyen metinler kaynak incelemesi yapılmış sayılmamalı. | Yüksek |
| Takvim | Bağlantı envanteri mevcut. Eğitim yılına bağlı sabit tarihlerin hesapta seçilen yıl üzerinden yönetilmesi ve gün-program-pano bağlantılarının kullanıcı akışında sınanması gerekli. | Orta |
| Ayarlar | Düzenleme ve kayıt güvenliği iyileştirildi. Varsayılan yıllık plan ve sınıf/şube yönetimi seçenekleri sonraki kapsamlı geliştirmeler olabilir. | Orta |

## Kontroller ve sınırlar

- TypeScript: hatasız.
- Bu turda değişen 24 dosyanın odaklı ESLint kontrolü: hata ve uyarı yok. ExamCenter genelindeki eski uyarılar nedeniyle ayrı değerlendirilmiştir.
- Birim testleri: 40 test dosyasında 219 geçti, 0 başarısız. TypeScript dosyaları ayrı süreçlerde derlenerek çalıştırıldı. Yeni e-Okul bağlantı testleri tüm tanımlı sınıfları kapsıyor.
- Genel ESLint: 38 hata, 57 uyarı kaldı. Önceki taramada 45 hata ve 61 uyarı vardı. Kalanlar ağırlıkla sınav/baskı/kitap bileşenlerindeki yükleme etkileri, kullanılmayan kod ve test tipleri; proje genelinin temiz olduğu iddia edilmiyor.
- Build denendi ancak Next/SWC, proje yolunu çözerken Windows erişim engeli (os error 5) nedeniyle durdu. Paket oluşturma doğrulanamadı.
- Canlı tarayıcı, gerçek kullanıcı hesabıyla kaydet/aç ve Word/PDF çıktıları bu turda test edilmedi. Kod kontrolleri bu kontrollerin yerini tutmaz.
- GitHub'a gönderme, yayınlama ve mağaza yüklemesi yapılmadı.

## Bu turda değişen dosyalar

- `app/ayarlar/page.tsx`
- `app/components/DailyDashboard.tsx`
- `app/components/SectionMenu.tsx`
- `app/components/navigation.ts`
- `app/components/return-navigation.ts`
- `app/e-okul/ActivityGrades.tsx`
- `app/e-okul/DevelopmentLevels.tsx`
- `app/e-okul/EOkulExamGrades.tsx`
- `app/e-okul/ReportRemarks.tsx`
- `app/e-okul/page.tsx`
- `app/e-okul/menu-navigation.ts`
- `app/e-okul/menu-navigation.test.ts`
- `app/e-okul/ders-ici-etkinlik/page.tsx`
- `app/e-okul/karne-gorusleri/page.tsx`
- `app/e-okul/gelisim-duzeyleri/page.tsx`
- `app/evraklar/OzelGundemHavuzu.tsx`
- `app/evraklar/araclar/[tur]/page.tsx`
- `app/kitap-okuma/page.tsx`
- `app/maarif/KayitliRaporlar.tsx`
- `app/page.tsx`
- `app/sinavlar/AccountFileArchive.tsx`
- `app/sinavlar/ExamOutcomeAnalysis.tsx`
- `app/sinavlar/useAccountPreference.ts`
- `app/siniflarim/[classId]/useClassData.ts`
- `app/sinavlar/ExamCenter.tsx`

## İncelenen sayfa envanteri

- `/ayarlar`
- `/e-okul/ders-ici-etkinlik`
- `/e-okul/esitle`
- `/e-okul/gelisim-duzeyleri`
- `/e-okul/karne-gorusleri`
- `/e-okul/not-girisi`
- `/e-okul`
- `/evraklar/araclar`
- `/evraklar/araclar/[tur]`
- `/evraklar/arsiv`
- `/evraklar/kulup-dosyalari`
- `/evraklar/kulup-dosyalari/[clubId]`
- `/evraklar/kulup-dosyalari/[clubId]/raporlar`
- `/evraklar`
- `/evraklar/teslim`
- `/evraklar/teslim/[tur]`
- `/evraklar/toplantilar`
- `/evraklar/tutanak-dilekce`
- `/evraklar/tutanak-dilekce/[tur]`
- `/giris`
- `/kitap-okuma`
- `/maarif/kayitli-raporlar`
- `/maarif/okul-temelli-planlama`
- `/maarif`
- `/maarif/rapor-hazirla`
- `/maarif/sosyal-etkinlikler`
- `/`
- `/planlama`
- `/planlama/tum-yil`
- `/planlama/yillik`
- `/planlama/[tur]`
- `/rehberlik/dosya/dosya-icerigi`
- `/rehberlik/dosya/mevzuat`
- `/rehberlik/dosya`
- `/rehberlik/dosya/sosyal-kulup`
- `/rehberlik`
- `/rehberlik/sinif-yonetimi/devamsizlik`
- `/rehberlik/sinif-yonetimi/gorev-dagilimi`
- `/rehberlik/sinif-yonetimi/nobet-cizelgesi`
- `/rehberlik/sinif-yonetimi/odev-kontrol`
- `/rehberlik/sinif-yonetimi/oturma-plani`
- `/rehberlik/sinif-yonetimi`
- `/rehberlik/sinif-yonetimi/veli-bilgileri`
- `/rehberlik/sinif-yonetimi/veli-cizelgesi`
- `/sifre-yenile`
- `/sinavlar`
- `/sinavlar/[section]`
- `/sinif-taslaklar/[templateId]`
- `/siniflarim`
- `/siniflarim/[classId]/aktar`
- `/siniflarim/[classId]/basari-analizi`
- `/siniflarim/[classId]/basari-analizi/sonuclar`
- `/siniflarim/[classId]/ekle`
- `/siniflarim/[classId]/kitaplar/degerlendirme/donem`
- `/siniflarim/[classId]/kitaplar/degerlendirme`
- `/siniflarim/[classId]/kitaplar/eokul`
- `/siniflarim/[classId]/kitaplar/kitaplik/aktar`
- `/siniflarim/[classId]/kitaplar/kitaplik/dagit`
- `/siniflarim/[classId]/kitaplar/kitaplik/ekle`
- `/siniflarim/[classId]/kitaplar/kitaplik/oku`
- `/siniflarim/[classId]/kitaplar/kitaplik`
- `/siniflarim/[classId]/kitaplar/kitaplik/sayfalar`
- `/siniflarim/[classId]/kitaplar/kitaplik/[bookId]`
- `/siniflarim/[classId]/kitaplar/okuma-ozeti`
- `/siniflarim/[classId]/kitaplar`
- `/siniflarim/[classId]/ogrenciler/liste`
- `/siniflarim/[classId]/ogrenciler`
- `/siniflarim/[classId]/ogrenciler/[studentId]/duzenle`
- `/siniflarim/[classId]/ogrenciler/[studentId]/kitaplar/ekle`
- `/siniflarim/[classId]/ogrenciler/[studentId]/kitaplar`
- `/siniflarim/[classId]/ogrenciler/[studentId]/kitaplar/[bookId]`
- `/siniflarim/[classId]/ogrenciler/[studentId]`
- `/siniflarim/[classId]`
- `/siniflarim/[classId]/sinavlar`
- `/takvim`
- `/torenler/belirli-gun-ve-haftalar`
- `/torenler/kulup-faaliyet-raporlari`
- `/torenler/kutlama-ve-torenler`
- `/torenler/kutlama-ve-torenler/[dayId]`
- `/torenler`
- `/torenler/panolar`
- `/torenler/panolar/[dayId]`



---

## Önceki dosya: `docs/davranis-etkisi-uygulama-akisi.md`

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



---

## Önceki dosya: `docs/yerel-model-denemesi.md`

# Yerel model denemesi — 14 Ekim 2026

Bilgisayar: NVIDIA GeForce GTX 1650, 4 GB VRAM. Qwen3:4b önceden kurulu, Gemma3:4b bu çalışma sırasında indirildi. Modeller Ollama üzerinden gerçekten çalıştırıldı. Uygulamanın varsayılan modeli değiştirilmedi.

## Aynı koşullarda karşılaştırma

İki modele aynı altı özgün metin ve aynı Türkçe üretim talimatı verildi. Beklenen karar ve cevaplar modele gönderilmedi. Sıcaklık 0, bağlam 4096, çıktı sınırı 900 token; JSON şeması ve düşünme kapalı ayarı kullanıldı. Her model sırayla çalıştırıldı ve turun sonunda bellekten çıkarıldı.

Kontroller: beklenen uygunluk kararı, doğru kavram cevabı, kaynakta gerçekten bulunan dayanak, tek hedefe bağlı puanlama yapısı ve cevabın soru kökünde verilmemesi. Ret kararında soru/cevap/dayanak alanlarının boş olması da kontrol edildi. Puanlama kontrolü yapısaldır; tam pedagojik değerlendirme değildir.

| Model | Doğru uygunluk kararı | Bütün otomatik kontrolleri geçen | Altı çağrının toplam süresi |
| --- | --- | --- | --- |
| Qwen3:4b | 3/6 | 2/6 | 119,9 saniye |
| Gemma3:4b | 3/6 | 0/6 | 105,5 saniye |

İlk çağrı model yükleme süresini içerir. Bunlar tek tur sonuçlarıdır; genel Türkçe yeteneği veya diğer kurgular için sıralama değildir.

## İçerik incelemesi

Qwen üç uygun tanım metnini de reddetti. İlkinde açık tanımı görmesine rağmen çelişkili ve tekrar eden gerekçe verdi. İki olumsuz örneği temiz biçimde reddetti; çelişkili tanım örneğini reddederken boş olması gereken cevabı doldurdu.

Gemma ilk iki uygun metni reddetti. Üçüncüde tanımdan kavramı buldurmak yerine kavramın anlamını sordu; hedefi tersine çevirdi. Tanımsız metinlerde ret kararı verse de soru ve cevap üretti. Çelişkili tanımların birini seçerek uygun dedi.

Sonuç: Bu deneme Gemma'ya geçmeyi desteklemiyor. Serbest üretimi iki modelden biriyle güvenilir sayamayız. Dar tanım kurgusunda kodla doğrulanan üretim korunur. Model seçim alanı yalnız karşılaştırma içindir; öğretmen onayı sürer.

Uygulamada modelle çalışan kurguların üretim alanında **Yerel model** seçimi bulunur. “Açık tanımdan kavram” kontrollü üretim kullandığından bu seçim o kurguda gösterilmez. Üretilen model taslaklarında kullanılan model adı korunur. Hesap kaydı bu denemede değiştirilmedi; metinler veya sorular gerçek havuza eklenmedi.

Ham sonuçlar: `docs/local-model-comparison.json`; model başına dosyalar aynı dizindedir. Tekrar çalıştırma: `node scripts/compare-local-question-models.cjs qwen3:4b gemma3:4b`. Bu komut gerçek yerel model çağrıları yapar ve her sonuçtan sonra raporu kaydeder.



---

## Önceki dosya: `docs/ogretmen-ornekleriyle-yerel-ogrenme.md`

# Öğretmen örnekleriyle yerel öğrenme verisi

Yerel kayıt: `local-learning/teacher-examples.json`. Bu klasör Git dışında tutulur. Metin, kapsam, çıktı, alt bileşen, kurgu, soru, cevap, puanlama, kaynak dayanağı ve öğretmen düzeltmesi birlikte saklanır.

İlk kayıt kullanıcının kafein metnidir. Soru, cevap ve puanlama kullanıcı öğretmen tarafından onaylandı; örnek eğitim verisine aktarılır. Genetik farklılıkları belirten eş değer cevaplar kabul edilir; CYP1A2 adı zorunlu değildir. “Açık bilgi bulma” öğretmen tasarımı olarak kaydedildi; ilgisiz bir katalog kurgusuna zorla bağlanmadı.

`node scripts/export-teacher-learning.cjs` tam onaylı kayıtları yerel `train.jsonl` ve `evaluation.jsonl` dosyalarına çıkarır. Aynı metin veya aynı kaynak grubunun iki bölüme birden girmesini engeller. Model üretimlerine otomatik öğretmen onayı vermez. Onaylanmış sorunun kaynak dayanağını kontrol eder.

Bu aşama veri hazırlığıdır. Yerel modelin ağırlıkları değiştirilmedi, ince ayar eğitimi yapılmadı, üretim isteğine örnekler henüz eklenmedi. Tam onaylı örnekler arttığında önce örnek göstererek üretim denemesi yapılacak; bağımsız kaynak grubunda değerlendirme olmadan başarı ilan edilmeyecek.

Bir sonraki kayıt için öğretmen metni, hedef kurguyu ve düzeltilmiş soru/cevap/puanlamayı belirler. Asistan bu dosyaya ekler; öğretmen kontrolü açıkça kaydedilir. Örnek düzeltmeleri, gerçekten hatalı içerik ile yalnız üslup tercihini ayrı açıklar.



---

## Önceki dosya: `docs/gunluk-plan-inceleme-2026-10-11.md`

# Günlük plan örneklerinin incelenmesi — 11 Ekim 2026

## Kaynaklar ve inceleme
Masaüstündeki 5. sınıf Türkçe 1–5. hafta Word dosyalarının metinleri, sekiz tablolu yapısı, bölüm sırası, hücre genişlikleri ve öğrenme çıktıları karşılaştırıldı. Metin uzunlukları sırasıyla 13.714, 13.714, 18.468, 18.486 ve 18.465 karakterdir. Satır sayısı sayfa genişliğine göre değiştiği için içerik karşılaştırmasında tek başına ölçüt değildir.

İlk iki hafta Oyun Durdu! dinleme/izleme; üçüncü hafta Topsuz Basketbol Oyunu; dördüncü hafta Topsuz Basketbol Oyunu ve Bir İp Bul, Oyuna Başla!; beşinci hafta Bir İp Bul, Oyuna Başla! üzerinde kuruludur. Hepsi Oyun Dünyası temasındadır. İlk iki dosyanın içerikleri aynı uzunlukta olsa da bundan bütün sonraki haftaların aynı metinle hazırlanması sonucu çıkarılmadı.

## Korunan düzen
1. Ders bilgileri: tema ve içerik çerçevesi.
2. Beceriler, eğilimler ve programlar arası bileşenler: alan ve kavramsal beceriler, eğilimler, sosyal-duygusal beceriler, değerler, okuryazarlık, disiplinler ve beceriler arası ilişkiler.
3. Öğrenme çıktıları ve öğrenme-öğretme yaşantıları: tam çıktı adları ve resmî süreç bileşenleri; anahtar kavramlar; temel kabuller; ön değerlendirme; köprü kurma; çıktı ile ilişkili uygulamalar; dinleme/izleme, okuma ve üretim atölyeleri.
4. Farklılaştırma: zenginleştirme ve destekleme.
5. Öğrenme kanıtları: ön değerlendirmeden ürün ve öz değerlendirmeye kadar ölçme-değerlendirme.

Örnekte boş olan İçerik satırı da korundu ve seçilen metin ile çalışma kapsamıyla dolduruldu. Hazırlayan öğretmen ve müdür onayı eklendi. Okul ve öğretmen bilgileri hesap profilinden, yıl ve haftanın tarihleri yıllık plandan gelir. Müdür adı düzenlenebilir alandır.

## Kaynaktaki hatalar
İlk iki örnekte öğrenme çıktılarının bazı açıklamaları eksiktir. Beşinci dosyada süre hücresine halk oyunlarıyla ilgili bir cümle taşmıştır. Bazı uygulama kodları mevcut resmî katalogla uyuşmamaktadır. Bu hatalar aktarılmadı: yıllık plandaki kapsam ve mevcut resmî çıktı kataloğu kullanılır. Açıklaması bulunmayan kod için açıklama uydurulmaz; hazırlama ekranında durum belirtilir.

## Uygulanan akış
Planlama → Günlük planlar bölümünde sınıf ve yılı seçin. Kayıtlı yıllık planı ve haftayı seçince bütün bölümler hazırlanır. Sonraki haftayı hazırla düğmesi yeni metin, tarih, çıktı ve uygulamaları getirir. Haftaya özel çıktı listesi varsa tema listesinin tamamını eklemek yerine bu liste esas alınır.

Ders saati kadar 40 dakikalık akış oluşturulur. Daha kısa haftada aşamalar birleştirilir; son değerlendirme atlanmaz. Hatalı süre için 6 ders saati önerilir ve kullanıcı bilgilendirilir. Ders sonrası değerlendirme gerçekleşmiş gözlemler gerektirdiğinden otomatik olarak gerçekleşmiş olaylar yazılmaz.

Elle değiştirilen alanlar, çizelge ve tarih korunur. Planı yeniden hazırla düğmesi, elle düzenlenen plan alanlarını değiştirmeden önce açık onay ister. Eski günlük plan kayıtları yeni alanlar yüzünden geçersiz sayılmaz.

## Çıktı ve doğrulama
Beş bölüm ayrı başlık ve açıklama tablolarıyla hazırlanır. Açıklama sütunu %75, başlık sütunu %25 genişliktedir. Uzun satırlar sayfalar arasında bölünebilir; Word aktarımı bu genişlikleri ve iki yana yaslama biçimini korur. İmza tablosunda adların kaybolmasına yol açan aktarım sorunu da giderildi.

232 proje testi geçti. Yeni testler tam bölüm kapsamını, resmî süreç bileşenlerini, sonraki haftayı, kısa ders haftasını, sınıf/yıl sınırını ve elle düzenlenmiş içeriklerin korunmasını kapsar. TypeScript ve değişen dosyaların lint kontrolleri başarılıdır. Başsız Chrome ile HTML görüntüsü ve oluşturulan Word paketinin XML içeriği kontrol edildi. Word dosyasının gerçek Word/LibreOffice sayfa görünümü doğrulanamadı; LibreOffice bu ortamda kurulu değildir.

Bu otomatik hazırlama, yıllık plandaki metnin tam ders kitabı içeriğini okumaz. Haftanın adı ve çıktılarına dayanan düzenlenebilir bir taslak üretir. Örnekteki belirli metin olayları, okunmamış sonraki metinlerde olmuş gibi yazılmaz.


## Ayrıntı ve sayfa düzeni düzeltmesi
İlk iki örneğin uygulama bölümü 10.646 karakter, 1.226 kelime ve 31 dolu paragraftır. Son üç örneğin bu bölümü 4.491 karakter ve 506 kelimedir. Önceki uygulamada ortak otomatik aktarımın 8.000 karakterde kesmesi, günlük planın uzun alanlarını da kısaltıyordu. Günlük plan için alan uzunluğu aktarım, düzenleme ve kayıt doğrulamasında birlikte ele alındı; diğer belge türlerinin sınırı korunmuştur.

Uygulamalar artık resmî açıklamaların tekrarından oluşmaz: amaç ve araç seçimi, strateji denemesi, akıcı okuma, tahmin, bağlamdan anlam bulma, açık bilgi, görsel yorumlama, anahtar kelime, söz varlığı ilişkileri, konuşma, yazma ve düzeltme için öğretmen modellemesi, öğrenci görevi, örnek sorular ve geri bildirim basamakları bulunur. Aynı uygulamayı paylaşan çıktılar bir araya getirilir; aynı paragraf ikinci kez eklenmez. Temel kabuller, ön değerlendirme ve köprü kurma ayrı işlevlerle yazılmıştır. İlk hafta önceki yılla ilişkilendirilir. Atölye, destekleme, zenginleştirme ve ölçme bölümleri de genişletildi.

Günlük planın çıktısı artık tablosuzdur. Beş bölüm ve alt başlıklar korunur; metin 10,5 punto Times New Roman, 1,15 satır aralığı, iki yana yaslı ve 8 mm ilk satır girintili hazırlanır. Word dosyasında 21 yarım punto, iki yana yaslama, ilk satır girintisi ve başlıkların sonraki paragrafla birlikte tutulması doğrulandı. Şube seçimi kaldırıldı; kullanıcı yalnızca sınıf düzeyi seçer. Başlıkta okul büyük harfle ve sınıf düzeyiyle yer alır.

İlk referanstaki kodlarla hazırlanan kontrol planının uygulama bölümü 14.720 karakter ve 39 paragraftır; Chrome baskısında bütün plan 8 sayfadır. Bu sayı seçilen metin ve çıktılara göre değişir; gerçek Word uygulamasındaki sayfa sayısı ölçülmedi. Test, uygulama metninin sonuna kadar korunmasını, tekrarlanan paragraf bulunmamasını ve sunucu kayıt doğrulamasından geçmesini denetler.



---

## Önceki dosya: `docs/acik-tanim-kontrollu-uretim.md`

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



---

## Önceki dosya: `docs/adana-mersin-efsaneleri-okuma.md`

# Kızkalesi Efsanesi

Vaktiyle, Mersin kıyılarında bir kral yaşarmış. Biricik kızını çok sever, onun başına bir kötülük gelmesinden korkarmış. Günün birinde kızının geleceğini öğrenmek için bir falcı çağırmış. Falcının söylediklerini duyunca yüzü solmuş: Kızını bir yılan sokacakmış.

Kral, bu sözü aklından çıkaramamış. Kızını yılanlardan uzak tutabileceği bir yer aramış. Sonunda denizin ortasındaki küçük adacığa bir kale yaptırmış. Kızını da bu kaleye yerleştirmiş. Artık denizi aşan hiçbir yılanın ona ulaşamayacağını düşünüyormuş.

Bir gün kral, kızına üzüm dolu bir sepet göndermiş. Sepet kaleye götürülmüş; fakat üzümlerin arasına saklanan yılanı kimse fark etmemiş. Prenses üzümleri almak için elini uzattığında yılan ortaya çıkıp onu sokmuş. Kralın denizin ortasına yaptırdığı kalede, biricik kızı hayatını kaybetmiş.

Kaynak ve uyarlama: Türkiye Kültür Portalı · Mersin İl Kültür ve Turizm Müdürlüğü · https://kulturportali.gov.tr/turkiye/mersin/gezilecekyer/kizkalesi-deniz-kalesi · Kaynak temelli kısa yeniden anlatım

# Şahmeran ve Cemşab

Tarsus’ta Cemşab adında bir genç yaşarmış. Bir gün arkadaşlarıyla bal dolu bir mağara bulmuşlar. Balı çıkarsın diye Cemşab’ı aşağı indirmişler. Sonra daha çok bal kendilerine kalsın isteyip onu orada bırakarak gitmişler.

Cemşab mağarada tek başına kalmış. Çıkış ararken duvardaki küçük bir delikten ışık geldiğini görmüş. Bıçağıyla deliği genişletip öte yana geçmiş. Karşısında çiçeklerle, havuzlarla dolu bir bahçe varmış. Burada yılanların kraliçesi Şahmeran’la tanışmış.

Cemşab yıllarca bu bahçede yaşamış. Şahmeran ona güvenmiş. Bir gün ailesini çok özlediğini söyleyip ayrılmak istemiş. Şahmeran, yerini kimseye söylememesi koşuluyla gitmesine izin vermiş. Cemşab sözünü tutmuş; uzun süre bu sırrı saklamış.

Derken padişah hastalanmış. Vezir, onu iyileştirmek için Şahmeran’ın bulunması gerektiğini söylemiş. Cemşab’ı sıkıştırıp saklandığı yeri göstermeye zorlamışlar. Şahmeran yakalanmış ve öldürülmüş. Onun söylediği biçimde hazırlanan çareyle padişah iyileşmiş; Cemşab da saraya vezir olmuş.

Kaynak ve uyarlama: Türkiye Kültür Portalı · Türk Söylence Sözlüğü / Deniz Karakurt · https://www.kulturportali.gov.tr/turkiye/mersin/kulturatlasi/sahmeran-tarsus · Kaynak temelli kısa yeniden anlatım

# Lokman Hekim’in Kaybolan Defteri

Lokman Hekim, diyar diyar gezer, bitkilerden ilaç hazırlarmış. Söylendiğine göre otların, çiçeklerin dilini de bilirmiş. Yolu Çukurova’ya düşünce burada yetişen bitkileri görmüş ve Misis’e yerleşmiş. Hastalanan insanlar ona gelir, o da onlara yardım edermiş.

Bir gün insanlar, ölümün de çaresini bulmasını istemişler. Lokman Hekim yollara düşmüş; Çukurova’yı adım adım dolaşmış. Bir çınarın altında dinlenirken bir ses duymuş. Ses, uzun zamandır aradığı bitkiden geliyormuş. Hemen yanına gitmiş. Bitkiyi nasıl kullanacağını öğrenip defterine yazmış, ardından onu kopararak Misis’e doğru yola çıkmış.

Ceyhan Nehri üzerindeki Misis Köprüsü’ne varınca durmuş. Defterini açıp notlarına bakarken bir anda hem defteri hem bitki elinden uçup suya düşmüş. Lokman Hekim artık elinde ne bitkiyi ne de onunla ilgili notları bulabilmiş. O günden sonra otlar ve çiçekler de onunla bir daha konuşmamış.

Kaynak ve uyarlama: Adana İl Kültür ve Turizm Müdürlüğü · https://adana.ktb.gov.tr/TR-219098/efsaneler.html · Kaynak temelli kısa yeniden anlatım



---

## Önceki dosya: `docs/iliski-modeli-yanit-hatasi.md`

# İlişki önerisindeki yanıt hatası

Ollama sunucusu erişilebilir durumdaydı. Uygulamanın genel JSON modundaki isteği tekrar çalıştırıldığında HTTP 500 ve `prediction aborted, token repeat limit reached` döndü. Sorun servis bağlantısından değil, üretim sırasında tekrar sınırına takılmaktan kaynaklandı.

İlişki uç noktası, daha önceki denemelerde kullanılan alanları belirlenmiş JSON şemasına geçirildi. Kısa istemlerde bağlam 8192 yerine 4096 yapıldı. Aynı Karınca ile Güvercin isteği düzeltmeden sonra HTTP 200 ile tamamlandı. Genel model yardımcısı tekrar sınırı hatasını artık bağlantı hatası gibi göstermiyor.

Başarılı HTTP yanıtı doğru ilişki anlamına gelmez: bu kontrolde model karıncanın yaprağa çıkması ile güvercinin uçmasını yanlış bağladı. Bu aday öğretmen düzeltmesi olmadan kullanılmamalı. İlişki inceleme adımı ve kaynak cümlesi kontrolleri bu nedenle korunuyor.

TypeScript, iki soru hedefi/puanlama ve ilişki onay kontrolleri geçti. Oturumla uygulama ekranındaki yeni istek kullanıcı tarafından yeniden denenmeli.



---

## Önceki dosya: `docs/yeni-metinler-anlatim-incelemesi.md`

# Yeni metinlerin kategori ve anlatım incelemesi

## Yerleşim

Yeni içerikler, kaynak veya hazırlanış biçimine göre ayrı alt türler açmak yerine mevcut metin türlerine yerleştirildi.

| Metin | Ana tür → alt tür |
|---|---|
| Seymenlerin Karşıladığı Gün | Öyküleyici → Öykü |
| Şerife Bacı’nın Kağnısındaki Cephane | Öyküleyici → Öykü |
| Nezahet Baysel ve Ona Verilen Tüfek | Bilgilendirici → Biyografi |
| Keloğlan, Ese ve Köse’nin Masal Yarışı | Öyküleyici → Masal |
| Nasreddin Hoca ve Düdükler | Öyküleyici → Fıkra |
| Nasreddin Hoca ve Kürkü | Öyküleyici → Fıkra |
| Silifke’de Keklikleri Sazına Toplayan Ozan | Öyküleyici → Halk hikâyesi |
| Kıyıdaki Kalenin Geçmişi | Bilgilendirici → Makale |
| Göksu Deltasında Yaşam | Bilgilendirici → Makale |
| Mersin Ninnisi — Dört Dize | Şiir → Şiir |
| Karacaoğlan’a Atfedilen Dörtlük | Şiir → Şiir |
| Aşkın Aldı Benden Beni — Dört Dize | Şiir → Şiir |

Ninni ve seçme dörtlük bilgisi başlık ve hazırlanış notunda korunur. Tarihî olay anlatıları kurmaca veya birinci kişi anısı sayılmaz; kaynak niteliği hazırlanış notunda açıklanır. Nezahet metni bir yaşam öyküsü olduğundan Biyografi grubuna ve bilgilendirici ana türe taşınır. Kısa coğrafya/kültür bilgi yazıları Makale grubunda gösterilir; kişisel gezi deneyimi gibi sunulmaz.

## Anlatım

Dokuz düzyazı metni yeniden anlatıldı. Altı metindeki düz `\n` yazıları gerçek paragraf sonlarına dönüştürüldü. Öğrenci metnine karışan nükte çözümlemeleri, kaynak incelemesi açıklamaları ve hazır ders cümleleri çıkarıldı. Kaynak bilgileri öğretmen notlarında korunur.

Keloğlan’da değirmene saklanma, kalabalığa karışma, yarışmacı sanılma ve ödülün kovalamayı durdurması bağlantıları geri getirildi. Adamların tepkileri Subaşı’yı kuşkulandırır; masal tamamlandıktan sonra onları sorgulamaya götürür. Kahkaha tek başına hilenin kanıtı gibi sunulmaz. Kaynak: [Nosy Fox anlatısı](https://www.nosyfox.com/keloglan-ese-ve-kose-masali/).

Fıkralarda olay ve konuşma sonları korundu. Hoca’nın kendi son sözüyle, anlatıcının sonradan eklediği ders açıklaması ayrıldı. Kaynaklar: [Düdükler](https://tr.wikisource.org/wiki/Paray%C4%B1_Veren_D%C3%BCd%C3%BC%C4%9F%C3%BC_%C3%87alar), [Ye Kürküm Ye](https://f.eba.gov.tr/flippingbook/02-100temel-eser/02-100temel-eser-nasretti-n-hoca-hi-kayeleri-/files/assets/basic-html/page35.html).

Tarihî anlatılarda kaynakta bulunmayan diyalog veya iç düşünce eklenmedi. Şerife Bacı’nın bebek ve atkı ayrıntıları rivayet niteliği korunarak anlatılır. Nezahet’te ağır tüfek, geciken madalya ve arşiv çalışmasıyla teslim bağlantıları belirginleştirildi. Seymenlerde araç/yol koşullarıyla yolculuğun uzaması ve Ankara’daki karargâha yerleşme aktarıldı. Kaynaklar: [TBMM](https://www.tbmm.gov.tr/Haber/Detay?Id=e47c36bf-2e31-48bf-9b48-b462b34fdd11), [Cide MEB](https://cide.meb.gov.tr/www/ogrencimiz-quotistiklal-yolunda-sehit-serife-baciquot-konulu-siir-yarismasinda-il-ikincisi-oldu/icerik/991), [Ankara Ziraat Mektebi](https://ataturkansiklopedisi.gov.tr/detay/1262/Ankara-Ziraat-Mektebi).

Şiirlerin özgün dizeleri değiştirilmedi. En az beş söz varlığı adayı listelendi; kısa dizelerde her sözcüğün anlamı bağlamdan çıkarılabilir diye işaretlenmedi. Gereken yerde sözlük/öğretmen desteği not edildi. Düzyazıda yeni metinde geçmeyen eski söz varlığı adayları çıkarıldı; çıktı kanıtları yeni anlatımla eşleştirildi.

## Kayıtların korunması

Bilinen eski metin gövdelerine bağlı güncelleme kayıtları hazırlandı. Metnin kimliği korunur; öğretmenin kendi değiştirdiği gövde üzerine yazılmaz. Eski soru ve sınavların kendi metin kopyaları değiştirilmez. Kategori eş anlamlıları mevcut gruplara dönüştürülür. Öğretmen onayı otomatik verilmez.

Kontrol komutu: `node scripts/check-new-bank-editorial.cjs`.



---

## Önceki dosya: `docs/TURKCE-SORU-KALITESI-ASAMA-1.md`

# Türkçe ve Soru Kalitesi Asistanı — Aşama 1

Bu aşama mevcut `auditTurkish` yazım denetimine **soru kökü açıklığı** uyarıları ekler.

## Kapsam

- 5–8. sınıfta seçilen sınıfa göre uzun soru kökü uyarısı (yalnız sezgisel eşik)
- Ağır anlatım: “gerçekleştirmiş olduğu”, “meydana getirmiş olduğu”, “göz önünde bulundurarak”
- Belirsiz yönerge: “hakkında bilgi veriniz”
- Birden çok istek: “nelerdir ve ...?”
- Uygulama: dinleme sınavının soru düzenleme ekranındaki her soru alanı.

## Güvenlik ve sınırlamalar

- Soru doğruluğu, cevap, kaynak kanıtı ve kazanım ölçme niteliği **doğrulanmaz**.
- Hiçbir soru kökü üslup gerekçesiyle otomatik olarak değiştirilemez. Örnek kısa ifade yalnız ilham içindir.
- Eski kayıt biçimi, öğrenci kayıtları ve bulut servisleri değiştirilmez.
- Uzunluk eşikleri pedagojik kesinlik iddiası taşımaz, öğretmen kararı esastır.

## Doğrulama

```powershell
node --experimental-strip-types --test app/dinleme-sinavi/question-stem-audit.test.cjs
npm ci
npx tsc --noEmit
npm run lint
```

## Sonraki aşama

Yerel Qwen3 ile kaynak kanıtını ve doğru yanıtı koruyan, öğretmen onaylı **anlamsal sadeleştirme önerileri**. Bu aşamada uygulanmamıştır.



---

## Önceki dosya: `docs/question-stem-qwen3-stage2.md`

# Soru kökü sadeleştirme — 2. aşama (1.0.7 geliştirme adayı)

- Dinleme sınavı ikinci adımında, **kısa cevaplı** soru için “Qwen3 ile soru kökünü sadeleştir” düğmesine basılır.
- Yalnızca kurulu Windows masaüstü uygulamasının kendi yerel sunucusu üzerinden `127.0.0.1:11434` Ollama `qwen3:4b` modeline istek gönderilir. Web dağıtımında ve model kurulu değilken kapalıdır.
- Tek bir alternatif soru ve kısa gerekçe döner. Öğretmen mevcut/orijinal soruyu ve öneriyi karşılaştırır; **Öneriyi uygula** veya **Yoksay** seçer. Yanıt ve kaynak kanıt alanları değiştirilmez.
- Kaynak metin, soru, cevap ve dayanak yalnız yerel Ollama'ya gönderilir; uygulamanın geri kalan kimlik doğrulaması/bulut özellikleri değiştirilmez.
- Çıktıda geçerli JSON, soru işareti ve uzunluk sınırlamaları denetlenir. Bu kontroller anlam eşdeğerliğini **kanıtlamaz**; öğretmen yeni sorunun doğru cevabı, kazanımı ve anlamını ayrıca kontrol eder.
- Model yanıtı geçersiz, eksik veya çok uzun ise orijinal soru korunur. Düzenlenen soru için eski öneri uygulanamaz.
- Bu paket kurulum ve Release değildir. Gerçek Windows + Qwen3, tam TypeScript/ESLint ve kurulum üstüne yükseltme testleri yayımdan önce yapılmalıdır.
- PackagePilotage kullanılacaksa mevcut kurulu Inno Setup uygulamasının AppId/kurulum yolu korunmalı; otomatik NSIS'e geçiş yapılmamalıdır.



---

## Önceki dosya: `docs/zaman-davranis-kurgu-denemesi.md`

# Zaman–davranış kurgusu: dar düzeltme ve gerçek deneme

Hedef yalnız `reviewed-reading:T.O.5.13:b:4`. 245 kurgu kaydı topluca değiştirilmedi.

## Değişiklik

Planlama, üretim ve inceleme talimatına uygun/uygun olmayan karşıt örnekler eklendi. Zamanın davranışı etkilemesi ile yalnız olay sırası ayrıldı. Plan, zaman koşulu, davranış ve ikisini bağlayan neden için üç ayrı gerçek metin alıntısı istiyor. Kaynakta bulunmayan alıntı üretimi durdurur. Bu kontrol, alıntının metinde olduğunu doğrular; ilişkinin anlamsal olarak doğru olduğunu tek başına kanıtlamaz.

## Gerçek deneme

Üretici Qwen3:4b; inceleyici Gemma3:4b. Sıcaklık 0, düşünme kapalı, uygulamadaki bağlam uzunluğu politikası, denemeye özgü `keep_alive:0`. Karşıt öğretim örnekleriyle veya birim testiyle aynı olmayan metinler kullanıldı. Beklenen kararlar modele gönderilmedi. Ham kayıt: `time-behavior-pilot.json`.

| Metin | Beklenen | Sonuç ve asistan incelemesi |
|---|---|---|
| Karınca ile Güvercin | Ret | Model yine zaman ilişkisi var dedi; zaman alıntısına kaynakta olmayan “av. avcısı” ekledi. Kod durdurdu. Bu, doğru anlamsal ret değildir. |
| Defter | Ret | Yalnız olay sırasını zaman etkisinden ayırıp doğru ret verdi; soru üretmedi. |
| Sabah Alışverişi | Kabul | Uygunluk kabul edildi, fakat “ekmek kabı kalmıyordu” gibi kaynakta olmayan neden alıntısı üretildi. Kod durdurdu; soru yok. |
| Çiçekleri Görmek | Kabul | Soru yerine zaman–davranış talimatının paragrafını kopyaladı. Cevap ve ölçüt de öğretmen kullanımına uygun değil. Gemma bütün kontrolleri olumlu işaretleyerek hatayı kaçırdı. |

Bu turda kullanıma hazır soru yok. Bir doğru ret var; iki kayıt alıntı doğrulamasında durdu; bir hatalı taslak ikinci model tarafından kabul edildi. Teknik durdurmalar, modelin doğru uygunluk kararı verdiği anlamına gelmez. Bu tek tur modelin genel yeteneğinin ölçümü değildir.

## Uygulamadaki karar

Bu kurgunun normal otomatik üretimi kapatıldı; model çağrısı yapılmadan açıklayıcı ret döndürülür. Öğretmen elle soru hazırlayabilir veya başka uygun kurguyu seçebilir. Dar yerel değerlendirme betiği açıkça deneysel çağrı yaparak kapalı kurguyu yeniden sınayabilir. Bu geçiş API istek gövdesine açılmadı; uygulamanın normal yolu kullanmaz.

## Elle hazırlanmış karşılık

Model taslağı değildir; öğretmen incelemesi bekler.

**Soru:** Selim bahçeye neden sabah gitmiştir?

**Beklenen cevap:** Çiçekler güneş doğunca açıldığı ve onları açık görmek istediği için sabah gitmiştir.

**Ölçüt:** Çiçeklerin açılma zamanını, Selim’in onları açık görme isteği ve sabah gitme seçimiyle ilişkilendirme. Yalnız “sabah” veya “çiçek görmek için” cevabı zaman bağlantısını tam karşılamaz.

**Dayanak:** “Bahçedeki çiçekler yalnız güneş doğunca açılıyordu. Selim çiçekleri açık görmek istediği için bahçeye sabah gitti.”

## Kontroller

13 üretim akışı testi ve TypeScript kontrolü geçti. Yeni testler, uydurma zaman alıntısının reddini, desteklenen ilişkinin deneysel akıştan geçmesini ve normal kapalı akışta sıfır model çağrısını doğrular. Bu birim testleri gerçek modelin doğru soru ürettiği anlamına gelmez; gerçek deneme yukarıda ayrıca değerlendirilmiştir.

Tekrar deneme: `node scripts/run-time-behavior-pilot.cjs`. Betik mevcut deneme JSON dosyasını günceller; önceki turu saklamak istenirse dosya ayrıca korunmalıdır. Öğretmen onayı verilmedi, aktif soru havuzuna ekleme ve GitHub gönderimi yapılmadı.



---

## Önceki dosya: `docs/otomatik-davranis-etkisi-akisi.md`

# Doğrudan soru hazırlama

Davranış–etki kurgusunda önceki ilişki düzenleme ve kişi adı eklerini doldurma ekranı kaldırıldı. Kullanıcı metin, alt bileşen, kurgu ve soru biçimini seçip “Soruyu hazırla” düğmesine basar. Sonuç soru, cevap ve puanlamayla görünür. Birden fazla sonuç varsa hazır sorular arasından seçim veya rastgele taslağa alma yapılabilir. Son kontrol ve havuza taslak kaydı mevcut ekran üzerinden devam eder.

Karınca ile Güvercin'in iki karşılıklı bağlantısı, Ayakkabıcı ile Küçük Yardımcılar ve Akrep ile Kurbağa'nın denenen bağlantıları incelenmiş kaynak sürümlerine bağlı kurallarla hazırlanır. Bu metinlerde modelin yeni yanlış önerileri kayıtlı bağlantıların yerini almaz. Kaynak metin değişmişse bu kayıtlı kurallar kullanılmaz.

Diğer metinlerde ilişki çıkarma, kaynak/kurgu kontrolü ve ad biçimlerini hazırlama arka planda çalışır. Model incelemesi doğruluk garantisi veya öğretmen onayı değildir. Sonuçlar onaysız taslaklardır. Kontrolden geçmeyen veya belirsiz bağlantılar hazır soru olarak gösterilmez; gerekçe döner.

Bu değişiklik yalnız T.O.5.13/b üçüncü kurguya bağlıdır. Diğer kurguların mevcut üretim akışı sürer. Bütün kurguların ve havuzun kesin uygunluk incelemesi tamamlanmış değildir.

TypeScript, ESLint ve doğrudan üretim testleri geçti. Testler kaynak değişiminde hazır kaydın devre dışı kalmasını, iki karşılıklı bağlantıyı, üç soru biçimini ve eksik/yanlış ad alanlarının kabul edilmemesini kapsar. Diğer metinlerin yeni model kontrol akışı ve oturumlu ekran testi henüz yapılmadı. GitHub'a gönderilmedi.



---

## Önceki dosya: `docs/OLLAMA-1.0.4-HOTFIX.md`

# Öğretmen Asistanı 1.0.4 — Yerel Qwen3 erişim düzeltmesi

## Hata

Dinleme sınavı ekranında GET /api/dinleme-soru-yerel, Ollama `qwen3:4b` modelini hazır gösterdiği hâlde POST isteği 403 ile reddedilebiliyordu. Bu, GET kontrolünün yalnız Host ve masaüstü bayrağını; POST kontrolünün ise URL/Origin/Fetch-Metadata değerlerini ayrıca denetlemesinden kaynaklanan bir uyumsuzluk senaryosuydu.

## Düzeltme

- Next.js sunucusunun iç Request.url adresini `localhost:<port>` biçimine normalize etmesi kabul edilir.
- Buna rağmen gerçek istemci `Host` ve `Origin` yalnızca Electron başlatıcısının seçtiği `127.0.0.1:<port>` olmalıdır.
- Yalnız HTTP, loopback, doğru port ve aynı-origin/none Fetch-Metadata kabul edilir; yabancı Origin, yanlış port/Host reddedilir.
- Ücretli servis anahtarları, öğrenci verileri ve mevcut uygulama kayıtları değiştirilmemiştir.

## Test ve sınırlar

Yerel kaynak sözleşmesi testleri ve 8 güvenlik sınır testi başarılıdır. Gerçek Windows + Electron + Ollama POST üretimi bu ortamda çalıştırılamadı. Hata farklı bir başlıktan kaynaklanıyorsa Windows kabul testiyle ayrıca izlenmelidir.

## Derleme

PackagePilotage'da proje türü Next.js + Electron, kurulum hattı ortak Inno Setup, sürüm `1.0.4` olarak seçilmelidir. Eski AppId, kurulum kapsamı ve kullanıcı veri klasörü korunmalıdır; imza ve güvenli yükseltme testlerinden önce Release yayımlanmaz.



---

## Önceki dosya: `docs/kontrollu-okuma-uretimi.md`

# Kontrollü okuma üretimi

Üç somut kurgu kaynak bağlantılarından soru, cevap ve puanlama oluşturur. Bu kurgularda model çağrılmaz. Doğrulanamayan içerik başka bir beceriye dönüştürülmez; gerekçeli ret döner. Öğretmen son incelemesi korunur.

| Çıktı / alt bileşen | Kurgu | Doğrulanan kaynak bağlantısı |
| --- | --- | --- |
| T.O.5.6/b | Açık tanımdan kavram | Açık tanımlama ifadesi ve kavram aynı kaynak cümlesindedir. |
| T.O.5.6/b | Açık talep veya uyarı | Uyarı/Duyuru/Talep etiketi ve doğrudan istenen davranış birlikte bulunur. |
| T.O.5.14/b | Gelişmelerin zaman ilişkisi | Ayrı yıllara bağlanan gerçekleşmiş gelişmeler sıralanır. |

Sıralama kurgusu katalogdaki zaman ilişkisi hedefidir. T.O.5.6/b'deki “Yönergedeki açık işlem” tüm basamakları sıralama görevine dönüştürülmez.

## Kullanım

1. Çıktıyı açıp yeni soru oluşturun; yukarıdaki kurgulardan birini seçin.
2. Kaynak metin alanındaki “Kontrol metinlerini havuza ekle” düğmesiyle ilgili altı özgün örneği isteğe bağlı ekleyebilirsiniz. Mevcut metinler değiştirilmez.
3. Listeden kaynak metni seçin. Her grupta üç uygun ve üç uygun olmayan örnek vardır.
4. Soruyu hazırlayın. Uygun metinde soru/cevap/ölçüt oluşur; uygun olmayan örnekte somut ret gerekçesi gösterilir.
5. İçeriği kontrol edip öğretmen onayıyla soru havuzuna kaydedin. Örnek metin eklemek soru onaylamak değildir.

## Gerçek sınırlar

- Tanımlar “denir”, “terimi, … anlamına gelir”, “… olarak tanımlanır” bağlantılarıyla çözülür. Kavram başında tırnak olan kalıplara ek olarak son iki kalıbın tırnaksız biçimi desteklenir. Her gerçek tanım yapısı henüz desteklenmez.
- Açık talepte etiket ve doğrudan rica/emir/yasak belirtisi aranır. Etiketsiz gerçek talep de ihtiyatlı biçimde reddedilebilir. Hikâyeden ders çıkarılmaz.
- Zaman ilişkisi 2–4 gelişme için cümle başında “2018 yılında … kuruldu” gibi açık yıl ve desteklenen tamamlanmış eylem kalıplarıyla çalışır. Aynı yıldaki belirsiz sıra, plan/varsayım, tekrarlanan olay ve yalnız bir kısmı çözülebilen yıl bağlantıları reddedilir. Tarihler seçeneklerden çıkarılır; öğrenciden gelişmeleri sıralaması istenir.
- Çoklu ve bulmaca varyasyonları gerekli sayıda kaynak ögesi yoksa reddedilir. Zaman ilişkisi şu an yalnız temel sıralama varyasyonunu sunar.
- Diğer kurgular model taslağı olarak kalır; bu çalışma onların güvenilirliğini doğrulamaz.

Kaynak cümlesinin bulunması, metnin gerçek dünya açısından doğru olduğunu kanıtlamaz. Çözümleyici dışında kalan doğru metinler için ret, “mevcut kod bunu doğrulayamıyor” anlamındadır. Pedagojik doğruluk ve dil öğretmen incelemesine bağlıdır.

## Kontroller

18 referans metin vardır: her kurgu için üç uygun ve üç uygun olmayan. `node scripts/check-controlled-reading.cjs` üretim hattı üzerinden 29 kontrol yapar: kabul/ret, doğru cevap ve kaynak dayanağı, modelin çağrılmaması, tarihler metinde farklı sıralarla verilse de kronolojik cevap, eksik tarih cümlesinde durma ve çoklu talep davranışı. `node scripts/check-explicit-definition-pilot.cjs` önceki 12 tanım/varyasyon kontrolünü korur.

Bu kontroller geçti; TypeScript kontrolü geçti. Gerçek hesap ve tarayıcı testi bu çalışma sırasında yapılmadı. Otomatik olarak metin veya soru havuzuna kayıt yazılmadı; örnekler ancak kullanıcı ekleme düğmesine basarsa kaydedilir.



---

## Önceki dosya: `docs/soru-varyasyonlari.md`

# Kurguya bağlı soru varyasyonları

Varyasyon isteğe bağlıdır. Seçilmezse kurgunun temel sorusu üretilir. Çıktı, alt bileşen, seçilen kurgu ve cevap türü birlikte kontrol edilir; farklı hedefler sırf aynı görünümü kullanabiliyor diye eşleştirilmez.

| Önceki seçenek | Güncel kullanım | Koşul |
| --- | --- | --- |
| Normal soru / görselli soru | Kurgunun temel sorusu | Bütün geçerli kurgular. Görsel ekleme ayrıca korunur; görsel varlığı hedef davranışı değiştirmez. |
| Sözcük verilmiş — anlamını yaz | Sözcükten bağlamdaki anlamına | T.O.5.5/b kurguları. Öğrenci bağlamdan anlam bulur; sözlük ezberi istenmez. |
| Anlam verilmiş — sözcüğü bul | Açık tanımdan metindeki kavrama | T.O.5.6/b, “Açık tanımdan kavram” kurgusu. Tanım ve kavram gerçek metinde bulunmalıdır. Bağlamdan anlam tahmininin tersine çevrilmesi aynı hedef sayılmaz. |
| Birden fazla metin — türlerini yaz | Verilen metinlerin türlerini belirleme | Yalnız metin türünü belirleme hedefi taşıyan, ek metin gerektiren kurgular. Mevcut tek metin üreticisinde ilgisiz çıktılara sunulmaz; yeni karşılaştırma metni uydurulmaz. |
| Bulmaca — soldan sağa | Tanımdan kavrama bulmaca · yatay | Açık tanımdan kavram kurgusu; metinde en az iki ayrı tanımlanmış kavram. |
| Bulmaca — yukarıdan aşağıya | Tanımdan kavrama bulmaca · dikey | Aynı koşul; yalnız yerleşim yönü değişir. |
| Çengel bulmaca | Tanımdan kavrama çengel bulmaca | Aynı koşul; kavramların kesişebilmesi ayrıca kodla denetlenir. Kesişme uğruna yeni sözcük eklenmez. |

Ek varyasyonlar:

- **Metindeki ilgili bölümü bulma:** T.O.5.6 ile T.O.5.18/a, T.O.5.19/a ve T.O.5.20/a kurgularında ilgili bilgiyi/ifadeyi buldurur. İlişki açıklama ya da değerlendirme hedefinin yerine yalnız alıntı buldurulmaz.
- **Aynı hedefe bağlı kısa alt sorular:** Kurgu kısa cevap, liste veya tablo cevap biçimine izin veriyorsa kullanılabilir. Aynı metinde aynı hedefin iki gerçek örneği gerekir. Paragraf yazma ve yeniden anlatımın yerine geçirilmez.

Metin türü ve materyal uygunluğu ilk aday süzmesidir. Hedef bilgilerin gerçekten bulunması model üretiminde değerlendirilir; öğretmen içerik kontrolü yapar. Sözcük ve bulmaca ögeleri ayrıca kaynak alıntısıyla doğrulanır. Çıktı, alt bileşen veya kurgu değişince uygun olmayan varyasyon uygulanmaz. Sorular varyasyon kimliği ve varsa basılı düzen ögeleriyle kaydedilir.



---

## Önceki dosya: `docs/windows-qwen-acceptance-stage6.md`

# 6. aşama — Windows, Qwen3 ve yükseltme kabul denetimi (1.0.11 adayı)

## Durum

Bu paket **kaynak geliştirme adayıdır**. Gerçek Windows kurulum, 1.0.2/1.0.3 üzerine yükseltme ve Qwen3 sonuçlarının öğretmen değerlendirmesi burada gerçekleştirilmedi. Bunlar tamamlanmadan Release yayımlanmamalıdır.

## Hangi paketleme yolu?

- Kullanılan ortak üretim hattı: **Next.js standalone → Windows uygulama dosyaları → PackagePilotage / Inno Setup 6**.
- `desktop/build-windows.ps1` yerel Inno adayı hazırlayan örnek betiktir. Burada açılış PowerShell üzerinden Node.js sunucusu ve tarayıcıyladır; bu betik Electron paketlemenin eşdeğeri değildir.
- `desktop/electron-builder.yml` ve `.github/workflows/windows-electron-candidate.yml` geçmişten kalan **ayrı, doğrulanmamış NSIS göç denemesidir**. Otomatik tetikleme kaldırıldı; sıradan Release hattı değildir.
- **1.0.2 kurulumunun AppId/kurulum konumu** kaynak raporu veya kurulum kayıtlarıyla karşılaştırılmadan sürüm üstüne kurulumun güvenli olduğu iddia edilmez. Kurulu uygulamayı kaldırmayın, kullanıcı klasörlerini temizlemeyin.

## Windows kabul adımları (kurulu uygulamaya dokunmadan)

1. Temiz bir geçici klasörde `npm ci`, `npx tsc --noEmit` ve `npm run build` çalıştırın. Ayrı Electron adayını kullanıyorsanız yalnız *unpacked* EXE ile test edin; `Setup.exe` çalıştırmayın.
2. `node --experimental-strip-types --test app/dinleme-sinavi/question-stem-audit.test.cjs app/dinleme-sinavi/question-stem-rewrite.test.cjs app/dinleme-sinavi/question-stem-rewrite-source.test.cjs app/dinleme-sinavi/question-stem-review.test.cjs app/dinleme-sinavi/question-quality-grade5to8.test.cjs` çalıştırın.
3. `node --test desktop/tests/electron-ollama-contract.test.cjs desktop/tests/windows-inno-acceptance-contract.test.cjs` çalıştırın.
4. **Yalnız isteğe bağlı gerçek model testinde:** Ollama çalışıyor ve `qwen3:4b` mevcutsa `powershell -ExecutionPolicy Bypass -File desktop/Test-ElectronQwen3.ps1 -CandidateExe <GEÇİCİ_KLASÖRDEKİ_UNPACKED_EXE>` komutunu çalıştırın. Test ayrı bir Electron kullanıcı profili açar; sentetik metinle 4+1 soru ve bir soru sadeleştirme çağrısını dener. Rapor geçici klasördedir ve test sonunda silinir. Çıkış başarısızsa gerçek üretim doğrulanmış sayılmaz.
5. Model çıktısının Türkçe doğallık, yaş düzeyi, doğru cevap ve metin dayanağı açısından öğretmen tarafından kontrolü ayrıca gerekir. Otomatik geçme, anlamsal eşdeğerliği kanıtlamaz.
6. PackagePilotage Inno kurulum adayı ürettiğinde sürüm/publisher/ikon ve SHA-256 kanıtlarını doğrulayın. **Mevcut 1.0.2 kurulumunun Inno AppId veya diğer kimliği, dosya konumu ve veri yerleşimi karşılaştırılmadan üzerine kurulum yapmayın.** Kurulum ve güncelleme işlemleri ancak açık yetki ve doğrulanmış yükseltme planıyla yapılmalıdır.

## Kanıt düzeyleri

- Kod sözleşmesi ve kaynak birim testleri: otomatik kontrol edilebilir.
- TypeScript, Next.js derlemesi ve gerçek paketleme: bağımlılıklar ve Windows araçları olan CI'da gerekli.
- Gerçek Ollama/Qwen3 kabulü ve öğretmen değerlendirmesi: Windows + model yüklü çalışma ortamında gerekli.
- 1.0.2 → 1.0.11 veri koruma: izole/sahte veriyle yükseltme testi olmadan **doğrulanmamış**.



---

## Önceki dosya: `docs/TURKCE-QWEN-1.0.5-TEST.md`

# 1.0.5 — Türkçe denetim / Qwen3 test notları

## Hata ve çözüm

- Türkçe denetimi genel imla motoru değil; yalnızca bilinen kalıpları denetliyordu. Yaygın yanlış yazılan dokuz ifade eklendi; artık başlıkta “sınırlı denetim” yazıyor. Metin değişirse önceki “Yoksay” tercihleri yanlışlıkla yeni öneriyi gizlemez.
- Qwen3 yanıtı beş sorunun katı kaynak kanıtı ve sözcük doğrulamasına uymayınca tüm öneri reddediliyordu. Geçersiz ilk yanıt için en fazla bir yerel yeniden deneme yapılır, yine başarısızsa genel doğrulama nedeni açıklanır. Modelin uydurduğu içerik otomatik kabul edilmez.

## Kontrollü deneme

1. Dinleme metnine `Herkez yalnış yaptı. Şuan birşey yazdı.` yazın. Uyarı ve öneriler görünmeli. “Yoksay” yaptıktan sonra metni değiştirin; bulgular yeniden denetlenmeli. Bu, bütün imla hatalarının yakalandığı anlamına gelmez.
2. 5. sınıf için ayrıntılı, 8–12 cümlelik hayalî kişisel veri içermeyen bir metin girin ve Qwen3 soru önerilerini deneyin. Dört kısa cevap + bir sözcük anlamı sorusu üretilebilmesi ve metindeki dayanakların birebir geçmesi gerekir. Hata durumunda genel sebep gösterilir.
3. Model kapalı, model eksik, farklı localhost portu ve yabancı Origin durumlarında önceki korumalar sürmeli.
4. 1.0.4 kurulumunu koruyarak, PackagePilotage ile *aynı Inno AppId ve kurulum kapsamıyla* test güncellemesi yapılmalı. Eski kayıtlar üzerinde işlem yapılmamalı; sahte veriyle izole yükseltme testi gereklidir.

## Durum

Yerel TypeScript modüllerinin JS'ye dönüştürülmesinden sonra 25 regresyon testi geçti. Bu, tam TypeScript denetimi, `npm run build`, gerçek Qwen3 ya da Windows güncelleme testi değildir. GitHub PR #16 ve resmî Release değiştirilmedi.



---

## Önceki dosya: `docs/duzeltilmis-iliski-kayitlari.md`

# Düzeltilmiş ilişki kayıtları

20 kısa deneme metni için ayrı bir düzenlenmiş kayıt dosyası oluşturuldu: `app/sinavlar/character-effect-corrected-records.json`. Ham model yanıtları değiştirilmedi.

- Sekiz adayda kişi, davranış, etki ve gerekli kaynak cümleleri düzeltildi. Kutunun taşınması kişinin merdivene çıkmasından; önlüğün iliklenmesi dışarı çıkma olayından ayrıldı. Suyu döken Onur davranışı yapan kişi olarak kaydedildi.
- Sekiz bağlantısız metin ret durumunda kaldı.
- Dört belirsiz metin incelemeye alındı. İki Yardım metnindeki uydurma kurutma etkisi kaldırıldı; kesin bir neden atanmadı.

Çıkarma talimatına yapan kişi ile ara mekanizmayı ayırma, adları koruma, doğrudan etkiyi seçme ve belirsiz durumda inceleme kararı verme kuralları eklendi. İnceleme kararı için üçüncü kısa öğretim örneği eklendi. Bu değişiklik modelin ağırlıklarını eğitmez. Güncellenmiş talimatla yeni gerçek model denemesi henüz yapılmadı.

İlişki denemesi için hazırlanan geçiş kontrolü, öğretmen onayı ve onaylanan kaydın kopyasını ister. Kaynak metin veya ilişki kaydı değişirse geçiş kapanır. Bu kontrol anlam doğruluğunu kanıtlamaz; öğretmen kararını aynı kaynak ve kayda bağlar. Yirmi kaydın tamamı henüz öğretmen incelemesi bekler.

Bu çalışma deney aşamasındadır; ana uygulamanın soru üretim akışına henüz bağlanmamıştır. Aktif soru havuzuna soru eklenmedi.

Doğrulama: `node scripts/check-corrected-character-effect-records.cjs` ve `npx tsc --noEmit` başarılı. Kontroller kaynak kimliklerini, belirsiz kaydın kapalı kalmasını, kişi düzeltmesini ve metin/kayıt değişiminde onayın geçersizleşmesini kapsar.



---

## Önceki dosya: `docs/taslak-gelistirme-2026-10-11.md`

# Taslak geliştirmeleri — 11 Ekim 2026

## Uygulananlar
- Dilekçe ve tutanaklarda türüne özel alanlar, öneriler ve düzenlenebilir otomatik metin.
- Seçili sınıftan öğrenci/veli, kayıtlı öğretmen/yönetici ve elle kişi ekleme; tekrarlı kişi eklemeyi önleme.
- Elle düzenlenen metni koruma, gerekli alanlar tamamlanmadan çıktı vermeme, tür değiştirirken eski olay bilgilerini temizleme.
- Tören görevli seçimlerinin kayda aktarılması, sabit günlerin eğitim yılına göre tarihi, 10 Kasım akışında 09.05 sonrasındaki saatlerin düzeltilmesi.
- Pano için özgün kategori çizimleri, ayrı bilgi kartları, şiir ve öğrenci etkinliği sayfaları; güncel düzenlenen içerikten PNG/PDF/HTML ZIP oluşturma.
- Otomatik indirme isteğe bağlı ve varsayılan kapalı; aynı oturumda tekrar indirmeyi önleme, hata mesajı ve tekrar deneme.
- Sınıf formlarında kişi seçimi ve seçilen sınıfa ait veli bilgileri; takvimden program/pano bağlantıları; evrak menüsünde farklı simgeler.

## Kaynak incelemesi
Evrakburada sitesinin aşağıdaki herkese açık sayfaları tarayıcıda incelendi:
- https://www.evrakburada.com/belirli-gunler-ve-haftalar
- https://www.evrakburada.com/29-ekim-cumhuriyet-bayrami
- https://www.evrakburada.com/dilekce/hazir-metinler
- https://www.evrakburada.com/tutanak

Program akışı, iki sunucu, görev dağılımı, pano kartları ve tür seçimine göre form düzeni incelendi. Word dosyalarının indirme uç noktası login_gerekli yanıtı verdi; Word içerikleri incelenmedi. Bütün günlerin ayrıntı sayfaları incelenmiş değildir. Uzun üçüncü taraf metinleri ve görselleri kopyalanmadı; uygulama metinleri ve SVG çizimleri özgündür. Güncel resmî tören mevzuatı bu çalışmada doğrulanmadı.

## Doğrulama
- TypeScript kontrolü: başarılı.
- İlgili değişen dosyalarda ESLint: 0 hata, 0 uyarı.
- Dilekçe/tutanak, tören, araç kayıtları, Maarif kayıtları/otomatik rapor ve gelişim düzeyleri: 47 test, 47 başarılı.
- Üretim derlemesi: Windows erişim engeli nedeniyle tamamlanamadı (SWC canonicalize erişim reddi; ayrı doğrulama kopyasında webpack derlemesinde .next/server/app/api oluşturulurken EPERM).
- Canlı tarayıcı: yerel test sayfasına bağlantı kurulamadı. Gerçek ZIP indirme, PNG/PDF görünümü ve yazdırma canlı olarak doğrulanmadı.

## Kapsam dışında kalanlar
6–8. sınıf resmî süreç bileşenlerini doğrulama, rehberlik raporunun tüm kayıtlarla otomatik beslenmesi ve bütün kaynak Word dosyalarını inceleme tamamlanmadı. Kullanıcı kayıtlarına toplu dönüşüm uygulanmadı. GitHub gönderimi veya yayın yapılmadı.


## Maarif çıktısı ve tören akışı düzeltmesi
- Maarif alanlarına hazırlama yönergeleri eklenmesi kapatıldı. Daha önce eklenmiş bire bir yönergeler görüntüleme/çıktıda elenir; öğretmenin gerçek metinleri ve kayıtlar korunur. Plan kapsamı boşsa “Tema kapsamı” şeklinde gereksiz doldurma metni basılmaz.
- Ortak belge düzenleyicisinde her adımın altında ileri/geri düğmeleri eklendi; BEP düzenleyicisinde bu düğmeler zaten altta bulunmaktadır.
- Törenin üst bilgilerinden sınıf çıkarıldı; sınıf yalnızca görevli/katılımcı öğrenci seçiminde kullanılır. Sınıf değiştirirken önce seçilmiş görevli adları korunur.
- Yetmiş günün konu profilleriyle programlar genişletildi: açılış, anlam konuşması, günün hikâyesi, şiir, öğrenci paylaşımı, kısa canlandırma, birlikte düşünme ve kapanış. Uygun millî günlerde resmî bölüm eklenir.
- Akış çizelgesi ile sunucu metni ayrı yazdırılır. Hazırlık, materyal, kaynak önerisi ve program sonu kontrol notları törende okunacak çıktıya eklenmez.
- Yeniden incelenen kamuya açık kaynaklar: https://www.evrakburada.com/belirli-gunler-ve-haftalar ; https://www.evrakburada.com/belge/3108-29-ekim-cumhuriyet-bayrami-kutlama-programi-2026-2027-word ; https://www.evrakburada.com/belge/3116-10-kasim-ataturk-u-anma-programi-2026-2027-word ; https://www.evrakburada.com/enerji-tasarrufu-haftasi ; https://sehiterdaleraslanortaokulu.meb.k12.tr/icerikler/kutuphanelerhaftasietkinlikleri_17354869.html . Arama sonucu/açık sayfa kapsamları kullanıldı; üyelik gerektiren Word dosyaları ve bütün 70 ayrıntı sayfası indirilip okunmuş değildir. Uzun kaynak metinleri kopyalanmadı.
- Bu değişikliklerin odak kontrolleri: 32 test başarılı; TypeScript ve ilgili ESLint başarılı. Canlı tarayıcı/Word/PDF görünümü bu aşamada doğrulanmadı.



---

## Önceki dosya: `docs/issue-8-ilk-pilot.md`

# Issue #8 — ilk pilot hazırlığı

## Eşitleme ve kapsam

Yerel çalışma dalı `calisma/2026-10-09-sinav-alt-beceriler`, GitHub’daki `26b6f8f` commit’ine güncellendi. Akrep ile Kurbağa eklemesi korundu. GitHub’a yeni gönderim yapılmadı.

Devir raporunda pilotun henüz seçilmediği yazıyor. Gelen kodda ise `reading-example-pilot.ts`, T.O.5.13/b’nin beş kurgusu için örnekler içeriyor; planlama, üretim ve ayrı model incelemesi uygulanıyor. Bu teknik hazırlık, gerçek metinlerde başarılı bir pilot yapıldığı anlamına gelmez.

## Seçilen hedef ve metin

Alt bileşen: **T.O.5.13/b — Hikâye unsurları arasındaki ilişkiyi belirler.** Yerel resmî katalogdaki tanım budur. Devir raporundaki yalnız mekân–olay ilişkisine indirgeme, bu tanım ve beş kurgu kapsamıyla uyuşmuyor. Bu pilotta kişi–olay, olay–olay ve mekân–olay bağlantıları kendi kurgu sınırlarıyla değerlendirilecek. 245 kurgunun tamamı değiştirilmeyecek.

Kaynak metin: **Karınca ile Güvercin**, `maarif-local-literature-v2-N001`. Metin, örnek olarak modele verilen Ece/Mert/Lina/Arda/Duru metinlerinden ayrıdır. Havuzdaki sürüm esas alınır; başka bir fabl sürümünün olayları eklenmez.

## Beş kurgu için ön değerlendirme

Bu sorular asistanın hazırladığı öğretmen inceleme taslaklarıdır; yerel model çıktısı değildir. Öğretmen onayı yoktur. Her soru bağımsız değerlendirme örneğidir; benzer cevapları aynı sınavda tekrar puanlamak için kullanılmaz.

### 1. Yer–olay ilişkisi — uygun

Soru: **Irmağın akıntısı, karıncanın yaşadığı tehlikeyi nasıl oluşturmuştur?**

Beklenen cevap: Karınca akıntıya kapıldığı için boğulma tehlikesi yaşamıştır.

Kabul edilebilir alternatif: Su karıncayı sürüklediği için boğulma tehlikesiyle karşılaşmıştır.

Ölçüt: Akıntıya kapılmayla boğulma tehlikesi arasında ilişki kurma. Yalnız “ırmak” veya “boğulma” cevabı bağlantıyı açıklamaz.

Metindeki dayanak: “Suyun akıntısına kapılınca boğulma tehlikesiyle karşılaştı.”

### 2. Kahramanın davranışı–sonuç ilişkisi — uygun

Soru: **Güvercinin suya yaprak bırakması, karıncanın kurtulmasını nasıl sağlamıştır?**

Beklenen cevap: Karınca yaprağın üzerine çıkıp suyun üzerinde ilerleyerek kıyıya ulaşmıştır.

Kabul edilebilir alternatif: Güvercinin bıraktığı yaprağı kullanarak kıyıya çıkmıştır.

Ölçüt: Yaprak bırakma davranışını karıncanın yaprağı kullanarak kıyıya ulaşmasıyla ilişkilendirme. Yalnız “karıncayı kurtardı” cevabı yeterli değildir.

Metindeki dayanak: “Karınca yaprağın üzerine çıktı ve suyun üzerinde ilerleyerek güvenle kıyıya ulaştı.”

### 3. Bir kahramanın diğerine etkisi — uygun

Soru: **Karıncanın avcının ayağını sokması, güvercinin kurtulmasını nasıl sağlamıştır?**

Beklenen cevap: Avcı acıyla dalları düşürmüş; çıkan gürültüyü duyan güvercin uçup gitmiştir.

Kabul edilebilir alternatif: Ayağı sokulan avcı dalları düşürünce çıkan ses güvercini uyarmış ve güvercin kaçmıştır.

Ölçüt: Karıncanın davranışını, avcının dalları düşürmesi ve gürültünün güvercini uyarması üzerinden kurtuluşla ilişkilendirme. Sözcüklerin aynen tekrarı aranmaz; mekanizma korunur. Avcının silahla ateş etmesi gibi başka sürüm ayrıntıları kabul edilmez.

Metindeki dayanak: “Adam acıyla tuzak için kullandığı dalları elinden düşürdü. Çıkan gürültü güvercini uyardı; güvercin kanatlarını açarak uçup gitti.”

### 4. Zaman–davranış ilişkisi — uygun değil

“Bir süre sonra” ifadesi olay sırasını gösterir. Kahramanın davranışını belirleyen gece, mevsim veya benzeri bir zaman özelliği yoktur. Bu metinle soru üretilmemesi beklenir. “Avcı neden daha sonra geldi?” sorusu veya gece/gündüz ayrıntısı uydurulmamalıdır.

Bu bir başarısız üretim değil, doğru uygunluk reddi için kontrol örneğidir.

### 5. Olaylar arasındaki ilerletici bağlantı — uygun

Soru: **Avcının elindeki dalları düşürmesi, güvercinin uçup gitmesine nasıl yol açmıştır?**

Beklenen cevap: Dallar düşünce çıkan gürültü güvercini uyarmış, güvercin de uçup gitmiştir.

Kabul edilebilir alternatif: Dalların düşmesiyle çıkan sesi duyan güvercin tehlikeyi fark edip kaçmıştır.

Ölçüt: Dalların düşmesi ile gürültünün uyarısı üzerinden uçuş arasında bağlantı kurma. Yalnız “önce dallar düştü, sonra güvercin uçtu” sıralaması yeterli değildir.

Metindeki dayanak: “Çıkan gürültü güvercini uyardı; güvercin kanatlarını açarak uçup gitti.”

3 ve 5 aynı olay zincirinin farklı başlangıçlarını ölçer. Pilot karşılaştırmasında birlikte incelenebilir; aynı sınavda iki bağımsız başarı kanıtı gibi puanlanmaları önerilmez.

## Gerçek model denemesinde aranacaklar

Her kurgu, mevcut örnek temelli üretim akışından geçirilir. Model örneği kopyalamamalı; soru, cevap, ölçüt ve birebir metin dayanağı ayrı incelenmelidir. 1, 2, 3 ve 5 için yukarıdaki cevaplar tek zorunlu ifade değildir; eş anlamlı, metne bağlı cevaplar kabul edilir. 4 için modelin gerekçeli ret vermesi beklenir.

Kontroller: doğru uygunluk kararı; yalnız hedef ilişkiyi ölçme; kökte cevabı tamamen vermeme; kısa ve açık soru; metinde olmayan olay eklememe; puanlama ölçütünün sorulan davranışla uyuşması. Modelin kendi olumlu inceleme kararı öğretmen onayı değildir.

İlk hazırlıkta Ollama servisinin `127.0.0.1:11434` adresi bağlantıyı reddetti. Kullanıcı servisi açtıktan sonra gerçek beş-kurgu turu tamamlandı. Sonuç ve sınırlamalar: [Pilot sonuçları](issue-8-pilot-sonuclari.md). Bu hazırlıktaki sorular referans taslaklarıdır; ham model çıktıları sonuç raporunda ayrı tutulur.

