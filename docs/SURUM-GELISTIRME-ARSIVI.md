# Sürüm ve düzeltme geçmişi (birleştirilmiş)

> Bunlar tamamlanmış veya tarihsel geliştirme kayıtlarının birebir metinleridir. Güncel özellik/CI kanıtı değildir.


---

## Önceki dosya: `DUZELTME-1.0.11-QWEN3-SORU-URETIMI.md`

# Öğretmen Asistanı 1.0.11 — Yerel Qwen3 soru üretimi düzeltmesi

## Hata
Windows uygulamasında Qwen3 4B yaklaşık beş dakika çalıştıktan sonra beşinci sorunun kaynak kanıtını birebir kopyalamadığı için beş sorunun tamamı reddediliyordu.

## Değişiklikler
- Yalnızca beşinci **sözcük anlamı sorusu** için, dört farklı sözcük ve anlamları doğrulandıktan sonra kanıt cümlesi doğrudan kaynak metinden seçilir. Modelin yazdığı cümleye güvenilmez. Kaynakta bulunmayan sözcükler, hatalı kısa cevap dayanakları ve eksik alanlar yine reddedilir.
- Her Qwen3 çağrısının 120 saniyelik bağımsız zaman aşımı yerine iki denemeyi kapsayan toplam **150 saniyelik** sınır ve deneme başına sınır tanımlandı. Üretilen token hedefi 2800'den 2000'e, bağlam 8192'den 6144'e indirildi.
- Başarısızlık mesajı belirsiz iki deneme ifadesi yerine sonuç nedenini ve çevrimdışı taslak seçeneğini gösterir.
- Kaynak doğrulama regresyon testleri eklendi.

## Sınırlar
Bu değişiklik yerel Qwen3 4B'nin her metinden beş nitelikli soru üretmesini garanti etmez. Modelin dört kısa cevaplı sorusu ve sözcükleri kaynakla doğrulanmaya devam eder. Kullanıcı bilgisayarındaki Ollama/Windows uçtan uca kabul testi yapılmadı. Dağıtım veya kurulu uygulamada değişiklik yapılmadı.



---

## Önceki dosya: `DUZELTME-1.0.11-TEST-KOMUTU-7.md`

# 1.0.11 — PackagePilotage test komutu 7 düzeltmesi

- Kaynak: `app/dinleme-sinavi/QuestionStemAssistant.tsx`.
- Hata: `react-hooks/set-state-in-effect` — `useEffect` içinde eşzamanlı çoklu React state güncellemesi.
- Çözüm: Soru, cevap, kanıt, kaynak metin veya sınıf değişince React `key` ile yeni inceleme oturumu oluşturulur. Bileşen değişirken eski Qwen3 yanıtını engelleyen request token cleanup ile geçersizleşir.
- Öğretmen onayı, cevap ve kaynak denetimleri korunmuştur.
- Tarihsel test dosyası sadeleştirmede kaldırıldı; ilgili davranış artık mevcut ESLint ve `question-quality-grade5to8.test.cjs` kontrolleriyle izleniyor.
- Bu düzeltme **PackagePilotage'ın Python dosyalarını değiştirmez**. Kurulu uygulamayı etkilemez.
- Kullanıcının makinesinde tüm 10 testin ve gerçek Windows derlemesinin geçmesi ayrıca doğrulanmalıdır.



---

## Önceki dosya: `DUZELTME-1.0.12-ASAMA-GECISLERINDE-VERI-KORUMA.md`

# 1.0.12 — Dinleme sınavı aşama geçişlerinde veri koruma

