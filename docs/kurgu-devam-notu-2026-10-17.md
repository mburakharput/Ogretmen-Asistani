# Devam notu — 17 Ekim 2026

## Son düzeltme — Çocuk Duaları çıkarıldı

Kullanıcı Çocuk Dualarını kaldırıp daha yüksek edebî değer taşıyan örnekler seçilmesini istedi. Hazırlanmış seçkilerden ve güncel soru veri kümelerinden ilgili kimlik çıkarıldı; yerine Karacaoğlanın Çıktım Yücesine Seyran Eyledim şiirinden ilk iki dörtlük eklendi. Kaynak ASBÜ Dünya Şiir Günü 2020/2021, 163. Koşma, basılı s.30/PDF s.67. Doğa imgeleriyle hüzün ve insan–çevre ilişkisi seçim gerekçesidir. Metindeki alem, pare, siyeci gibi kaynak yazımları korunur; anlamı doğrulanmayan siyeci sorulmaz.

Sekiz dizenin her biri 11 hece; altı sözcük hedefi var. Hazır yapı ve sözcük grupları yeniden üretildi. Toplam 66 metin/11 şiir; K04 388 sözcük hedefi/590 sunum alternatifi. Güncel beş yeni seçkinin tamamı iki kıtadır. [Güncel kaynaklı seçkiler](hece-siiri-yeni-seckiler-2026-10-17.md).

Önceden kaydedilmiş Çocuk Duaları da mevcut hesap yükleme/kaydetme düzeltmesinde yalnız `hece-poetry-2026-10-17-cocuk-dualari` kimliği üzerinden çıkarılır. Aynı adlı bağımsız kişisel metin silinmez. Soru ve sınavların kendi kaynak görüntüleri korunur. Tek/son metin çıkarılınca boşalan havuzun da kaydedilmesini sağlayan uzunluk kontrolü eklendi. Kullanıcı yenileme sonrası yeni seçkiyi hazır metin ekleme düğmesiyle kaydedebilir. Kontrol: şiir ölçüsü/kıta, 198 yapı API isteği, 590 sözcük grubu ve 66 API isteği, eski kayıt kaldırma, kişisel aynı adlı kaydı ve soru/sınavları koruma, tekrarlı düzeltmenin etkisizliği geçti. TypeScript ve ESLint geçti.

## Son durum — beş yeni hece şiiri seçkisi

Kullanıcının ortaokula uygun, en az iki kıtalık hece şiiri örnekleri isteğiyle beş yeni kaynak seçkisi eklendi. Nasihat/Karacaoğlan 2 kıta–11 hece; Lisan/Ziya Gökalp 2–7; Çocuk Duaları/Ziya Gökalp 3–5; Yeşil Başlı Gövel Ördek/Karacaoğlan 2–8; İlim İlim Bilmektir/Yunus Emre 2–7. Her dizenin hecesi ayrı sayıldı, tüm yeni dizeler kendi seçkisinin ölçüsüyle tutarlı. Dizeler ölçüye göre yeniden yazılmadı; tek kaynak varyantı kullanıldı. Farklı sürümler, MEB kopyalarındaki kendin/kendini veya ekmektir/emektir gibi aktarım farkları birleştirilmedi.

Kaynaklar web üzerinden okundu; URL, yayıncı, seçilen bölüm, sözcük karşılıkları, tür/sınıf ve sınırlılıklar kaydedildi. Yeni seçkilerin tamamı en az iki kıta; mevcut tek kıtalık kısa folklor kayıtları ve kişisel başlıklar değiştirilmedi. Ayrı hece şiiri kategorisi açılmadı; subtype Şiir. Yeni dosya `hece-poetry-texts.json`, oluşturucu `scripts/prepare-hece-poems.cjs`; [kaynaklı seçki raporu](hece-siiri-yeni-seckiler-2026-10-17.md).

Havuz 66 metin/11 şiir oldu. Yeni beş metin metin havuzunda eksik hazır metinler düğmesiyle kaydedilir; mevcut 61 kayda dokunulmaz. T.O.5.17/a yapı kayıtları 11 şiirde hazır, 55 düzyazı uygun değil. T.O.5.20/b/K04 grupları yeni 27 sözcükle 66 metinde 387 hedef/585 sunum alternatifi oldu; veri v2. Yeni metinlerin diğer çıktıları kendiliğinden hazır sayılmadı. T.O.5.15 ve T.O.5.6 yeni beşinde inceleme bekler.

Yeni kaynaklar sabit içerik hashleriyle doğrulanır. Önceki 61 kaynak için testler kendi incelenmiş kaynak kimliklerini esas alır; yeni metinlerin otomatik hazır olmaması ayrıca sınanır. `scripts/check-hece-poems.cjs`, şiir yapısında 11 ekran/198 gerçek API, sözcüklerde 585 grup/66 gerçek API ve önceki doğrudan bilgi, anahtar kelime, söz varlığı, özetleme, bölüm geçişi regresyonları geçti. TypeScript ve değişen kaynak dosyasının ESLint kontrolü geçti. Canlı tarayıcı etkileşimi denenmedi.

Sonraki içerik işi T.O.5.18/a–b düşünceyi geliştirme yolları ve katkılarıdır. Yeni şiirlerin diğer uygun kurguları da daha sonra tek tek incelenecek; hazır soru sayısı bütün kapsamın tamamlandığı anlamına gelmez.

## Son durum — T.O.5.17/a şiirin biçim özellikleri

Yazılıya uygun kalan kapsamlar önceliğiyle T.O.5.17/a işlendi. Resmî a/b kapsamı, açıklaması, onaylı kurgu ve altı şiirin kaynak/hazırlanış notları okundu. Altı mevcut şiir seçkisinde kaynakta görünen dize ve dörtlük düzeni için birer bütün yapı sorusu; 55 düzyazıda gerekçeli tür kapsamı kararı var. B koşullu ve ordinaryPaperQuestionEligible:false; bu koşul değiştirilmedi.

Soruda verilen bölümün dize/dörtlük sayısı ile her dörtlüğün ilk/son dizesi istenir. Seçki sayıları: S001 8/2, S002 12/3, N007 8/2, S003–S005 4/1. Tam eserin biçimi, hece sayısı ve uyak türü istenmez. İşaretlenen doğru sınırlar da kabul edilir. Yalnız sayım ve sınır belirleme aynı bütün yapı hedefinin alt maddeleridir, yapay bağımsız aday sayısı çıkarılmadı. Son onay öğretmene ait.

Veri `reviewed-poetry-structure-data.json`; oluşturucu `scripts/build-reviewed-poetry-structure.cjs`; kontrol `scripts/check-poetry-structure.cjs`. Kaynak türü ayrıca sabitlenir; şiir/düzyazı türü değişikliği yeniden inceleme gerektirir. Doğru kaynakla gerekçeli tür uygunsuzluğu “başarısız analiz” diye gösterilmez. Yeni metin bekler. [Bütün sorular ve kapsam kararları](TO517a-siir-bicimi-soru-cevap-2026-10-17.md).

Doğrulama: altı aday/ekran sunumu, 55 olumsuz kapsam kararı, 183 gerçek API isteği (koşullu B için 61 ret dahil), sıfır model/ağ çağrısı. Kaynak/sınıf/tür/başlık/katalog, onaysız kayıt ve tekrar hedef korumaları geçti. 551 sözcük grubu ve bölüm akışı regresyonları, TypeScript, ESLint ve 220 sayfalı üretim derlemesi geçti. Canlı tarayıcı etkileşimi denenmedi.

Sonraki yazılıya uygun kapsam T.O.5.18/a–b: düşünceyi geliştirme yolunu belirleme ve anlatıma katkısını açıklama. Bilgilendirici kaynaklar tek tek, bütün gerçek yöntem/örnekler ve farklı uygun soru biçimleriyle incelenmeli; olmayan yöntem eklenmemeli.

