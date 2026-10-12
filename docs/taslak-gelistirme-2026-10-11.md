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
