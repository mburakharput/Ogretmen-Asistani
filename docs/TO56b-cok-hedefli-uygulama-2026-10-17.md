# T.O.5.6/b — Çok hedefli pilotun projeye uygulanması

Diğer çalışma alanındaki pilot, analiz kaydı, doğrulayıcı ve sekiz pilot testi incelendi. İncelenmiş kaynak hedefleri, bu projenin güncel öğretmen onaylı kurgu kataloğuna ve soru menüsüne bağlandı. Otomatik model taraması veya yeni bir model bağlantısı eklenmedi.

## Çalışan kapsam

- Kaynak: `maarif-local-text-v1-B001` — **Yaprakların Saklı Renkleri**. Kullanıcının değiştirdiği başlık korunur.
- K01: Pilotun yedi hedefi korundu; diğer renk maddeleri, yaprakların dallardan ayrılması ve son paragraftaki değişim sırası ayrıca incelendi. Toplam **10 ayrı hedef**, klorofilin iki yönüyle **11 alternatif soru** var. Bunlar aynı sınavda kullanılacak 11 bağımsız bilgi anlamına gelmez.
- K02: Metin bütününü kapsayan açık ana fikir cümlesi bulunmadığından bu kaynakta uygun hedef yok. Çıkarımla ana fikir eklenmedi.
- Altı kapsam alanının inceleme gerekçeleri analiz kaydında tutulur. Düşünce, yönerge ve açık mesaj bulunmayan alanlara zorla soru eklenmedi.

## Kullanım

Metni açıp **T.O.5.6 → b → Metinde doğrudan verilen bilgileri belirleme** seçilir. Seçilen kurgunun bütün soruları ve cevapları doğrudan listelenir; ayrı bir “Sorulacak bilgi” veya soru yönü menüsü yoktur. Klorofil tanımının iki soru yönü, açıklayıcı etiketleriyle ayrı alternatifler olarak görünür. Sorunun düzenleme, dayanak, puanlama ve kontrol alanları soruya tıklanınca açılır. Düzenleme ve kontrol işareti her soru için ayrı korunur. Havuza alınan sorular onaysız taslaktır.

Varsayılan menü yalnız seçilen metinde hazır kaydı doğrulanmış kurguları gösterir. **Diğer kurguları ve inceleme durumlarını göster** seçeneği; inceleme bekleyen, uygun hedef bulunmayan, ek materyal isteyen ve incelemesi tamamlanamayan kayıtları da açar. Bu görünürlük kuralı bütün menü için geçerlidir; bütün metinlerin içerik incelemesinin bittiği anlamına gelmez.

## Kaynak ve tekrar kontrolleri

Kaynak kimliği, tam metin, sınıf ve katalog sürümü doğrulanmadan soru açılmaz. Her hedefin kaynak alıntısı ve karakter aralığı, cevap dayanağı ve ölçütleri doğrulanır. Metin değişikliği inceleme hatası olarak ayrılır; metin uygunsuz sayılmaz. Yeni metinler kendiliğinden incelenmiş sayılmaz.

Soruya hedef kimliği, yönü, kaynak metin, somut dayanak ve karakter konumları eklenir. Aynı tanımın iki soru yönü ortak tekrar grubundadır: havuzda alternatif olarak bulunabilirler; elle ve rastgele sınav seçiminde birlikte kullanılamazlar. Kaynak sürümü farklıysa ayrı değerlendirilirler.

K01'in genel kapsamındaki örneğe özgü “İkinci paragraf”, “Tohum/Tane” sınırlamaları çıkarıldı. Örnek soru, cevap ve örnek kapsamı örnek olarak korundu. Kurgu sayısı değişmedi; K02 ayrı kaldı.

## Dosyalar ve doğrulama

- `app/sinavlar/direct-information-targets.ts`: kapsam, analiz doğrulaması ve iki yönlü aday oluşturma.
- `app/sinavlar/direct-information-pilot.json`: incelenmiş kaynak ve on hedef.
- `app/sinavlar/direct-information-review.ts`: güncel kaynak kaydıyla menü ve soru akışının bağlantısı. Başka metinler ancak ayrı inceleme kayıtları eklendiğinde hazır olur.
- `scripts/check-direct-information.cjs`: gerçek havuz kaynağı, hedef/cevap/dayanak, kaynak değişikliği, eksik tarama, soru kaydı, varsayılan menü görünümü ve sınav tekrar kontrolünü kapsayan 11 bütünleşik kontrol.

11 kontrol, TypeScript, değişen dosyaların lint kontrolü ve üretim derlemesi geçti. Menü sunucu tarafında da oluşturularak kontrol edildi; gerçek tarayıcıda etkileşim testi yapılmadı.

Sonraki içerik işi: diğer metinleri aynı altı alanın tamamında tek tek inceleyip bağımsız hedeflerini kaydetmek. Bu kayıt olmadan sistem hazır soru göstermeyecek.