## Son durum — bütün hazır kurgularda soru biçimi incelemesi

Kullanıcı mevcut 14 kurgunun farklı soru biçimlerinin incelenmesini, sözcük–anlam sorularında en az dört sözcük olmasını istedi. Açık ek yanıtı: bu şart deyim/atasözlerine uygulanmaz; tek deyim sorulabilir. [14 kurgu incelemesi](hazir-kurgular-soru-bicimi-incelemesi-2026-10-17.md) her kurgu için uygun biçimleri, komşu beceriye kayan biçimleri ve uygulama sınırlarını ayrı kaydeder. Sırf kelime değiştirme, sabit uzunluk farkı veya öğrenciye hedef cevabı hazır verme yeni biçim sayılmadı. Her kurguya zorla ikinci aday eklenmedi.

T.O.5.15/b için öğrencinin kendi seçimine ek olarak hazır verilen uygun anahtar kelimelerin temsil ilişkisini açıklama biçimi 61 kaynağa eklendi. Kendi seçim/sağlanan kelime/A seçimi aynı hedef grubu; aynı sınava birlikte alınmaz. Anahtar kelime veri sürümü v2, toplam 183 sunum alternatifi.

Eski söz varlığı grupları güncel 61 kaynakla ve söz varlığı notlarıyla yeniden doğrulandı. Kullanıcının açık isteği doğrultusunda T.O.5.20/b/K04 “Sözcüklerin metindeki anlamlarıyla yazılı çalışma” uygulama kurgusu eklendi; resmî MEB bileşeni eklenmedi. Anlam ilişkisini açıklayan K01 ile bu temel açık cevap çalışması ayrıdır; T.O.5.5 anlam tahmini/sözlük kontrolü yapılmış sayılmaz. Katalog v07ye yükseltildi ve mevcut içerik kararlarının katalog bağları kaynak/karar gövdeleri korunarak taşındı. K03teki tek deyim ve iki soru yönü korunuyor.

61 kaynakta 360 söz varlığı hedefi 551 alternatif grupta: sözcükten anlama, anlamdan sözcüğe, yatay, dikey ve doğrulanmış kesişen bulmaca. Her soruda en az dört farklı sözcük; her doğru iki puan. Bunlar 551 bağımsız bilgi değil aynı listelerin farklı sunumlarıdır. Aynı listenin grupları/yönleri aynı sınava birlikte alınmaz. Yeni kaynak inceleme bekler; kaynak gövdesi veya söz varlığı notu değişince kayıt kapanır. Öğrenci çıktısında cevaplar gizlidir. [Sözcükler ve biçimler](soz-varligi-dort-sozcuklu-bicimler-2026-10-17.md).

Oluşturucular: `scripts/build-reviewed-word-groups.cjs`, `scripts/extend-reviewed-question-forms.cjs`; kontroller: `scripts/check-reviewed-word-groups.cjs`, güncellenen `scripts/check-reading-keywords.cjs`. Ortak kayıt katmanı açık satır/bulmaca düzenini, hedef sayısını, kaynak ifadeleri, not listesini, puanları ve kesişmeyi doğrular. Diğer yazılıya uygun çıktıların tamamlanması işi sürüyor.

Doğrulama: 551 grubun soru modeli ve öğrenci çıktısı, 61 menü sunumu/gerçek API isteği geçti. Dört farklı hedef şartı (üç hedef veya aynı hedef tekrarı reddi), söz varlığı listesi değişikliği, başlık/sınıf/kaynak korumaları, bulmaca cevabı tahrifi ve alternatiflerin birlikte seçilmemesi denetlendi. Anahtar kelimelerde 183 aday/244 API; önceki doğrudan bilgi 142 kontrol/184 API, söz varlığı, okuma/yazma özeti ve bölüm akışı regresyonları geçti. TypeScript, ESLint ve 220 sayfalı üretim derlemesi geçti. Canlı tarayıcı etkileşim kontrolü yapılmadı.

## Son durum — T.O.5.16/b bölüm bağlantıları

Öncelik çıktı numarası sırası değil, yazılı senaryosunda kullanılabilecek kapsamların tamamlanmasıdır. T.O.5.16 resmî a/b kapsamı ve katalog incelendi. A/K01 koşullu ve ordinaryPaperQuestionEligible:false; bu onay değiştirilmedi, hazır yazılı sorusu eklenmedi. B/K01 yazılıya uygundur: 61 metin incelendi, 55 metinde 56 soru, altı kısa/eksik şiir seçkisinde gerekçeli kapsam kararı kaydedildi. Bu sayı T.O.5.16'nın her iki bileşeni tamamlandı anlamına gelmez.

Sorular bölümün sonraki bölümü nasıl hazırladığını veya geliştirdiğini sorgular; yalnız kronolojik olay sırası ya da tek bir davranışın etkisiyle yetinmez. Her paragraf ana bölüm sayılmadı; zorunlu üç bölüm uygulanmadı. Arı metninde farklı iki geçiş ayrı hedef olarak korundu. Aynı hedef kopyası sınavda tekrar sayılır, farklı geçişler birlikte kullanılabilir. Karakter iddiası gerçek olay yapılmadı; efsane/bilimsel koşullar korunuyor. Kaynak değişirse inceleme yenilenir; öğretmen onayı otomatik verilmez.

Veri `reviewed-reading-flow-data.json`, içerik planı `scripts/reading-flow-plans.cjs`, oluşturucu `scripts/build-reviewed-reading-flow.cjs`, kontrol `scripts/check-reading-flow.cjs`. Kontrol: 56 aday, altı olumsuz karar, 55 ekran gösterimi, 183 gerçek API isteği (koşullu A için 61 ret dahil), sıfır model/ağ çağrısı. Canlı tarayıcı etkileşimi denenmedi. [Soru, cevap ve kapsam kararları](TO516b-bolum-gecisleri-soru-cevap-2026-10-17.md).

Sonraki kapsam seçilirken onaylı katalogda ordinaryPaperQuestionEligible ve materyal koşulları kontrol edilmeli. Yazılıya uygun kalan okuma/yazma görevleri öncelikli; süreç, sözlü uygulama ve ek materyal gerektiren işler sonraya bırakılacak.

## Son durum — T.O.5.15 anahtar kelimeler

61 kaynak için temel içeriği temsil eden kavramlar ve metinle bağları ayrı ayrı incelendi. A/K01 anahtar kelime seçimi, B/K01 temsil ilişkisini açıklama için 122 alternatif görev hazırlandı. Her kaynakta tek bütün metin hedefi vardır; keyfî kelime listeleri bağımsız sorular diye çoğaltılmadı. Tematik söz varlığı listesinden otomatik aktarım yapılmadı. Kısa şiirlerde yalnız verilen seçki esas alındı; belirsiz kişi/sonuç tamamlanmadı. Yeni metinler ve gövdesi değişmiş kaynaklar inceleme bekler.

B tek başına açılabilsin diye öğrencinin kendi kelimelerini de yazması istenir; yalnız içerikle kurduğu bağ puanlanır. Örnek kelimeler kapalı doğru listesi değildir; aynen metinde geçmeleri veya sabit sayıda olmaları gerekmez. A/B aynı metin hedefini paylaşır, aynı sınavda birlikte seçilmez. Öğretmen onayı bekleyen kayıtlar kurguya tıklanınca soru ve cevaplarıyla açılır; model çağrılmaz.