- 1→2→3→4 ve geri dönüşlerde metin, sorular, cevaplar, kaynak dayanakları, başlık, sınıf, ses ve kâğıt tercihleri aynı tarayıcı oturumunda korunur.
- 1/2. aşamadaki güncel form `sessionStorage` içine otomatik kaydedilir; 3. aşamaya geçerken ayrıca eşzamanlı olarak kaydedilir.
- Taslaklarım ve arşivden açıkça getirilen çalışmalar, önceki geçici oturumun üzerine bilinçli olarak geçer.
- Metni elle değiştirmek artık mevcut soruları silmez; kaynak dayanaklarını tekrar kontrol etme uyarısı gösterilir.
- 1. aşamada mevcut soru varsa **Soruları düzenlemeye dön** düğmesi çıkar. Yeni soru üretim komutları ise kullanıcı tarafından bilinçli olarak seçilirse mevcut listeyi değiştirebilir.
- Kâğıt tercihleri (sınıf, şablon, boş/kişisel, QR, tek yüz) oturum boyunca korunur.
- Bu otomatik kayıt kalıcı dosya/arşiv değildir; farklı tarayıcı/cihazda açılmaz. Uzun vadeli kullanım için Taslaklarım'a kaydedin.
- Kullanıcı verileri GitHub'a ya da sunucuya gönderilmez; kurulu uygulama dosyaları değiştirilmez.
- Testler: oturum parse testleri (5), statik navigasyon sözleşmeleri (3), Electron ve Inno sözleşmeleri (10). Tam Windows/Next.js derlemesi burada doğrulanmamıştır.



---

## Önceki dosya: `DUZELTME-1.0.18-MENU-IKON-BOYUTU.md`

# Öğretmen Asistanı 1.0.18 — Windows sol menü ve simge boyutu düzeltmesi

## Bildirilen sorun
1.0.17 Windows kurulumu ana sayfayı açsa da sol menüden herhangi bir bölüme geçişte mavi kitap SVG'si aşırı büyüyerek içeriği kaplıyor.

## Değişiklikler
- AppIcon için `width` ve `height` özellikleri, Tailwind utility sınıfları olmasa dahi geçerli olacak şekilde doğrudan SVG'ye eklendi.
- Sol menü bağlantılarında Next.js istemci geçişi yerine tam sayfa geçişi kullanıldı; her bölüm yüklenirken Next.js CSS dosyaları yeniden alınır.
- Masaüstü kenar çubuğu ve SVG'ler için temel boyut/layout koruyucuları `globals.css` içinde eklendi.
- Var olan kaynak kodu, dinleme sınavı özellikleri, Inno Setup kurulum kimliği ve yerel kullanıcı verileri değiştirilmedi.

## Doğrulama sınırı
Bu testler kaynak sözleşmelerini kontrol eder. Kurulu Windows sürümünde gerçek menü geçişi, CSS kaynaklarının HTTP durumları ve ekran görüntüleri ayrıca doğrulanmalıdır. Yanlış paketleme veya bozuk Next.js statik dosyaları varsa yalnızca simge sınırlandırması temel nedeni çözmez.



---

## Önceki dosya: `EXAMCENTER-TYPESCRIPT-DUZELTME.md`

# ExamCenter TypeScript derleme engeli düzeltmesi — 8 Kasım 2026

## Sorun
`app/sinavlar/ExamCenter.tsx` içindeki `setPendingListeningImport(false)` çağrıları, ilgili React state setter'ı kaldırıldıktan sonra dosyada kalmıştı. `pendingListeningImport` değeri `useSyncExternalStore` ile okunuyordu, fakat abonelik `() => () => {}` olduğundan depolamadaki değişiklikler abonelere duyurulmuyordu.

## Düzeltme
- İki tanımsız setter çağrısı kaldırıldı.
- `useSyncExternalStore` için sabit abonelik, güvenli oturum depolaması snapshot'ı ve değişiklik bildirim olayı eklendi.
- Soru havuzuna aktarma, arşive kaydetme ve önizleme sırasında aktarma anahtarı silindiğinde aboneler bilgilendiriliyor.
- `sessionStorage` veri anahtarı ve kullanıcı veri biçimi değiştirilmedi.

## Doğrulama
- Kaynak üzerinde tanımsız `setPendingListeningImport` referansı kalmadı.
- TSX sözdizimi TypeScript `transpileModule` ile denetlendi.
- ZIP bütünlük testi ve kaynak SHA-256 listesi yeniden üretildi.

