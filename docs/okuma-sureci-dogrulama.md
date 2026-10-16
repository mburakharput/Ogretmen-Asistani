# T.O.5.1 / T.O.5.3 doğrulama

- `check-reading-process-questions.cjs`: 57 metin, 1.140 eşleşme ve 1.458 aday; tek metin, gereken kısa görev koşulları, puan toplamı, kayıt sonrası metaveri, sınav kapsamı, ortak metin ve görünmeyen hikâye bölümü kontrolleri geçti. Önceki 2.020 adaylık sürümdeki gereksiz ikinci metinler, yapay dönem duyuruları ve ek bağlantılar kaldırıldı. Yalnız konu adını değiştirerek tekrarlanan erişim/not alma soruları azaltıldı.
- `check-recorded-reading-only.cjs`: 480 farklı kurgu isteği, yeni/eksik kayıt ve çoklu adaylarda model bağlantısı yok.
- Menü ve T.O.5.6 kontrolleri geçti. Üretim derlemesi başarılı.
- `exam-question-scope.test.ts`, `question-task-adaptation.test.ts`, `question-pool-targets.test.ts` birlikte çalıştırıldığında 4 başarılı, 6 başarısız test var. Aynı üç üretim modülünün Git HEAD sürümleriyle karşılaştırmalı koşuda aynı 6 hata tekrarlandı. Eski katalog/uyarlama beklentileri bu görev kapsamında değiştirilmedi. Bu rapor bütün depo testlerinin başarılı olduğu anlamına gelmez.

Sorular öğretmen onayı bekler. Kaynak metin değişince önceki kayıt yeni sürüme otomatik taşınmaz. Görüş ve seçim soruları tek metin üzerinden doğrudan açılır. Süre, erişim veya sonradan kullanma koşulu gereken sorularda yalnız ilgili kısa koşul korunur. Olmayan dönem bilgisi veya ek açıklama bağlantısı için soru zorlanmaz; ek bilgi/materyal gereksinimi ayrıca gösterilir.

## T.O.5.4 eklemesi — 16 Ekim 2026

- 57 kaynak × 15 kurgu = 855 karar. 325 hazır eşleşmede 350 aday; 25 eşleşmede birden fazla aday. 416 eşleşme uygun değil, görsel gerektiren 114 eşleşme ek materyal bekliyor.
- `check-reading-prediction.cjs`: bütün adaylarda menü, puanlama, kaynak, yalnız başlık/başlangıç uyarıcısı, kayıt ve sınav kapsamı doğrulandı. Elle seçim, normal seçim ve rastgele seçimde aynı metnin devamını açan uyumsuz sorular birlikte alınamıyor.
- Önceki T.O.5.1 / T.O.5.3 kayıtlarının sürümü korundu. Tahmin soruları kendi inceleme sürümünü kullanıyor.
- Önceki soru, menü, sıfır model bağlantısı, dil gerileme ve kapsam kontrolleri geçti. Rastgele seçim ve sayfa yerleşimi için mevcut 13 test geçti. TypeScript kontrolü ve üretim derlemesi geçti.
- Değişen dosyaların lint kontrolünde `ExamBuilder.tsx` içindeki önceden var olan üç effect hatası ve bir kullanılmayan içe aktarma uyarısı sürüyor. Aynı hatalar Git HEAD içeriğine uygulanan kontrolle de doğrulandı; yeni seçim işlevinde lint hatası yok.
- Son toplu soru dili incelemesi bütün çıktılar tamamlandıktan sonra yapılacak. Bu kayıtlar öğretmen onayı veya öğrenciyle geçerlik çalışması yapıldığı anlamına gelmez.

## T.O.5.5 eklemesi — 16 Ekim 2026