Veri: `reviewed-reading-keyword-data.json`; kaynak planı: `scripts/reading-keyword-plans.cjs`; oluşturucu: `scripts/build-reviewed-reading-keywords.cjs`; kontrol: `scripts/check-reading-keywords.cjs`. 61 kaynak, 122 aday, 122 ekran sunumu ve 244 gerçek API isteği geçti; kaynak/sınıf/başlık/katalog/biçim/onay/tekrar korumaları denetlendi. Okuma-yazma özetleme ve söz varlığı regresyonları, TypeScript ve değişen çalışma zamanı dosyasının ESLint denetimi geçti. Gerçek tarayıcı etkileşimi denenmedi. [Bütün örnek cevap ve ölçütler](TO515-anahtar-kelimeler-soru-cevap-2026-10-17.md).

Diğer okuma/yazma bileşenleri tamamlanmış sayılmaz. Sonraki kapsam T.O.5.16 ana bölümler ve bölümler arasındaki akıştır; her metnin türüne ve mevcut yapısına göre incelenecek, zorunlu üç bölüm varsayılmayacak.

## Son durum — T.Y.5.10 yazılı özetleme

Resmî a/b/c ifadeleri ve açıklaması okundu; üç onaylı yazma kurgusu 61 metin için değerlendirildi. 55 metinde 165 yazma basamağı alternatifi; altı mevcut kısa/eksik şiir seçkisinde 18 gerekçeli olumsuz karar var. Bu, yeni 165 bağımsız bilgi değildir: mevcut metin çözümlemesi okuma özetlemesiyle ortaktır. Hazırlık planı, bilgi seçiminin kendi cümleleriyle açıklaması ve yazılı özet için ayrı soru/ölçütler düzenlendi. Üçünün cevap biçimi onaylı kataloğa göre paragraftır; hazırlık planı bitmiş özet sayılmaz.

Okuma/yazma özeti aynı kaynakta ortak değerlendirme grubunu paylaşır. Altı alternatiften birden fazlası aynı sınavda seçilmez; ortak kanıt iki başarı sayılmaz. Aynı kaynağın bağımsız söz varlığı sorusu kullanılabilir. Önceki okuma kayıtları ve cevap biçimleri korunuyor. Yazma taslaklarında çıktı katalogdan alınarak T.Y.5.10 olarak kaydediliyor; eski okuma önekine bağımlı kod giderildi. Ortak hazırlama işlevindeki beceri kontrolü de katalog kimliğine bağlandı. Onay bölümü artık seçilen yazma çıktısının bileşenlerini gösterir; okuma sayacını yazma diye sunmaz.

Kontrol: 61 kaynak, 165 aday, 18 olumsuz karar, 165 ekran gösterimi, 366 gerçek API isteği ve 165 ortak hazırlama işlevi çağrısı. Model/ağ çağrısı yok. T.Y. kodu, yanlış beceri reddi, paragraf biçimi, sınıf/kaynak/sürüm, öğretmen onayı, sınav uygunluğu ve okuma–yazma tekrarları denetlendi. Kaynak: `reviewed-writing-summary-data.json`; oluşturucu: `scripts/build-reviewed-writing-summaries.cjs`; kontrol: `scripts/check-writing-summaries.cjs`. [Bütün sorular ve kararlar](TY510-yazili-ozetleme-soru-cevap-2026-10-17.md).

Diğer okuma/yazma bileşenleri tamamlandı sayılmaz. Sonraki içerik işi T.O.5.15 anahtar kelimeler ve bunların metni temsil etme gerekçeleridir.

## Son durum — T.O.5.21 özetleme

Üç özetleme kurgusu bütün 61 metinde incelendi. 55 metinde a/K01, b/K01 ve c/K01 için toplam 165 taslak; altı kısa şiir seçkisinde 18 gerekçeli olumsuz kurgu kararı var. Olumsuzluk şiir türüne genel yasak değil, mevcut kısa/eksik seçkinin özetleme koşullarına ilişkindir. Özet hazırlığındaki temel olay/bilgiler, örnek ayrıntı seçimi ve kendi sözleriyle örnek özet ayrı kaydedildi. Bir bütün metin için bir özet hedefi vardır; keyfî uzunluk seçenekleri bağımsız hedef diye çoğaltılmadı.

A/B madde listesi, C paragraf olarak açılır. Menü ve gerçek istek işleyicisindeki kısa cevap zorlaması giderildi. Birden fazla içerik veri kümesi kendi kaynak ve katalog sürümüyle denetlenir. Aynı metnin A/B/C kayıtları ortak özetleme grubundadır; aynı sınavda birlikte seçilmez. Özel adlar/terimler/kısa temel sözler korunabilir; örnek cevap tek doğru metin veya zorunlu kelime sayısı değildir. Sorular son öğretmen onayı bekler.

Doğrulama: 61 kaynak, 165 aday, 18 olumsuz kurgu kararı, 165 ekran sunumu, 366 gerçek API isteği; model/ağ çağrısı yok. Biçim ve kaynak korumaları, örneklerin kaynaktan kısa olması, karakter iddiası/efsane/bilimsel koşulların korunmasına ilişkin regresyonlar ve özetleme grubunun tekrar sayılması denetlendi. Veri `reviewed-reading-summary-data.json`, içerik planı `scripts/reading-summary-plans.cjs`, kontrol `scripts/check-reading-summaries.cjs`. [Bütün soru, örnek cevap ve kararlar](TO521-ozetleme-soru-cevap-2026-10-17.md).

T.O.5.6/b ve söz varlığı kayıtları korunuyor. Diğer okuma/yazma bileşenleri sırada; özetleme yazma kapsamı T.Y.5.10 için aynı kanıtı iki kez saymadan ayrıca incelenmeli.

## Son durum — T.O.5.20/b/K01 bütün havuz taraması

K01de kalan 40 metin incelendi. 30 metne 31 soru eklendi; 10 metinde bağımsız uygun hedef doğrulanmadığı gerekçesi kaydedildi. K01in toplamı 51 metinde 56 sorudur. Bütün–parça, malzeme–ürün, topluluk–birey, genel–özel anlam, yakınlık/karşıtlık ve bağlama göre farklı anlamlar metindeki gerçek kullanımlar üzerinden soruluyor. Bir metinde birden fazla ayrı ilişki varsa hepsi korunuyor. Olumsuzluk ekleri zıt anlam sayılmıyor; eş seslilik için metinde olmayan ikinci anlam üretilmiyor. Sahtekârların iddiaları, gerçekleşmemiş ziyaret seçeneği ve tren için uygulanamayan plan gerçek olay gibi anahtarlanmıyor.

Tek metne bağlı üç söz varlığı kurgusunun 61 metindeki taraması tamamlandı: a/K01 67 soru; b/K01 56 soru; b/K03 66 alternatif. Toplam 189 seçenektir. Başvuru kaynağı gerektiren b/K02 bu çalışmanın dışında ve tamamlanmış değil. Diğer okuma/yazma bileşenleri sırada; sonraki içerik işi özetleme kapsamını incelemektir. Veri sürümü reviewed-literacy-v4-2026-10-17. İçerik taslaklarının son onayı öğretmene aittir.

Doğrulama: 61 kaynak, 189 aday, 45 olumsuz kapsam kararı, 138 ekran sunumu, 244 gerçek API isteği; sıfır model/ağ çağrısı. Kaynak gövdesi değişirse olumlu ve olumsuz kararlar birlikte geçersizleşir; yeni metin henüz incelenmedi durumunda kalır. [Güncel bütün sorular ve kararlar](TO520-kapsam-kararlari-soru-cevap-2026-10-17.md). Yeni içerik planı `scripts/review-vocabulary-relations-rest.cjs` içindedir.

## Son durum — T.O.5.20/b/K03 bütün havuz taraması