**Sınır:** `transpileModule` tam TypeScript tip denetimi değildir. PackagePilotage'da `npm ci` ve `npx tsc --noEmit` tekrar çalıştırılmalı. Ardından Electron/NSIS derlemesine geçilmeli. GitHub PR ve Release değiştirilmedi.



---

## Önceki dosya: `GELISTIRME-1.0.13-COKLU-SINIF-KAGITLARI.md`

# 1.0.13 — Dinleme sınavında çoklu sınıf çıktı alma

- Kâğıt tercihlerinde aynı sınıf düzeyindeki Türkçe şubeleri çoklu seçilir. Başlangıçtaki sınıf ilk seçili sınıftır.
- Ön izleme sınıflar arasında geçiş yapabilir; her sınıf için farklı sınıf adı ve o sınıfa ait öğrenci listesi kullanılır.
- Her sınıf için ayrı A4 PDF, seçili sınıfların tümünü ayrı PDF dosyalarıyla tek ZIP içinde indirme seçeneği vardır.
- Öğrencili kâğıtlarda her sınıfa ait öğrenciler kendi sınıflarının PDF'sinde yer alır.
- Önceki tek sınıf tercihleri geriye uyumlu okunur. Sınavın sınıf düzeyini değiştiren şubeler kabul edilmez.
- PDF'ler mevcut ExamPaper renderer kullanılarak tarayıcı tarafında hazırlanır; kullanıcı isteği olmadan indirme başlatılmaz.
- Not: PDF üretimi çok sayıda öğrenci varsa belleği zorlayabilir. Resmî yayın için Windows üzerinde A4 ve toplu ZIP görsel kontrolleri gerekir.
- Inno Setup kurulum kimliği ve veri yolu değiştirilmedi. Tam TypeScript ve Windows testi bu ortamda doğrulanmadı.



---

## Önceki dosya: `GELISTIRME-1.0.14-BASKI-KALITESI-SINAV-BILGILERI.md`

# Öğretmen Asistanı 1.0.14 – PDF baskı kalitesi ve sınav bilgileri

- Dinleme sınavı 3. Kâğıt tercihleri ekranına sınav tarihi, dönem ve sınav numarası eklendi.
- Seçimler oturumda saklanır; eski tek/çok sınıflı taslaklar bugünün tarihi, 1. dönem ve 1. sınav varsayılanlarıyla açılır.
- Geçerli takvim tarihi zorunludur (örneğin 2026-02-29 reddedilir).
- Seçilen sınıfların tümünde aynı tarih/dönem/numara kullanılır; yalnızca sınıf ve öğrenci listesi değişir.
- Görsel tabanlı otomatik PDF/ZIP çıktısı 192 DPI (2x) yerine yaklaşık 300 DPI (3.125x) olarak üretilir. Bu, yazıları baskıda keskinleştirir; PDF hâlâ görsel tabanlıdır.
- Seçilebilir/vektörel metin PDF için tarayıcı/Windows yazdırma ekranından “PDF olarak kaydet” kullanılabilir. Bu yolun otomatik çoklu sınıf ZIP çıktısıyla aynı olduğu iddia edilmez.
- Yüksek çözünürlük daha büyük PDF ve daha yüksek bellek tüketimi oluşturabilir.
- Next.js -> Electron Builder -> ortak Inno Setup hattı korunmuştur. NSIS otomatik dağıtım için kullanılmaz.
- Gerçek Windows yazdırma ve tam TypeScript/ESLint doğrulaması gereklidir.



---

## Önceki dosya: `GELISTIRME-1.0.15-ONIZLEME-YAZDIRMA-ESITLEME.md`

# 1.0.15 — Dinleme sınavı yazdırma / PDF görünüm eşitlemesi

- `app/sinavlar/exam-paper.css`: dinleme sınavı için gri yönerge bandı, soru numarası etiketi ve cevap çizgileri hem ekranda hem baskıda aynı ortak CSS kurallarını kullanır.
- `print-color-adjust: exact` ve `-webkit-print-color-adjust: exact` öğelere uygulanır; tarayıcının arka plan renklerini iptal etmesi azaltılır.
- A4 sayfa ölçüleri sabit tutulur; sorular ve cevap alanları gereksiz şekilde bölünmez.
- Yeni regresyon testi ortak görsel kuralların korunmasını kontrol eder.

