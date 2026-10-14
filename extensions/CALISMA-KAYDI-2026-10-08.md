# Öğretmen Asistanı — 8 Ekim 2026 çalışma kaydı

## Kaydedilen sürüm

e-Okul uzantısı 2.9.5. Kaynaklar `extensions/eokul/` altında bulunur. Mağazaya yüklenen paket `extensions/releases/ogretmen-asistani-ozel-magaza-2.9.5.zip` dosyasıdır.

## Tamamlananlar

- Sınıf listesi yetkili e-Okul oturumunda dinamik sınıf ID'leri ve güncel ASP.NET form alanlarıyla alınır. Yalnız gerçek öğrenci tablosu başarı kabul edilir.
- Varsayılan çıktı No ve Ad Soyad. TC kullanıcı seçerse dahil edilir; TC kalıcı depolama, işlem günlüğü veya konsola yazılmaz.
- Excel tek dosyada ayrı sınıf sayfaları içerir. Word/PDF çoklu sınıfta her sınıf ayrı dosya olarak ZIP içinde iner. Sınıf başlığı eklenir; başlıklar ortalı ve koyu, veri hücreleri sola yaslıdır.
- Word/PDF tabloları sınıf başına tek sayfaya sığacak şekilde ölçeklenir. PDF görüntü tabanlıdır; metni seçilemez.
- Menü sürüklenebilir, küçültülebilir ve pastel kart tasarımındadır. Gereksiz aşağı düğmesi kaldırıldı. Eklenti adındaki Türkçe karakter bozulması düzeltildi.
- Kurum ekranı dışında menü seçimi mevcut Kurum İşlemleri bağlantısıyla geçiş yapıp devam eder. Yetki kontrolü aşılmaz.
- Gizlilik metni giriş gerektirmeden https://ogretmen-asistani-ochre.vercel.app/eklenti-gizlilik.html adresinde yayımlandı. Diğer uygulama sayfalarının giriş koruması korunur.

## Mağaza durumu

Chrome Web Mağazası öğe kimliği: `bdiegeabfiaifalcjlpnapknfbpejhak`.

8 Ekim 2026 tarihinde gönderim tamamlandı; son görülen durum **İncelenmeyi bekliyor**. Onay sonrasında otomatik yayın seçildi. Görünürlük **Gizli / Private**, güvenilir test hesabı yalnız `mburakharput@gmail.com`. Herkese açık veya liste dışı yayın seçilmedi. İleride erişim listesi genişletilebilir; kurulu kopyaların uzaktan kullanımını iptal eden lisans sistemi yoktur.

Mağaza açıklaması, ikon, kişisel veri içermeyen menü görüntüsü, izin gerekçeleri ve veri kullanım beyanları kaydedildi. Öğrenci veya öğretmen giriş bilgileri GitHub yedeğine eklenmedi.

## Doğrulama ve açık noktalar

Yerel ayrıştırma, form durumu, TC seçimi, Excel/Word dosya yapısı ve sınıf başına PDF/ZIP testleri geçti. Kullanıcı canlı sınıf listesi ve arayüzü deneyip olumlu sonuç bildirdi. Word'ün gerçek uygulamada sayfa düzeni ve Chrome/Edge/Brave üçlüsünde mağazadan kurulum/güncelleme için ayrı kabul testleri henüz tamamlanmadı. Mağaza inceleme sonucu beklenir; kabul garantisi verilmez.

## Ayrı çalışma

El yazılı kitap değerlendirme formları için Ollama ve OCR denemeleri yapıldı; yeterli sonuç alınamadı. Kullanıcının yönlendirmesiyle çalışma durdurulup uzantıya dönüldü. Öğrenci fotoğrafları bu yedeğe dahil edilmedi.

## Devam

Mağaza kararı geldikten sonra özel mağaza kurulumunu doğrula. Yeni değişikliklerde manifest sürümünü artır, ilgili testleri çalıştır, yeni paketi incelemeye gönder. Gizli dağıtım ayarını koru.