Kalıplaşmış sözlerin bağlam anlamı kurgusu bütün 61 metinde incelendi: 26 metinde 33 hedef söz için 66 alternatif, 35 metinde bu kurgu için gerekçeli olumsuz kapsam kararı var. Bunlar öğretmen onayı bekleyen taslaklardır. Olumsuz karar, metnin diğer söz varlığı veya söz sanatı hedeflerini reddetmez. Gerçek hareket, tek sözcük anlamı, özgün şiirsel imge ve kalıplaşmış dolaylı anlam ayrıldı. Örneğin gerçek geçit açma, bir olaya sebep olma diye; fablın gerçek ayağa kalkması, ayaklanma diye sorulmaz.

Güncel söz varlığı toplamı 158 seçenek: a/K01 67, b/K01 25, b/K03 66. B/K01in kalan metinleri sırada; B/K02 gerçek başvuru kaynağı gerektirir. Diğer okuma ve yazma bileşenleri tamamlandı sayılmaz. Veri sürümü reviewed-literacy-v3-2026-10-17.

Olumsuz kapsam kaydı çalışma zamanında aday içeremez ve gerekçesiz olamaz. Kaynak değişirse uygun değil kararı da geçersizleşip yeniden inceleme gerektirir. Yeni metin inceleme bekler. Kontrol: 61 kaynak, 158 aday, 35 olumsuz karar, 108 ekran sunumu, 204 gerçek API isteği; sıfır model/ağ çağrısı. [Güncel sorular ve kapsam kararları](TO520-kapsam-kararlari-soru-cevap-2026-10-17.md).

## Son genişletme — T.O.5.20/b

Söz varlığı kayıtları toplam 128 seçeneğe ulaştı: a/K01 61 metinde 67 soru; b/K01 21 metinde 25 soru; b/K03 14 metinde 18 kalıplaşmış söz için 36 yönlü alternatif. Önceki 86 seçeneklik rapor tarihsel olarak korunuyor; güncel liste [genişletilmiş soru-cevap raporunda](TO520-genisletilmis-soru-cevap-2026-10-17.md). B bileşeninin bütün havuzda incelemesi henüz tamamlanmadı.

Yeni kapsam: bütün–parça ilişkisi, yakın/eş anlam, çok anlamlı kullanım ve bağlamsal karşıtlıklar; ayrıca aynı metindeki birden fazla gerçek deyim/kalıplaşmış söz. Tarihî sözcüklerin anlamının yalnız ezberden bilinmesi beklenmiyor; âkil ve eski dün/gece kullanımı soruda kısa bir bilgiyle desteklendi. Kalıp sözün bağlamı korunuyor: Hoca’nın başsağlığı sözünde gerçek bir insan ölümü varsayılmıyor; Bolu Beyi’nin alay iddiası Yusuf’un gerçek niyeti diye yazılmıyor.

Veri sürümü reviewed-literacy-v2-2026-10-17. Kontrol: 61 kaynak, 128 aday, 96 ekran sunumu, 157 gerçek API isteği; sıfır model/ağ çağrısı. Her deyim grubunun iki yönü sınavda tekrar sayılır; farklı deyimler birlikte seçilebilir. Diğer okuma ve yazma bileşenleri sıradadır.


## Sonraki adım uygulandı — T.O.5.20 söz varlığı

T.O.5.6/b’nin 455 alternatifi korundu. T.O.5.20/a/K01 için 61 metnin her birine tematik söz varlığı sorusu eklendi; birden fazla uygun alan bulunan metinlerle bu kurguda toplam 67 soru var. T.O.5.20/b/K01 için 11 bağlamsal anlam ilişkisi, K03 için dört gerçek deyimin iki yönünden sekiz alternatif eklendi: bu adımda toplam 86 soru seçeneği. B bileşeni tüm metinlerde tamamlandı sayılmaz. Diğer okuma/yazma bileşenleri sırada; bu çalışma hepsinin tamamlandığı anlamına gelmez.

Yeni kayıt katmanı kaynak gövdesi, sınıf, tür ve katalog sürümünü denetler; yeni metinler inceleme bekler. Deyimin iki yönü aynı sınava birlikte alınamaz. Menü seçili kurgunun bütün sorularını ve cevaplarını gösterir; model çağırmaz.

[Bu adımın bütün soru ve cevapları](TO520-soz-varligi-soru-cevap-2026-10-17.md). Yeni kontrol: `node scripts/check-reviewed-literacy-questions.cjs` — 61 kaynak, 86 aday, 76 ekran sunumu, 137 gerçek API isteği. Kaynak planı: `scripts/build-reviewed-vocabulary-questions.cjs`; veri: `app/sinavlar/reviewed-literacy-question-data.json`.



## Güncel durum — bütün havuz tamamlandı

T.O.5.6/b için güncel havuzdaki **61 metnin tamamı** incelendi: **451 ayrı hedef, 455 alternatif soru**. K01de 450 seçenek, açık ana fikri doğrulanan 5 metinde K02 altında birer soru var. Dört fazla alternatif klorofil, enzim, kriptobiyoz ve pigment tanımlarının ters yönleridir; aynı sınavda tekrar sayılırlar. Soru onayı öğretmene aittir.

Her metnin altı kapsam alanı, tam kaynak gövdesi, kaynak alıntıları/karakter aralıkları, soru ve cevapları, ölçütleri kaydedildi. Kurgu seçildiğinde bütün sorular ve cevapları birlikte görünür; ayrı hedef seçme menüsü yoktur. Metin gövdesi değişirse veya yeni metin eklenirse hazır kayıt otomatik taşınmaz. Kişisel başlık değişikliği kaydı bozmaz. Bu tamamlama yalnız **T.O.5.6/b** kapsamındadır; diğer alt bileşenler veya çıktılar tamamlanmış sayılmaz.

142 bütünleşik kontrol, gerçek istek işleyicisindeki 184 API denemesi, TypeScript, değişen kodların ESLint denetimi ve üretim derlemesi geçti. 455 aday doğrulandı; testlerde model içe aktarması/ağ çağrısı yoktu. Gerçek tarayıcı etkileşim testi yapılmadı.

- [Toplu inceleme özeti ve metin bazında sayılar](TO56b-tum-havuz-incelemesi-2026-10-17.md)
- [Bütün sorular, cevaplar, dayanaklar ve ölçütler](TO56b-tum-metinler-soru-cevap-2026-10-17.md)
- [Kaynak özetleri ve kapsam kararları](TO56b-tum-havuz-sonuclari-2026-10-17.json)

Aşağıdaki bölümler başlangıç kararlarını ve çalışma sırasında tamamlanan grupların tarihsel notlarını korur; son durum yukarıdadır.

## Başlangıçta öğretmenle kararlaştırılan ilkeler ve işler