**Sınır:** Otomatik tekli PDF ve sınıf ZIP dosyaları 300 DPI görsel tabanlıdır. Yazdır → PDF olarak kaydet metin tabanlı olabilir. Tarayıcı/yazıcı ayarları ve fontların yüklenmesi baskıda yine fark yaratabilir. Windows Chromium baskısında ekran/PDF görsel karşılaştırması ayrıca yapılmalıdır.

**Uygulama:** PackagePilotage ortak Next.js → Electron Builder → Inno Setup hattı ve mevcut kurulum kimliği korunur. Kurulu uygulamaya veya kullanıcı verilerine dokunulmadı.



---

## Önceki dosya: `GELISTIRME-1.0.16-CEVAP-CIZGILERI-VEKTOR-DUZELTMESI.md`

# Öğretmen Asistanı 1.0.16 — Dinleme cevap çizgileri

- Sorun: Chromium, `border-bottom: dotted` ile çizilen çizgileri PDF yazdırmada uzun, kalın kesiklere dönüştürüyordu. Önceki renk eşitlemesi bunu çözmüyordu.
- Çözüm: Dinleme sınavı cevap çizgileri, ekran ön izlemesinde ve yazdırmada aynı SVG vektör çizgisiyle çizilir; CSS sınırı dinleme kâğıdında kapalıdır. Diğer sınav şablonları korunur.
- CSS ve SVG fiziksel görüntüleri Chromium PDF motorunda henüz görsel olarak karşılaştırılmadı; gerçek Windows baskısı kontrol edilmelidir.
- Mevcut Inno Setup kurulum kimliği ve çoklu sınıf PDF/ZIP akışı değiştirilmedi.



---

## Önceki dosya: `GELISTIRME-1.0.17-SORU-KALINLIGI.md`

# 1.0.17 — Dinleme sorularında isteğe bağlı kalın soru kökü

- Dinleme sınavı > 2. Sorular: her soru için **Kalın (B) — Soru cümlesini kâğıtta kalın yaz** seçeneği.
- Kalınlık taslak JSON'unda `questionBold` isteğe bağlı boolean olarak tutulur; eski taslaklar normal ağırlıkta açılır.
- Soruların aktarıldığı A4 ön izlemede, yazdırmada, tek PDF'de ve çoklu sınıf ZIP/PDF üretiminde yalnız soru cümlesi kalın olur; soru numarası ve puan alanı ayrı tutulur.
- Doğru cevaplar, kanıt metni ve diğer soru tipleri değiştirilmez.
- Mevcut Windows kurulumuna/dosyalarına dokunulmadı; 1.0.17 kaynak geliştirme adayıdır.
- Testler: 14/14 kaynak/sözleşme testi başarılı. Tam Next.js/TypeScript ve Windows derlemesi bu ortamda doğrulanamadı.



---

## Önceki dosya: `GELISTIRME-1.0.19-IMZALI-MANIFEST-ADINDAN-GUNCELLEME.md`

# Öğretmen Asistanı — imzalı manifestteki EXE adına göre güncelleme

## Değişiklik

Güncelleyici artık sabit `OgretmenAsistani-<version>-Setup-x64.exe` dosyasını aramaz. İmzalı manifestin `name` alanını **ancak Ed25519 imzası doğrulandıktan sonra** kullanır. Yayın deposu `mburakharput/uygulama-guncellemeleri`; uygulama kimliği `OgretmenAsistani` ve `OgretmenAsistani-v<version>` etiketi aynen korunmuştur. Yayın manifesti adlandırması `OgretmenAsistani-<version>-manifest.json` ve `.sig` olarak korunur.

