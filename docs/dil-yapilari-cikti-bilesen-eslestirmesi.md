# Dil yapıları: çıktı ve alt bileşen eşleştirmesi

Tarih: 16 Ekim 2026

Durum: Öğretmen tasarımı eşleştirme ve soru sınırları. Resmî programın doğrudan verdiği bir eşleştirme tablosu değildir. Metinler tek tek bu tabloya göre henüz incelenmedi; bu kayıt hazır soru veya menüde kullanılabilirlik onayı oluşturmaz.

Dayanak: `app/sinavlar/meb-2026-grade5-official-catalog.json` içindeki resmî çıktı, süreç bileşeni ve 17 dil yapısı kaydı. Katalogdaki `languageStructureAssessmentRule`, bu yapıları bağımsız değerlendirme dışında ve destekleyici içerik olarak kaydeder. Aşağıdaki sorularda puanlanan hedef ilgili anlama/anlatma becerisidir; dil yapısının adını, ekini veya türünü bilmek ayrıca puanlanmaz. Söz varlığına ilişkin resmî öğrenme çıktıları bu sınırlamayla karıştırılmaz.

## Okuma ve dinleme: anlamaya destek olan yapılar

Örnekler soru dili örnekleridir; havuzdaki bir metinden alınmış hazır soru değildir. Gerçek metin gerekli bilgiyi sağlamıyorsa kullanılamaz. Dinleme karşılıkları yalnız dinletilen/izletilen materyal üzerinden uygulanır.

| Kod ve yapı | Okuma çıktısı / alt bileşen | Dinleme karşılığı | Doğal soru örneği ve kabul sınırı |
| --- | --- | --- | --- |
| DYS.DO.5.1 — İsim ve fiili ayırt etme | T.O.5.13/a: kişi/varlık ve olayları belirleme | T.D.5.11/a | “Karınca tehlikeyi fark edince ne yapmıştır?” Kişi ve yaptığı iş anlaşılır. Bu cevap isim–fiil ayrımının bağımsız ölçümü sayılmaz; “İsimleri ve fiilleri bulunuz” sorusuna dönüştürülmez. |
| DYS.DO.5.2 — İsmin tür özellikleri | T.O.5.13/a; ancak kişi, yer veya varlığı doğru belirlemeyi gerçekten desteklediğinde | T.D.5.11/a | “Olay nerede geçmektedir?” Özel ad, topluluk veya çokluk bilgisi olayın anlaşılması için gerekliyse yardımcı olur. Yalnız ad türlerini sınıflandıran soruya uygun çıktı bulunmuş sayılmaz. |
| DYS.DO.5.3 — Niteleyen ve belirten ifadeler | T.O.5.6/b: açık özellik; T.O.5.10/a: karşılaştırılacak özellik | T.D.5.5/b; T.D.5.8/a | “Metinde vadinin hangi özellikleri anlatılmıştır?” Metinde açık olan özellikler istenir. “Sıfatları bulunuz” denmez. Birden fazla özellik ancak metinde varsa istenir. |
| DYS.DO.5.4 — Betimleme işlevli fiilimsi yapılar | T.O.5.6/b: betimlenen varlığın açık özellik/eylemi; T.O.5.13/a: hikâye unsuru | T.D.5.5/b; T.D.5.11/a | “Yolcuların karşılaştığı köprü nasıl anlatılmıştır?” Betimlemedeki anlam aranır; fiilimsi türü veya eki sorulmaz. Her fiilimsi bulunması soru hazırlamak için yeterli değildir. |
| DYS.DO.5.5 — İsmin yerine kullanılan ifadeler | T.O.5.6/a: açık kişi/bağlam bağlantısı; gönderim sınırlı bölümden çıkarılacaksa T.O.5.8/a–b | T.D.5.5/a; T.D.5.6/a–b | “Bu bölümde ‘onlar’ sözü kimler için kullanılmıştır?” Gönderim açık ve tek anlamlı olmalıdır. Belirsiz gönderimden kişi uydurulmaz; zamir türü sorulmaz. Açık bilgi çıkarım diye etiketlenmez. |
| DYS.DO.5.6 — Karşılaştırma, benzerlik, farklılık | T.O.5.10/a–b–c; bilgilendirici metinde düşünceyi geliştirme işlevi gerçekten varsa T.O.5.18/a–b | T.D.5.8/a–b–c; koşullu olarak T.D.5.15/a–b | “İki hayvanın beslenme biçimleri hangi yönlerden farklıdır?” Aynı ölçütte iki tarafa ait bilgi gerekir. Tek bir “gibi” sözü karşılaştırma veya söz sanatı onayı vermez. T.O.5.19/a–b (dinlemede T.D.5.16/a–b) ancak gerçek söz sanatı ve anlatımla ilişkisi varsa ayrıca değerlendirilir. |
| DYS.DO.5.7 — Amaç bildiren ifadeler | Amaç açık verilmişse T.O.5.6/b; sınırlı bölümden çıkarılıyorsa T.O.5.8/a–b; hikâye unsurları arasındaki ilişkiyi açıklıyorsa T.O.5.13/b | T.D.5.5/b; T.D.5.6/a–b; T.D.5.11/b | “Karınca ırmağın kıyısına niçin inmiştir?” Amaç ve neden birbirinin yerine geçirilmez. “İçin” sözcüğünün bulunması tek başına amaç ilişkisi kanıtı değildir. |
| DYS.DO.5.8 — Tahmin bildiren ifadeler | Metindeki kişinin açık tahminini belirleme: T.O.5.6/b. Öğrencinin henüz görmediği içerik için kendi tahmini: T.O.5.4/a–b–c | T.D.5.5/b; T.D.5.3/a–b–c | “Yolcu, bulutları görünce havayla ilgili ne düşünmüştür?” ile “Bu bölümden sonra ne olabilir? Tahmininizi neye dayandırıyorsunuz?” ayrı görevlerdir. İkinci görevde devam/sonuç öğrenciye gösterilmez. Metinde “belki” geçmesi öğrencinin tahmin becerisinin ölçüldüğü anlamına gelmez. |