- Resmî program → resmî alt bileşen → kurgu → metindeki uygun hedef/bölüm → soru adayı → öğretmen onaylı sınav havuzu mimarisi korunacak.
- Kurgu sayısı sabit değildir. Aynı davranışın örneklerini birleştirmek, resmî kapsamı daraltmak anlamına gelmez. Farklı zihinsel davranışların yanlışlıkla birleştirilip birleştirilmediği denetlenecek.
- Her metin taranırken her alt bileşenin resmî ifadesi, açıklamaları ve kurgunun kapsamındaki unsurlar tek tek incelenecek. Kurgu adı veya tek örnek soru tarama için yeterli değildir.
- Bir kurgu altında metindeki bütün uygun kavramlar, unsurlar ve bölümler bulunacak. Bir kurgu bir metinde 0, 1 veya çok sayıda hedef ve soru adayı verebilir; ilk örnekte durulmayacak.
- T.O.5.6/b örneği: tanımı verilen kavram, düşünce, yönerge, iletilmek istenen mesaj, açıkça ifade edilen ana fikir vb. kapsam içindeki doğrudan verilmiş bilgiler taranacak. Çıkarım isteyen örtük mesaj bu bileşene zorlanmayacak. Birden fazla tanımlanmış kavramın her biri ayrı hedef olacak.
- Tanım sorularında ileride soru yönü seçeneği eklenecek: açıklama → sözcük/kavram ve sözcük/kavram → açıklama. Bunlar ayrı kurgu değildir. Her iki yön kaynakta açık tanıma dayanacak; aynı kavramın iki yönü sınavda tekrar olarak değerlendirilecek.
- Her aday: resmî bileşen, kurgu, hedef kavram/unsur, kaynak bölüm ve somut dayanak, soru, beklenen cevap, puanlama ölçütleri ile tutulacak.
- Aynı bilgiyi tekrar ölçen adaylar ayıklanacak; farklı kavramları ölçen adaylar korunacak. Uygun bölüm sayısından yapay soru kotası çıkarılmayacak.
- Bileşen eşleşmesi belirsiz aday otomatik onaylanmayacak. Soru onayı öğretmene ait olacak.
- İncelenmedi / uygun bölüm bulundu / uygun bölüm bulunamadı / ek materyal gerekli / analiz veya üretim başarısız durumları ayrılacak. Üretim hatası metin uygunsuzluğu sayılmayacak.
- Metin altında varsayılan yalnız uygunluğu doğrulanmış, soru üretilebilir kurgular gösterilecek. Ek materyal/süreç gereksinimleri korunacak; diğer inceleme durumları ayrı alanda kalacak.

## Şimdiki durum ve yarın başlangıç

109 onaylı kurgu yerel uygulamaya bağlandı. Ekran şu anda genel kataloğu bütün metinlerde gösteriyor; metne özel kapsam taraması ve süzme henüz uygulanmadı. Öğretmen bunun çalışılmasını istedi; tamamlandı gibi sunulmayacak.
Önce bileşen kapsamı ve taranacak hedefler veri yapısı hazırlanacak; T.O.5.6/b üzerinde bir gerçek metinle çok hedefli örnek doğrulanacak, ardından bütün kapsama genişletilecek.
56 uyarlanmış soru taslağı, 15 süreç/ek materyal koşullu kayıt, 18 inceleme bekleyen kayıt korunuyor. Kurgu onayı soru onayı değildir.

## Bu kaydın doğrulaması

Yerel uygulamada TypeScript kontrolü ve değişen ekran bileşenlerinin ESLint kontrolü geçti. Tarayıcıda uçtan uca soru üretimi doğrulanmadı. Kullanıcı kurguların ekranda yenilendiğini doğruladı.
Kullanıcı bu oturumdaki değişiklikleri GitHub'a kaydetmeyi açıkça istedi.

## Sonraki çalışma — çok hedefli pilot uygulandı

Yukarıdaki başlangıç durumundan sonra T.O.5.6/b pilotu bu projeye uygulandı. Yaprakların Saklı Renkleri için 10 bağımsız hedef ve klorofil tanımının iki soru yönü hazır. Metne özel hedef seçimi, yalnız seçilen sorunun gösterilmesi, varsayılan hazır-kurgu süzmesi ve aynı kavramın iki yönünü aynı sınavda tekrar sayan kontrol eklendi. Diğer metinler otomatik incelenmiş sayılmıyor. Ayrıntılar: [uygulama notu](TO56b-cok-hedefli-uygulama-2026-10-17.md).

Bir sonraki adımda Keçilerin Geniş Görüşü için 6, Kovandaki Haberleşme için 10 hedef eklendi. Üç metinde toplam 26 bağımsız hedef ve klorofilin iki yönüyle 27 alternatif soru var. İki yeni metinde açık tanım ve açık ana fikir doğrulanmadı; bu alanlara zorla soru eklenmedi. Diğer havuz metinlerinin incelemesi henüz tamamlanmadı. Ayrıntılar: [keçi ve arı incelemesi](TO56b-keci-ari-incelemesi-2026-10-17.md).

Son kullanıcı düzeltmesi: “Sorulacak bilgi” ve soru yönü menüleri kaldırıldı. Alt bileşen/kurgu seçildiğinde o kurgunun bütün soru ve cevapları doğrudan gösteriliyor. Tanımın iki yönü de etiketli alternatifler olarak aynı listede bulunuyor. Düzenleme, dayanak ve puanlama ayrıntıları kapalı başlayıp soruya tıklanınca açılıyor. Farklı kurguların soruları biriktirilmiyor.

Sonraki içerik grubu tamamlandı: Aslan ile Fare 11, Karga ile Testi 7, Rüzgâr ile Güneş 8 hedef. Güncel toplam 6 metinde 52 ayrı hedef ve klorofilin ters yönüyle 53 alternatif sorudur. Yeni fabllarda açık tanım ve açık ana fikir bulunmadı; karakterlerin açık sözleri ile Rüzgâr ve Güneşin yarış koşulu ayrı kaydedildi. Çıkarımla bulunacak fabl dersleri eklenmedi. [Üç fablın incelemesi](TO56b-uc-fabl-incelemesi-2026-10-17.md) bütün soruları, cevap dayanaklarını ve kapsam kararlarını içerir. Diğer havuz metinlerinin T.O.5.6/b incelemesi devam ediyor.

Bir sonraki grup tamamlandı: Tilki ile Turna 7 K01 sorusu; Bir Demet Dal 8 K01 ve 1 K02 sorusu; Sihirli Tencere 11 K01 sorusu. Toplam 9 metinde 79 ayrı hedef, 80 alternatif soru var. Bir Demet Dalda babanın açık ana fikri K02de tek hedef tutuldu, K01de aynı mesaj tekrar sorulmadı. Sihirli Tencerede çalıştırma/durdurma koşulları soruluyor; metinde verilmeyen sihirli sözler istenmiyor. 49 bütünleşik kontrol geçti. [Bu grubun incelemesi](TO56b-tilki-demet-tencere-2026-10-17.md) soruları ve kapsam kararlarını içerir. Diğer havuz metinlerinin incelemesi sürüyor.

Havuz sırasındaki sonraki grup tamamlandı: Elma Dilimlerinin Değişen Rengi 7 hedef/8 K01 alternatifi (enzim tanımının iki yönü); Gagalar ve Beslenme 4 K01 ve 1 K02 sorusu; Tavşan ile Kaplumbağa 9 K01 sorusu. Güncel toplam 12 metinde 100 ayrı hedef ve 102 alternatif sorudur. Klorofil ve enzim tanımlarının ters yönleri bağımsız hedef sayılmaz. Gaga metnindeki açık biçim–besin yargısı K02de tutuldu; örneklerin tekrarları K01de çoğaltılmadı. 64 bütünleşik kontrol geçti. [Elma, gaga ve yarış incelemesi](TO56b-elma-gaga-yaris-2026-10-17.md) bütün soruları ve kapsam kararlarını içerir. Havuz sırasında sonraki metinler Meşe ile Sazlar, Doğuran Kazan ve Boyanacak Çittir; bunların bu çalışma kapsamında incelemesi henüz yapılmadı.

Meşe ile Sazlar 4, Doğuran Kazan 9, Boyanacak Çit 11 K01 sorusuyla tamamlandı. Güncel toplam 15 metinde 124 ayrı hedef ve 126 alternatif sorudur. Hoca ve Tomun sözleri karakter iddiası olarak tutuldu; gerçek olay ya da anlatıcının kesin hükmü diye genişletilmedi. Tomun isteksiz görünmesi, gerçekten isteksiz olduğu iddiasına çevrilmedi. Yeni üç metinde açık ana fikir bulunmadı. 78 bütünleşik kontrol geçti. [Meşe, kazan ve çit incelemesi](TO56b-mese-kazan-cit-2026-10-17.md) soruları ve kapsam kararlarını içerir. Diğer metinlerin T.O.5.6/b incelemesi henüz tamamlanmadı.