- 57 kaynak × üç alt bileşen × beş kurgu = 855 karar. 150 hazır eşleşmede 209 aday; 59 eşleşmede birden fazla hedef söz var. 472 eşleşme uygun değil, 233 eşleşme gerçek kaynak/yardım ve ilk tahmin kaydı bekliyor.
- `check-reading-vocabulary.cjs` bütün adaylarda anlam–ipucu ayrımını, puanlamayı, gerçek kaynak dayanaklarını, kayıt/sınav kapsamını, değişen/yeni metin engelini ve c bileşeninin eksik kaynak durumunu doğruladı. Sığ/sığmamış ayrımı, olumsuz deyim, açık tanım notu, deyim olmayan değişim fiili, bağlamı yetersiz sözcüklerin elenmesi ayrıca kontrol edildi.
- T.O.5.5 kendi inceleme sürümünü kullanır; önceki çıktı kayıtlarının sürümleri değişmedi. Normal yazılıya uygun bir kurgu olsa bile kontrollü kayıttan gelen sorunun kaynak paketi değiştirilirse yeni sınavda kullanılamaz. Tarihî sınav okuma davranışı korunur.
- Önceki okuma süreci, tahmin, menü, otomatik önizleme, sıfır model bağlantısı, kapsam ve dil gerileme kontrolleri geçti. Değişen dört uygulama dosyası lint ve TypeScript kontrolünden geçti.
- Son toplu dil/öğretmen incelemesi bekliyor; soru hazırlamak öğrencinin bilinmeyen sözcükten tahmin sürecini gerçekleştirdiği veya öğrenciyle geçerlik çalışması yapıldığı anlamına gelmez.

## T.O.5.5/b toplu söz varlığı — 16 Ekim 2026

- Kullanıcı isteğiyle b alt bileşeninin beş öğretmen kurgusu değiştirildi. 57 metnin söz varlığı listesindeki 337 sözcük, 516 alternatif grup sorusunda kapsanıyor. Her soru 4–5 öge içeriyor; her doğru karşılık 2 puan.
- `check-vocabulary-groups.cjs`: bütün sözcüklerin anlamdan sözcüğe, sözcükten anlama ve yatay/dikey biçimlerde kapsandığı; kesişen karelerde bütün ögelerin yerleştiği; Türkçe harfler, düzeltme işareti, öğrenci/cevap görünümü ve eşit puanlama doğrulandı. Sözcük listesi değişirse b kayıtları kapanıyor; diğer çıktıların kaydı korunuyor.
- Kesişen gruplara yerleştirilemeyen gaga, iz, göç ve ordu diğer dört biçimde sorulabilir. Gerçek yerleştirme başarısızlığı gizlenmedi veya yeni sözcük uydurulmadı.
- Eski şiir anlamları için kaynaklar ve bütün anlam karşılıkları `soz-varligi-grup-calismalari.md` içinde. Anlamdan sözcük bulma, bilinmeyen sözcüğün anlamını tahmin etme süreciyle aynı kanıt olarak sunulmaz.
- Güncellenen T.O.5.5 kontrolü, önceki çıktı/menü/sıfır model bağlantısı kontrolleri ve TypeScript/lint kontrolleri geçti. Son toplu dil incelemesi yine bekliyor.
# 16 Ekim — Söz varlığında açık cevap ve doğru çıktı

Anlamdan sözcük bulma / sözcükten bağlam anlamı yazma grupları T.O.5.20/b'ye taşındı. T.O.5.5/b, gerçek bağlam ipuçlarıyla anlam tahminine ayrıldı; önceki grup kayıtlarının sürümü yeni görevlere uygun sayılmaz. 57 metnin 337 liste sözcüğü korunur. 516 grup/bulmaca adayına, metindeki kullanımları incelenmiş 75 açık cevap adayı eklendi. Toplam 591 aday, 88 hazır kurgu eşleşmesi ve 197 inceleme bekleyen eşleşme vardır. Hazır kaydı olmayan alan uygun değil diye kapatılmaz, inceleme bekler. Öğretmen onayı verilmedi.

Kontrol: açık cevaplar doğru çıktı/bileşenle menüden açılır; soru kayıtları sınav kapsamına uyar; sözcük listesi/metin değişirse hazır grup kapanır; öğrenci görünümünde cevap anahtarı bulunmaz; eski kayıt yeni incelemenin yerine geçmez. Yan/mecaz örneklerinde iki yön, gerçek atasözünde iki yön ve aynı metindeki çoklu kullanım ayrı ayrı denetlendi.