## Yazma ve konuşma: anlatmaya destek olan yapılar

Yazılı görevde yazma çıktısı, sözlü uygulamada konuşma çıktısı kullanılır. Aynı ürün iki becerinin de gerçekleştiği anlamına gelmez. Yapıların kullanılabileceği ortam belirtilir; her yanıtta belirli bir dil yapısını zorunlu tutarak asıl beceriye yeni bir yük eklenmez.

| Kod ve yapı | Yazma çıktısı / alt bileşen | Konuşma karşılığı | Doğal görev örneği ve kabul sınırı |
| --- | --- | --- | --- |
| DYS.KY.5.1 — İsimleri tür özelliklerine uygun kullanma | T.Y.5.13/a–b: bağlama uygun sözcük seçimi ve kullanımı | T.K.5.17/a–b | “Metindeki yer ve kişileri tanıtan kısa bir paragraf yazınız.” İsimleri içerikle uyumlu kullanmaya destek sağlar. Doğru ad türlerini saymak bu çıktının kanıtı değildir; bütün görev yalnız gramer doğruluğuyla puanlanmaz. |
| DYS.KY.5.2 — Niteleyen ve belirten ifadeleri kullanma | T.Y.5.13/a–b; betimleyici paragraf seçilip uygulanacaksa T.Y.5.3/a–b | T.K.5.17/a–b; anlatım biçimi seçimi ve sürdürülmesinde T.K.5.3/a–b | “Öyküdeki bahçeyi, okuyanın gözünde canlanacak biçimde anlatınız.” Metindeki özellikler korunur. Seçim öğrenciye bırakılmamışsa yalnız uygulama kanıtıyla a bileşeni tamamlanmış sayılmaz. |
| DYS.KY.5.3 — Betimleme işlevli fiilimsi yapıları kullanma | T.Y.5.3/b ve T.Y.5.13/b: betimleme ve bağlama uygun anlatım içinde destek | T.K.5.3/b; T.K.5.17/b | “Kahramanın karşılaştığı manzarayı kendi cümlelerinizle betimleyiniz.” Belirli fiilimsi eki veya belli sayıda fiilimsi zorunlu değildir; betimlemenin anlamı ve içeriğe uygunluğu değerlendirilir. |
| DYS.KY.5.4 — İsmin yerine geçen ifadeleri kullanma | T.Y.5.13/b: bağlama uygun söz varlığı kullanımı | T.K.5.17/b | “Olayı, kimden söz ettiğiniz anlaşılacak biçimde yeniden anlatınız.” Gereksiz ad tekrarını azaltabilir; kişi bağlantısı açık kalmalıdır. Yalnız tekrar düzeltme alıştırması bütün çıktının ölçümü sayılmaz. |
| DYS.KY.5.5 — Karşılaştırma ifadelerini kullanma | T.Y.5.7/a–b–c; gerçek düşünceyi geliştirme görevi varsa T.Y.5.12/a–b | T.K.5.10/a–b–c; koşullu olarak T.K.5.16/a–b | “İki kahramanın tehlike karşısındaki davranışlarını karşılaştırınız.” Karşılaştırmanın doğruluğu değerlendirilir; mutlaka “daha”, “oysa” gibi belirli bir sözü kullanma şartı aranmaz. |
| DYS.KY.5.6 — Özet bildiren ifadeleri kullanma | T.Y.5.10/c; okuma sonrası özet ürünü için T.O.5.21/c | T.K.5.13/c; dinleme sonrası özet ürünü için T.D.5.19/c | “Metindeki önemli bilgileri kendi cümlelerinizle özetleyiniz.” “Kısacası/özetle” kullanılabilir ama zorunlu değildir. Kısaltma, önemli bilgileri seçme ve anlamı koruma aranır; yalnız bağlaç eklemek özetleme sayılmaz. a ve b bileşenleri ancak çözümleme/seçme ayrıca gözlenirse kaydedilir. |
| DYS.KY.5.7 — Amaç bildiren ifadeleri kullanma | T.Y.5.13/b: amacı bağlama uygun ifade etme; metin yorumu gerçekten dönüştürülüyorsa T.Y.5.9/b–c | T.K.5.17/b; koşullu olarak T.K.5.12/b–c | “Kahramanın planını, neyi amaçladığı anlaşılacak biçimde kendi cümlelerinizle anlatınız.” Yalnız metinde hazır verilen amacı söylemek yazılı yorum becerisi sayılmaz; böyle bir kısa cevap T.O.5.6/b olabilir. “İçin” kullanımı tek başına puan getirmez. |
| DYS.KY.5.8 — Tahmin bildiren ifadeleri kullanma | T.Y.5.6/a–b–c | T.K.5.9/a–b–c | “Verilen olayın nasıl devam edebileceğini yazınız.” Tahmin dayanaklarla uyumlu olmalı, kesin bilgi gibi sunulmamalıdır. “Bence/galiba” sözü tek başına yeterli değildir; tek zorunlu kalıp yoktur. Okunacak metnin gösterilmeyen devamını tahmin etme görevi ayrıca T.O.5.4 kapsamında değerlendirilir. |
| DYS.KY.5.9 — Cümleleri kendi ifadeleriyle yeniden kurma | T.Y.5.9/c: gerçek yorum/dönüştürme sonrası yeniden ifade; T.Y.5.10/c veya T.O.5.21/c: önemli bilgileri koruyarak özetleme | T.K.5.12/c; T.K.5.13/c veya T.D.5.19/c | “Bu bölümde anlatılanları, önemli bilgileri koruyarak kendi cümlelerinizle özetleyiniz.” Yalnız eş anlamlı sözcük değiştirme yorumlama veya özetleme kanıtı değildir. Yoruma ait c bileşeni seçilen bakış açısıyla dönüşüm; özete ait c bileşeni önemli bilgilerin uygun akışla aktarılmasını gerektirir. |