## Görsel soruları tamamlandı — 18 Ekim 2026

T.O.5.7 için 67 görsel incelendi. a/K01: 67 ayrıntı seçme sorusu; b/K01: 53 açık anlam sorusu; b/K02: 8 örtük anlam sorusu. Toplam 128 öğretmen incelemesi bekleyen taslak. Diğer 73 metin-kurgu eşleşmesi gerekçeli olarak uygun değil durumunda; görsele metnin ana fikri zorla yüklenmedi.

Kaynak: app/sinavlar/reviewed-visual-question-data.json. İçerik planları: scripts/visual-question-plans.cjs; oluşturucu: scripts/build-reviewed-visual-questions.cjs. Bütün soru, cevap ve ölçütler docs/TO57-gorsel-sorulari-2026-10-18.md içinde.

Görsel soruları kayıtlı T.O.5.7 menüsüne, API işleyicisine, soru havuzuna ve sınav kapsam seçimine bağlandı. Görsel paketleri metni öğrenciye göstermez: images + visualTarget taşır, sharedPassage içermez. Şartlı a/K01 ve b/K02 yalnız doğrulanmış görsel paketiyle yazılıya alınır; genel katalogdaki koşullar gevşetilmedi. Görsel değiştirilirse paket geçersiz olur. Aynı sahneyi tekrar ölçen a/b alternatifleri birlikte seçilmez. Görselin cevabını ele verebilecek aynı kaynağın metinli sorusuyla birlikte seçilmesi de engellenir. Görsel görevler metin yerleşim planlayıcısında ortak metin grubuna birleştirilmez.

67 kaynak/sürüm/görsel dosya özeti, 128 soru, 73 olumsuz eşleşme, 201 gerçek API işleyicisi denemesi (kimlik kapısı yalnız testte taklit edildi), öğrenci/öğretmen render, öğretmen onayı, kapsam ve tekrar kontrolleri geçti; model/ağ çağrısı yok. TypeScript ve değişen kodların lint kontrolü geçti. Mevcut 142 doğrudan bilgi, 590 söz varlığı biçimi ve şiir yapısı denetimleri de geçti. Canlı tarayıcıda Rüzgâr ile Güneş → T.O.5.7/a seçimi, cevap anahtarı, 5+5 puanlama ve yalnız görselli öğrenci önizlemesi doğrulandı; öğretmen onayı verilmedi ve havuza kayıt yapılmadı.

Galeri: /onizlemeler/gorsel-sorulari.html. A4 öğrenci örneği: /onizlemeler/gorsel-soru-ogrenci-onizleme.html. Bu iki örnek tamamlanmış MEB sınavı değildir. Görselden söz varlığı/dil yapısı ya da T.O.5.6/a metin-görsel birlikte okuma kurgusu bu adımda açılmadı. Sonraki içerik işinde bu kapsamlar ayrıca değerlendirilir; yazma sorularının eksik alanları sürer.

## 18 Ekim 2026 — Senaryo kâğıdı denemesi ve metin/görsel yerleşimi
- Senaryo 1 uygulamada seçilip 6 soruluk dağılımı okundu: T.O.5.6 ×2, T.O.5.7 ×1, T.O.5.20 ×1, T.Y.5.13 ×1, T.Y.5.16 ×1.
- Hazır kayıtlarla 4 soruluk, 40 puanlık kısmi deneme oluşturuldu. Eksik iki yazma sorusu açıkça belirtildi; öğretmen onayı verilmedi ve soru/sınav havuzuna kayıt yapılmadı.
- /sinavlar/deneme-onizleme gerçek ExamPaper bileşenini kullanır. Öğrenci ve öğretmen görünümü tarayıcıda kontrol edildi; akıllı yerleşimde iki A4 yüz, taşma yok. Normal düzen uzun ortak metin grubunu bölmediği için bu denemede üç yüz istiyordu; akıllı düzen seçildi.
- Akıllı düzende kaynağı yanında olmayan devam sorularındaki yanlış “Yandaki metne göre” eklemesi kaldırıldı.
- Bütün metinler için görsel solda/sağda/üstte/altta ve metin tek/iki eşit sütun seçenekleri eklendi. Eski side değeri solda olarak korunur.
- Sağ/sol yerleşimde görsel ve metin eşit genişliktedir. Görselin yüksekliğine sığan metin yanında, kalan metin aşağıda seçilen sütun düzeninde akar. Kaynak metin değiştirilmez.
- Seçenekler metin havuzundaki Okuma metni ve görseli panelinde kaydedilebilir. Kâğıt önizlemesindeki Metin ve görsel yerleşimi paneli sınava özel tercihleri PaperLayout.passages içinde taşır; mevcut çıktı tercihi kaydetme akışına dahildir.
- 66 hazır metinde 4 konum ×2 sütun =528 kayıt/oluşturma yapılandırması kontrol edildi. Tarayıcıda dört konum ve tek/iki sütun geçişi denendi. TypeScript, ilgili bileşen lint ve resimli kâğıt kontrolleri geçti.
- Önizleme: http://localhost:3000/sinavlar/deneme-onizleme . Son görsel: public/onizlemeler/metin-gorsel-sag-iki-sutun.png . Henüz GitHub/Vercel gönderimi yapılmadı.

## 18 Ekim 2026 — T.Y.5.13/a–b yazıda söz varlığı
- Son kullanıcı yönlendirmesi: kalan çıktı ve alt bileşenlere dönüldü. Yazılı senaryosundaki eksikler önceliklendirildi; bu turda T.Y.5.13/a/K01 ve b/K01 hazırlandı. T.Y.5.16 henüz yapılmadı; sıradaki iş.
- Resmî katalogdaki a (kullanacağı söz varlığı unsurlarını belirleme), b (bağlama uygun kullanma) ve 5. sınıf açıklaması; onaylı kurgu kapsamları okundu.
- 66 hazır kaynak için 69 yazma durumu, 138 alternatif görev hazırlandı. Aslan ile Fare, Ergenekon ve Karınca ile Güvercin için ikişer farklı anlatım durumu var. Bu, olası tüm yaratıcı yazma konularının tüketildiği anlamına gelmez.
- A seçilecek sözleri ve anlatıma uygunluk açıklamasını; B kendi paragrafında anlamca doğru, bağlama uygun, anlatımı belirginleştiren kullanımı ölçer. Sözlük anlamı bulma veya yalnız okuma özeti ölçütleriyle karıştırılmadı. Örnek sözler kapalı doğru listesi değildir; öğrenciye kökte verilmez. Sözcük anlam görevlerindeki dört sözcük şartı serbest yazmaya kota olarak aktarılmadı.
- Bilgilendirici metinlerde koşullar korundu: baykuş hiç sessiz sayılmıyor, bütün su ayılarının kriptobiyoza girdiği veya bütün ağaçların aynı miktarda su aldığı söylenmiyor. Öykü/şiirlerde yeni yazı için esinlenilen veya hayal edilen durumun örnek paragrafı kaynak alıntısı diye sunulmuyor.
- Veri: app/sinavlar/reviewed-writing-vocabulary-data.json. Editoryal planlar: scripts/writing-vocabulary-plans.cjs. Kaynak kilitleri: scripts/writing-vocabulary-source-locks.json. Oluşturucu: scripts/build-reviewed-writing-vocabulary.cjs. Rapor: docs/TY513-sozcuk-secimi-yazida-kullanma-2026-10-18.md.
- Kaynak tam gövdesi/sınıf/tür/katalog sürümü korunur. Bilinmeyen kaynak bekler; kişisel başlık değişikliği hazır kaydı bozmaz. Yazım, yabancı kökenli sözcüklere Türkçe karşılık seçme gibi özel uygulamalar bu iki temel görevden hareketle otomatik tamamlandı sayılmaz.
- Aynı durumun A/B görevleri ortak assessmentGroup taşır, aynı sınavda tekrar sayılır. Farklı durumlar ayrı gruptadır. Ortak kayıt katmanına adaya özel assessmentGroup desteği eklendi; eski kayıtların tekrar grupları korunuyor.
- 138 soru modeli ve öğrenci/öğretmen görünümü, 132 menü gösterimi, 264 gerçek API işleyicisi denemesi, kaynak/biçim/sürüm/onay/tekrar korumaları geçti; model ve ağ çağrısı yok. 165 yazılı özet/366 API, 590 sözcük biçimi/66 API ve 128 görsel soru/201 API regresyonları geçti. TypeScript ve ortak kayıt dosyasının lint kontrolü geçti.
- Canlı tarayıcıda Rüzgâr ile Güneş → T.Y.5.13 seçimi; A/B geçişinde yalnız seçili soru ve cevabın gösterilmesi; paragraf cevap biçimi ve öğretmen onayının beklemesi doğrulandı. Havuza soru eklenmedi. Görünüm: public/onizlemeler/TY513-yazma-sorusu.png.
- Yerel geliştirme sunucusu kısıtlı ortamda Windows erişim hatası verdi; izinli npm run dev ile başlatıldı (bu turdaki exec session 81108). GitHub/Vercel gönderimi yapılmadı.