- `desktop/electron/update-security.cjs`: imza, şema/kimlik/sürüm/etiket, güvenli tek EXE adı, birebir tek GitHub asset, boyut ve SHA-256 doğrulaması.
- `desktop/electron/update-preload.cjs` ve `desktop/electron/main.cjs`: yalnız uygulamanın kendi Electron penceresinden çağrılabilen kontrol/indirme IPC'si, kurulum için **ayrı açık onay**.
- `app/ayarlar/UpdateCheck.tsx`: doğrudan doğrulanmamış URL'ye yönlendirme yerine güvenli masaüstü güncelleme butonları.
- `desktop/electron-builder.yml`: yeni masaüstü modüllerinin EXE'ye paketlenmesi.
- `desktop/tests/signed-update-manifest.test.cjs`: aynı sürümde iki ayrı ad, imza/SHA/boyut/path/etiket/çift dosya sınamaları.

## Zorunlu güven anahtarı — yayın öncesi engel

**GÖNDERİLEN 1.0.19 KAYNAK PAKETİNDE ÖNCEKİ GÜVENİLİR ED25519 AÇIK ANAHTARI BULUNMUYOR.** Önceki sürümün imzalı manifest ve imzası bir açık anahtar türetmeye yetmez. Güven zincirini kırmamak için yeni anahtar üretilmedi, GitHub'dan anahtar indirilmedi.

Önceki sürümde güvenildiği bağımsız olarak doğrulanan **yalnız açık PEM anahtarı** `desktop/electron/update-trust.cjs` içindeki `trustedPublicKeyPem` değerine yerleştirilmelidir. Özel anahtar kaynaklara, dağıtıma veya CI'ya eklenmez. Bu adım yapılmadığı sürece güncelleyici **güvenli biçimde reddeder**. Tek başına bu ZIP bir üretime hazır imzalı güncelleme sürümü değildir.

## Test

`node --test desktop/tests/*.test.cjs`

Masaüstü sözleşme testleri: 29/29 geçti (Node ortamında). Gerçek Windows / Electron / imzalı yayın / kurulum akışı henüz sınanmadı.

## Güvenlik notları

Dosya `name` alanı yalnız güvenli, göreli yolsuz ve tek `.exe` adı olmalıdır. Dosya manifestteki adla GitHub yayın varlığı üzerinde **bir kez** eşleşmelidir; benzer/versiyon türetilmiş ad kullanılmaz. İndirmeden sonra boyut ve SHA-256 doğrulanmadan dosya hedefe aktarılmaz ve kurulum onayı sunulmaz. Hedefte aynı isimde dosya varsa üzerine sessizce yazılmaz. Mevcut uygulama profil, öğretmen kayıtları ve yedeklerine dokunulmaz.



---

## Önceki dosya: `GELISTIRME-1.0.19-VOXCPM2-PILOT.md`

# 1.0.19 — VoxCPM2 yerel seslendirme pilotu

Bu, kurulum ve ses kalitesi açısından **deneysel ve tercihe bağlı** bir eklentidir. Mevcut tarayıcı seslendirmesi, Azure nöral MP3 ve Qwen3 soru üretimi değiştirilmedi. Öğretmen Asistanı uygulaması VoxCPM2 modelini veya Python'u kendi installer'ıyla dağıtmaz.

## Ön koşullar

- Proje: https://github.com/alexturkey/voxcpm2-turkce-ses-tasarimi (kaynak Apache-2.0; model ve motor bağımlılık lisanslarını ayrıca doğrulayın).
- Windows 10/11, uyumlu ekran kartı, Python 3.10–3.13, yaklaşık 3,7 GB ilk indirme. NVIDIA 4 GB+ VRAM tercih edilir; Vulkan deneyseldir.
- Resmî proje talimatlarına göre **ayrı klasöre** kurulum yapın. Varsayılan öğretmen verilerine dokunmayın. Kurulu programa otomatik müdahale yoktur.
- Aşağıdaki Windows ortam değişkenleri **Öğretmen Asistanı başlatılmadan önce** tanımlanmış olmalı. Yolları gerçek kurulum yerinize göre düzenleyin:

```powershell
$env:TEACHER_VOX_PROJECT_DIR = 'C:\vox-src\voxcpm2-turkce-ses-tasarimi'
$env:TEACHER_VOX_PYTHON = 'C:\vox-src\voxcpm2-turkce-ses-tasarimi\.venv\Scripts\python.exe'
$env:TEACHER_VOX_FFMPEG = 'C:\ffmpeg\bin\ffmpeg.exe' # isteğe bağlı: MP3
```

Bu değişkenler yalnız bu PowerShell oturumundaki alt süreçlere aktarılır. Kısayoldan başlatılan uygulama önceki oturumun değişkenlerini görmeyebilir; testte aynı PowerShell oturumundan başlatın. Kişisel sesler veya motor kurulumları dağıtım ZIP'ine eklenmez.

## Kullanım ve kabul

1. Dinleme sınavı metni alanına 20–12000 karakterlik Türkçe metin girin. Sayıları yazıyla ifade edin.
2. Yerel VoxCPM2 (deneysel) bölümünden `Belgesel Hanım`, `Çekici Spiker`, `Tok Anlatıcı` seslerini aynı kısa metinle ayrı ayrı üretin.
3. WAV dosyasını dinleyin. MP3 ancak FFmpeg yolu tanımlıysa etkinleşir.
4. Cümle arası duraklama değişince yeni çıktı isteyin; indirme ve iptal işlemlerini sınayın.
5. Uzun (3–4 dakika) metinde bölüm bölüm akıcılığı, özel isimleri, ses tutarlılığını ve süreyi öğretmen olarak değerlendirin. Üretim süresi ekran kartına göre ciddi biçimde değişebilir.
6. Model bulunamazsa pilotun kullanılamadığı belirtilmeli; mevcut seslendirme bozulmamalıdır.

**Sınırlamalar:** Bu ilk pilot, VoxCPM2'yi mevcut hız/perde/telaffuz denetimleriyle henüz eşitlemez. Üstteki cümle duraklaması kullanılır; hız ve perde kontrolleri mevcut Azure/tarayıcı sesleri için geçerlidir. Sadece lokal WAV/MP3 gönderimi, senkron tam çıktı ve iptal vardır; cümle bazlı ilerleme yayınlanmaz. Tam Next.js derlemesi ve gerçek Windows/GPU kabul testi henüz yapılmadı. Veri kaynağı kullanıcı metnidir; ses üretimi sırasında yerel Python sürecine geçici bir dosya olarak aktarılır, işlem sonunda silinir.

## Paketleme

Next.js → Electron Builder masaüstü hazırlığı → ortak Inno Setup 6 kurulum hattı korunur. NSIS ana paketleme yöntemi değildir. Uygulamanın `tr.ogretmenasistani.desktop` kimliği ve mevcut Inno Setup kimliği değişmez.



---

## Önceki dosya: `GELISTIRME-1.0.3-NOTLARI.md`

# Öğretmen Asistanı 1.0.3 — Kaynak geliştirme adayı

Önceki kurulu sürüm: 1.0.2 (kullanıcı tarafından doğrulanmış temiz kurulum).

## Düzenlemeler
- Yeni özgün marka simgesi PNG ve çok çözünürlüklü Windows ICO olarak eklendi.
- Electron NSIS ve Inno Setup kurulum simgeleri, Windows kısayolu ve Next.js favicon ayarları güncellendi.
- Dinleme sınavında TXT, DOCX, seçilebilir metin içeren PDF ve MD sürükle-bırak ve şık dosya seçimi eklendi.
- JSON taslak içe aktarma ayrı düğme olarak korundu, **Taslaklarım** üst alana taşındı.
- Dosya boyutu, metin uzunluğu, seçilemeyen PDF metni ve mevcut çalışmayı değiştirmeden önce onay kontrolleri eklendi.

## Yayın kısıtları
- Paketlenmiş 1.0.3 henüz gerçek Windows ortamında derlenmedi ve yükseltme testi yapılmadı.
- Electron/NSIS kurulum kimliği `tr.ogretmenasistani.desktop` korundu.
- PackagePilotage ile paketlenecekse teknoloji Electron/NSIS olarak seçilmeli; 1.0.2 kurulum kimliği ve veri diziniyle eşleşme doğrulanmalıdır.
- Uygulama sürümü 1.0.3 olarak tanımlandı; 1.0.3 yayımlanmadan güncelleme manifesti imzalanmamalı.
- İmza anahtarı, kişisel veriler veya öğrenci dosyaları bu arşive konulmadı.