## Bir metne uygulanırken kaydedilecekler

1. Gerçek metindeki ifade ve tam kaynak cümlesi; isim/ek benzerliğine göre otomatik uygunluk verilmez.
2. İfadenin bağlamdaki işlevi; özellikle neden–amaç, gerçek benzetme–sıradan benzerlik, kişinin tahmini–öğrencinin tahmini ayrılır.
3. Seçilen resmî çıktı, alt bileşen ve mevcut kurgu. Bu eşleştirme mevcut beş kurguyu değiştirmez; uymayan kurguya soru zorlanmaz.
4. Açık bilgi mi, çıkarım mı, üretim mi olduğu; öğrenciye gösterilecek materyal ve gerekirse ek uygulama.
5. Soru, metne dayalı cevap, kabul edilebilir karşılıklar ve asıl beceriye ait puanlama. Dil yapısı için ayrı puan üretilmez.
6. Birden fazla bağımsız dayanak varsa alternatif sorular; aynı bilgiyi farklı sözlerle tekrar sorarak çeşitlilik sayısı artırılmaz.
7. Durum: incelenmedi / metin uygun değil / ek materyal veya uygulama gerekli / soru taslağı hazır. Taslak hazır olması öğretmen onayı değildir.

## Genellememe kuralları

- T.O.5.20/a–b, bütün gramer konularının toplanacağı bir çıktı değildir: tema söz varlığı veya gerçek anlam ilişkisi gerektirir. İsim, sıfat, zamir, fiilimsi türlerini bulma otomatik olarak bu çıktıya bağlanmaz.
- T.O.5.11 ve dinleme/yazma/konuşmadaki sınıflandırma çıktıları, gramer türlerini sınamak için genel bir izin oluşturmaz. Dil yapısını bağımsız ölçmeme sınırı korunur.
- T.Y.5.16 yazım ve noktalama içindir; bütün dil bilgisi konuları bu çıktıya eklenmez. T.Y.5.15 ve T.K.5.19 uygun bağlantı ifadelerinin gerçek kullanımını destekleyebilir; katalogda bunlara resmî a/b alt bileşeni tanımlanmamıştır, yeni bileşen uydurulmaz.
- Hiçbir dil yapısı bütün metinlerde bulunmak veya mutlaka soruya dönüşmek zorunda değildir. Bu tabloda verilen koşullu bağlantılar metin incelenmeden yeşil/hazır durumuna geçmez.
- Bu çalışma sistemin eşleştirme rehberidir. Metin havuzundaki bütün kayıtların tarandığı, hazır soruların eklendiği veya menünün değiştiği iddia edilmez.