## 18 Ekim 2026 — T.Y.5.16 ve altı soruluk senaryo denemesi
- 66 hazır metin için T.Y.5.16/K01: 73 noktalama görevi (69 konuşma, dört virgülle sıralama); K02: 66 yazım görevi hazırlandı. Toplam 139 alternatif. Resmî çıktının harfli alt bileşeni yok; a/b üretilmedi.
- K01 konuşma çizgisi, soru ve cümle sonu işaretleri; dört kaynakta sıralamada virgül kullanımıyla sınırlı. K02 cümle başları, görevde gerekli özel adlar/belirli tarih adları ve 12 görevde istenen sayıların yazımıyla sınırlı. Bütün noktalama işaretlerinin bütün işlevleri veya bütün yazım kapsamı tamamlandı denmez. Tema/öğretilmiş kural kontrolü öğretmene ait.
- Satır sonunda bölme K03 gerçek el yazısı alanı gerektiriyor. Koşullu katalog kaydı korundu; 66 gerçek API denemesinde hazır soruya dönüşmedi. Diğer 264 API denemesi doğru/değişmiş kaynakları kontrol etti.
- Planlar scripts/writing-conventions-plans.cjs; oluşturucu scripts/build-reviewed-writing-conventions.cjs; veri app/sinavlar/reviewed-writing-conventions-data.json; rapor docs/TY516-yazim-noktalama-soru-cevap-2026-10-18.md. Kaynak kilitleri önceki 66 metnin tam gövde özetlerini kullanıyor. Yeni/değişmiş metin otomatik hazır olmaz.
- Örnek konuşmalar yeni yazma ürünüdür, kaynak alıntısı veya tek doğru cevap değildir. Metinden kopyalama, kural adı ezberi, sözcük sayısı veya gereksiz bütün işaretleri kullanma kotası yok. Noktalama ve yazım farklı ürün/ölçütlerdir; kendi adayının kopyası tekrar sayılır.
- TDK noktalama, büyük harf ve sayı yazımı sayfaları doğrulandı. Kişilere öğrencinin ad verdiği görevlerde örnek adlar zorunlu değil; kaynaktaki adları kullanması istenen görevlerde bu koşul korunuyor. Sayı hedefi olmayan göreve sayı puanı eklenmiyor.
- scripts/check-writing-conventions.cjs: 139 soru, 132 menü render, 330 gerçek API, biçim/kaynak/sınıf/tür/başlık/katalog/onay/tekrar/öğrenci-cevap-gizleme kontrolleri geçti. Model ve ağ çağrısı yok. Önceki 138 yazıda söz varlığı, 128 görsel, 590 sözcük biçimi ve 165 yazılı özet regresyonları geçti. TypeScript ve ilgili dosyaların lint kontrolleri geçti.
- Canlı tarayıcıda Rüzgâr ile Güneş → T.Y.5.16, iki kurgu arasında seçili sorunun değişmesi, paragraf biçimi, soru/örnek cevap görünümü ve onayın beklemesi doğrulandı. Görünüm public/onizlemeler/TY516-noktalama-sorusu.png.
- Önceki 4 soruluk kısmi sınav önizlemesi güncellendi: Senaryo 1 dağılımı 2+1+1+1+1, 6 soru, 100 puan; soru başına 10,10,20,20,20,20 ve rubrik toplamları eşit. scripts/check-scenario-paper-preview.cjs senaryo/dağılım/puan/tekrar denetiminde yalnız öğretmen onayı eksikliğini doğruladı. Hesaba sınav veya soru kaydedilmedi.
- /sinavlar/deneme-onizleme canlı tarayıcıda: öğrenci 2 A4 yüz, 6 soru, bütün görseller yüklü, yeterli cevap satırları, yatay/dikey taşma ve cevap anahtarı sızıntısı yok. Öğretmen anahtarı 3 sayfa, 6 cevap, taşma yok. Öğrenci görünümüne geri dönüldü.
- Kâğıt dilinde saptanan özel ad sorunu giderildi: bağlam öneki eklemek için Cahit Arf gibi adların ilk harfi küçültülmüyor. Tam soru kendi doğal biçimiyle korunuyor; mevcut mekânsal metin göndermeleri düzenlenmeye devam ediyor. Kontrol scripts/check-exam-reading-language.cjs.
- Sonraki içerik önceliği T.O.5.18/a–b düşünceyi geliştirme yolları ve anlatıma katkıları. Kalan bütün okuma/yazma kapsamları tamamlanmış sayılmaz. GitHub/Vercel gönderimi yapılmadı.
- Resimli metin akışında, görselin yanındaki bölümün yakın bir cümle sonunda bitmesi tercih edildi; cümle sınırı yeterince yakın değilse sözcük sınırı korunuyor. Kaynak gövdesi kesilmez/değişmez. Böylece alt sütunlarda tek kalan cümle sonu sözcükleri azaltılıyor. 528 yerleşim yapılandırması ve ilgili lint kontrolü geçti.


## 18 Ekim — Noktalama görevlerinin metin bölümüne dönüştürülmesi

Kullanıcı isteğiyle T.Y.5.16/K01 içindeki konuşma üretme ve sıralama görevleri kaldırıldı. 55 düzyazı kaynağında 110 soru hazır: aynı özgün bölümün noktalamasız yeniden yazılması ve işaretlerin boşluklara yerleştirilmesi. Nokta, virgül, iki nokta, noktalı virgül, kesme, ünlem ve soru işaretleri yalnız kaynak bölümdeki yerlerinde kaldırılır. Tırnak ve konuşma çizgileri korunur. Şiirler bu kurgu için uygun değil olarak işaretlendi; 66 K02 yazım sorusu korundu (toplam 176 görev).

Kaynak bölümü, sınırları, maskeleme ve soru kaydı doğrulanır. Öğrenciye tam kaynak ayrıca verilmez; aynı kaynağı açığa çıkaran sorularla birlikte seçilmesi engellenir. Aynı bölümün iki soru biçimi tek sınavda birlikte seçilmez. Boşluk doldurma için ek cevap satırı ayrılmaz; yeniden yazma için bölümün uzunluğuna uygun alan önerilir. Farklı doğru noktalama tercihlerinin öğretmence kabul edilebileceği anahtarda belirtilir. Öğretmen onayı hâlâ gereklidir.