## Desteklenmeyenler
Eski Word `.doc`, taranmış görsel PDF'ler, OCR ve OCR'sız resim dosyaları doğrudan metne çevrilmez. Eski DOC dosyalarını DOCX, taranmış PDF'leri OCR'dan geçirilmiş metin olarak hazırlayın.



---

## Önceki dosya: `GELISTIRME-ADAYI-DOGRULAMA.md`

# Öğretmen Asistanı 1.0.1 — geliştirme adayı (8 Kasım 2026)

Bu paket, 8 Kasım tarihli temiz birleştirilmiş kaynağın üzerinde **yalnızca geliştirme adayı** olarak hazırlanmıştır. GitHub PR #16 ve `master` bu işlemde değiştirilmemiştir.

## Düzeltilen entegrasyon uyumsuzluğu

- Electron başlatıcısı yerel Next.js sunucusunu rastgele boş bir portta açıyordu; Ollama soru oluşturma API'si yalnız `127.0.0.1:38117` portuna izin veriyordu.
- Electron artık `TEACHER_DESKTOP_LOCAL_AI=1` ve `TEACHER_DESKTOP_LOCAL_AI_HOST=127.0.0.1:<seçilen-port>` değişkenlerini yalnız kendi başlattığı sunucu işlemine aktarır.
- API, sabit portlu eski PowerShell başlatıcısını desteklemeye devam eder; Electron için başlatıcı tarafından verilen portu tam olarak doğrular.
- Yerel port, kötü niyetli Origin, farklı Host ve beklenmeyen bağlantı durumu için regresyon senaryoları eklendi.

## Yapılan kontroller ve sınırlar

- ZIP, 58+ JSON dosyası ve JavaScript sözdizimi statik olarak kontrol edildi.
- `npm ci --offline` önbellekte bulunmayan paket nedeniyle tamamlanmadı; normal `npm ci` de mevcut ortamda npm hatasıyla durdu.
- **TypeScript, ESLint, Next.js üretim derlemesi, Electron/NSIS Windows kurulum derlemesi, 1.0.0→1.0.1 yükseltme testi, gerçek qwen3:4b testi ve imza doğrulaması henüz yapılmadı.**
- Bu ZIP kurulabilir EXE veya yayın onayı değildir. Canlı 1.0.0 kurulumu / öğrenci verileri / yedekler değiştirilmedi.
- Yeni kod PR üzerinden inceleme ve CI'ya aktarılmadan resmî yayın yapılmamalıdır.

## Windows üzerinde sonraki doğrulama

1. Node.js 24 kurulu, yalıtılmış geliştirme klasöründe `npm ci`.
2. `npx tsc --noEmit`; `npm run lint`; `.github/workflows/teacher-checks.yml` içindeki `tsx --test ...` regresyon komutu; `npm run build`.
3. Electron/NSIS ile test adayı oluştur. Eski sürüme dokunmadan ilk açılış, giriş ekranı, Ollama bağlantısı ve beş soru üretimi kontrol et.
4. Yayınlanmış eski 1.0.0 kurulumunu **yalnızca geçici Windows runner/VM üzerinde**, sahte kayıtlarla kur ve yeni sürüme yükseltme testi yap.
5. Tek kurulum kaydı, saklanan sahte veriler, kısayollar, SHA-256 ve eski 1.0.0'a güven zinciriyle uyumlu Ed25519 manifest imzasını doğrula.
6. Bütün kanıtlar tamamlanmadan `master` birleştirmesi veya Release yayını yapma.



---

## Önceki dosya: `GELISTIRME-ADAYI-SONRAKI-TEST-RAPORU.md`

# Öğretmen Asistanı 1.0.1 — kabul testi geliştirme raporu