Yeniden üretim: scripts/build-reviewed-writing-conventions.cjs; denetim: scripts/check-writing-conventions.cjs. Senaryo önizlemesi noktalama sorusu için başka bir metin kullanacak şekilde yenilendi; 6 soru ve 100 puan korundu.


## 18 Ekim — Soruya göre cevap alanı ve A4 ön/arka dengeleme

Kısa açık uçlu cevap türünün tanınması düzeltildi: açıklama alanındaki genel ifade artık altı satırlık belirsiz cevap olarak yorumlanmıyor. Tek kısa cevaplar yanıt uzunluğuna göre 1–3 satır, paragraflar en az 6 ve kalan alana göre en çok 12 satır alır; açık uzunluk talepleri korunur. Noktalama yeniden yazma görevi bölümün uzunluğuna göre sınırlanır; doldurma ve bulmacada ayrı cevap satırı yoktur. Sözcük anlamı yazma ile anlamdan sözcük bulma farklı satır sayıları kullanır.

Ölçülen satırlar okuma sırası korunarak ön ve arkaya dengeli bölünür. Alanı büyütmek ölçüm yapılan satırın sütun genişliğini değiştirmez. Rastgele seçimde 12 uygun seçenek değerlendirilerek eksiksiz dağılım önceliğiyle daha az yer kaplayan, ortak metni paylaşan bir seçim tercih edilir; bu tahmin baskıya hazır onayı yerine geçmez. Gerçek A4 taşması ayrıca ölçülür; sığmayan sınav yazdırmaya hazır sayılmaz.

Bulmacalar tam genişlikte tutulur. Izgara ve anlamlar sağ/sol iki sütunda aynı hizadadır; anlamlar alta kaymaz. Kağıt düzenindeki cevap alanları bölümünden anlamların yeri değiştirilebilir. Deneme önizlemesine sağ/sol bulmaca seçenekleri eklendi. Aynı 6 soru / 100 puan senaryosu korundu.

Denetim: scripts/check-paper-answer-sizing.cjs (cevap sınırları, 500 ölçülü ön/arka bölme, rastgele seçim ve onay denetimi). Tarayıcıda anlam sorusu ve iki bulmaca yönü 2 A4 yüzünde taşmadan doğrulandı.


## 18 Ekim — Kesişen çengel A4 kontrolü

Kesişen çengel için önizlemeye sağ/sol anlam seçenekleri eklendi; gerçek kayıtlı kesişen soru kullanılır. Izgara tam genişlikteki sorunun yanında anlamlarla aynı hizadadır. Hücreler kare tutuldu; geniş ızgaralarda ızgara sütunu daha çok alan alır. Kesişim sağlanamayan sözcükler kesişen soru gibi gösterilmez. Tarayıcıda örnek 11 × 9 ızgarada hücre ölçüsü 26,45 × 26,45 piksel, 6 soru / 100 puan iki yüzde ve taşmasız doğrulandı.


## 18 Ekim — Metne bağlı soruların kesintisiz sıralanması

Kullanıcı isteğiyle aynı metne ve aynı metin sürümüne bağlı sorular ilk sorunun yerinde tek ardışık blokta toplanır. Okuma ve yazma çıktıları farklı olsa da araya bağımsız veya başka metne bağlı soru girmez. Akıllı yerleşim, normal kâğıt, rastgele ve standart seçim aynı sıralama kuralını kullanır. Numaralar yeni sıraya göre kesintisiz verilir; uygun kısa cevaplı komşular aynı blokta iki sütunda kalır. Görseli tek başına kullanan ve özgün metnin gösterilmemesi gereken noktalama görevleri ortak metin bloğuna alınmaz. Kaynak sürümleri ayrılır; soru içeriği ve puanı değişmez. Büyük bir blok sayfa sınırını geçse de araya başka soru sokulmaz.

Denetim: scripts/check-passage-question-order.cjs; ölçü ve senaryo kontrolleri de korundu.


## 18 Ekim — Soru içi liste işaretleri

Soru altındaki sözcük ve bilgi listeleri rakam yerine • ile gösterilir. Açıkça 1., 2. diye ardışık yazılmış verilenler de bilgi listesi olarak ayrılır; tarihler ve normal metin sayıları korunur. Kesişen/satırlı/sütunlu bulmacaların kutu ve ipuçlarında rakam yerine A, B, C işaretleri birlikte kullanılır; öğretmen anahtarı da aynı harflerle gösterilir. Asıl Soru 1, Soru 2 numaraları korunur. Sütun ayırıcı cevap satırlarıyla aynı 1px noktalı #999 çizgidir.

Denetim: scripts/check-question-list-markers.cjs.


## 18 Ekim — Kâğıdın estetik düzenlemesi

Kullanıcı isteğiyle siyah-beyaz baskıda sade bir görünüm uygulandı. Yıl/sınıf/süre ikincil, okul ve sınav başlığı belirgin; kimlik satırı daha sakin. Puan kutuları 12 mm yerine 8 mm. Sorular normal, yalnız numaraları koyu; sözcük anlamları ve verilenlerde gereksiz koyuluk/italik kaldırıldı. Noktalı cevap ve sütun çizgileri aynı açık griye alındı. Soru boşlukları tutarlı, ortak metin talimatı daha küçük; metin çerçevesi ince ve hafif. İki sütun metinlerde sözcük aralıkları normale getirildi; devam paragrafları mümkün olduğunca sütun sınırında bölünmez. Alt bilgide gereksiz sınav kimliği/tebrik kaldırıldı, sayfa ve yüz adıyla öğretmen adı kaldı. Kişisel baskıda gerekli QR ve kâğıt kimlikleri korundu.

Tarayıcıda sözcük listeli ve kesişen bulmacalı 6 soruluk / 100 puanlık önizleme 2 A4 yüzde taşmasız; çengel hücreleri kare. Görünüm: public/onizlemeler/a4-estetik-on-yuz.png. Yerel önizleme: /sinavlar/deneme-onizleme.


## 18 Ekim — Görsel sorusunda eşit görsel/cevap alanı

Tek görselli standart öğrenci sorusunda yönerge iki sütunun üstüne alınır; görsel ve cevap alanı eşit genişlikte ve yükseklikte gösterilir. Sağ/sol tercihi korunur. Cevap satırları alanın tamamına 6 mm aralıklı noktalı desenle yayılır; boş cevap alanı seçimi çizgisiz kalır. Öğretmen cevap anahtarı görünümü korunur. Tarayıcı örneğinde görsel ve cevap alanı 330,7 × 220,5 piksel (yaklaşık 87,5 × 58,3 mm), sınav 2 yüzde taşmasız doğrulandı.

Öğretmen adının yanına tüm öğrenci sayfalarında “Başarılar dilerim.” yeniden eklendi.


## 18 Ekim — Görsel yanındaki boşluğun doldurulması

Tüm metinlerde görselin yanında kalan alanı kullanmak için cümle sınırları gerçek paragraf görünümüyle tek tek ölçülür. Sözcük bazındaki arama, dengeli satır kırılması sırasında bir sonraki tam cümlenin sığabildiğini kaçırabiliyordu. Artık sığan en ileri tam cümle yan sütunda kalır; devamı resmin altında akmaya devam eder. Sağ/sol yerleşim, sütun genişliği ve görsel yüksekliği değiştiğinde ölçüm yenilenir. Metinlerin içeriği değiştirilmez.

Örnek Keloğlan metninde istenen “Keloğlan iki adamdan kaçıp panayırdaki kalabalığa karışmış.” cümlesi görsel yanındaki alana geçti; metin yüksekliği 213,1 piksel, görsel 216,0 piksel olarak ölçüldü. Kontroller: 66 metin × 4 görsel konumu × 2 sütun seçimi ve kâğıt yerleşimi.