**Kaynak:** 8 Kasım 2026 yerel birleştirilmiş geliştirme adayı; GitHub PR #16 ana SHA `f980c6b2eb86dea38972bef9412607ae27b61e85`. Yerel kaynak düzenlemeleri GitHub'a gönderilmedi.

## Yeni değişiklikler

- `desktop/electron/main.cjs`: isteğe bağlı `--ollama-smoke-test`; yalnızca geçici Electron profili üzerinden çalışan ayrı kabul süreci; dinamik port, model erişimi ve Türkçe 4+1 soru yapısı denetimi; kişisel metin veya yanıtlar diske yazılmıyor.
- `desktop/Test-ElectronQwen3.ps1`: yalnızca **kurulmamış/açılmış Electron uygulaması EXE** üzerinde Windows ve Ollama kabul testini başlatır. `Setup` EXE'sini ve standart kurulum dizinlerinden çalıştırmayı reddeder.
- `desktop/tests/electron-ollama-contract.test.cjs`: port, origin ve sürüm tutarlılığının kaynak sözleşmesi için dört bağımsız Node.js regresyon testi.
- `.github/workflows/teacher-checks.yml`: yeni kaynak sözleşmesi testlerini CI regresyonuna ekler.
- `.github/workflows/windows-electron-candidate.yml` ve `.github/workflows/windows-upgrade-verification.yml`: Next.js'in güncelleme ekranına gömülen sürümün 1.0.1 olmasını sağlar.
- `desktop/build-windows.ps1`: Inno adayında da sürüm etiketini 1.0.1'e hizalar; eski 1.0.0 üzerine kurulum engeli **kaldırılmadı**.
- `docs/listening-local-ollama.md`: yeni test açıklaması.

## Gerçekten çalıştırılan doğrulamalar

- `node --test desktop/tests/electron-ollama-contract.test.cjs`: **4/4 başarılı** (kaynak sözleşmesi statik regresyonları; gerçek model testi değil).
- `node --check desktop/electron/main.cjs`: **başarılı**.
- `node --check desktop/tests/electron-ollama-contract.test.cjs`: **başarılı**.
- ZIP CRC ve dosya SHA-256 kontrolleri: paket hazırlama sırasında yapılır.

## Başarı kanıtı olmayan kontroller

- `npm ci --offline`: eksik `zod-validation-error` paketi nedeniyle başarısız.
- Normal `npm ci`: bu ortamda npm araç hatası (`Exit handler never called!`).
- TypeScript, ESLint, Next.js üretim derlemesi, gerçek Windows NSIS paketi ve 1.0.0 üzerine yükseltme: **bu aday için çalıştırılmadı**.
- Gerçek `qwen3:4b` modeliyle Windows Electron denemesi ve soru kalitesi: **çalıştırılmadı**.
- İmza, SHA-256 kurulum dosyası doğrulaması ve Release: **yapılmadı**.

## Yayın kararı

**YAYIN ENGELLİ.** Dosyalar önce PR ile gözden geçirilip CI'da doğrulanmalı, sonrasında izole Windows üzerinde gerçek model kabul testi ve 1.0.0→1.0.1 güvenli yükseltme testi başarıyla tamamlanmalıdır. 1.0.0 kurulumuna veya kişisel verilere dokunulmadı.

## 8 Kasım 2026 — güvenli test raporu iyileştirmesi

- Test raporu dosya adı sabit olmaktan çıkarıldı; PowerShell betiği her test için benzersiz geçici JSON yolu üretir.
- Electron kabul modunda yalnızca geçici klasör altındaki rapor yolunu kabul eden kontrol eklendi.
- Windows yükseltme CI smoke testinin de aynı benzersiz rapor mekanizmasını kullanması sağlandı.
- `node --test desktop/tests/electron-ollama-contract.test.cjs`: **5/5 geçti**.
- `node --check desktop/electron/main.cjs`: **başarılı**.
- Bu kontroller statiktir; gerçek Windows EXE, Ollama ve yükseltme kabul testleri değildir.
- Paket hâlâ GitHub'a gönderilmemiştir ve yayın için hazır kabul edilmemelidir.

