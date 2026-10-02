import catalog from "./meb-turkce-katalog.json";

export type QuestionSkill = {
  id: string;
  name: string;
  measuredTask: string;
  examples: string[];
  exclusions: string[];
  outcomeCode: string;
};

type Profile = {
  codes: string[];
  task: string;
  examples: [string, string, string];
  exclusion: string;
};

function p(
  codes: string,
  task: string,
  examples: [string, string, string],
  exclusion: string
): Profile {
  return {
    codes: codes.split(/\s+/),
    task,
    examples,
    exclusion,
  };
}

// Kalıplar örnektir. Aynı kelimelerin geçmesi gerekmez.
// Model, öğrenciden istenen işlemin anlamını karşılaştırır.
// Kodlar yalnızca mevcut MEB kataloğunda varsa kullanılır.

const profiles: Profile[] = [
  p(
    "T.O.5.1 T.O.6.1 T.O.7.1",
    "Okuma amacına uygun materyali seçme ve seçimini gerekçelendirme.",
    [
      "Araştırman için hangi kitabı seçersin? Neden?",
      "Verilen kaynaklardan amacına uygun olanı belirle.",
      "Seçtiğin metnin ihtiyacını nasıl karşıladığını açıkla.",
    ],
    "Bir metni okuyup sorularını cevaplamak materyal seçimi değildir."
  ),

  p(
    "T.O.5.2 T.O.6.2",
    "Doğru, akıcı ve uygun hızda okuma performansı gösterme.",
    [
      "Metni uygun hız ve vurgu ile sesli oku.",
      "Duraklamalarını dikkate alarak okumanı tekrar gerçekleştir.",
      "Metni kelime atlamadan ve tekrar etmeden oku.",
    ],
    "Performans görevidir. Metin anlama sorusuna veya noktalama doldurmaya atanmaz."
  ),

  p(
    "T.O.5.3 T.O.6.3 T.O.7.2 T.8.3.4",
    "Okuma amacına uygun stratejiyi seçme veya uygulama.",
    [
      "Aradığın bilgiyi bulmak için metni gözden geçir.",
      "Metni önemli yerleri işaretleyerek oku.",
      "Okuma amacına uygun yöntemi seçip uygula.",
    ],
    "Soruda strateji seçimi veya uygulaması açıkça istenmelidir."
  ),

  p(
    "T.O.5.4 T.O.6.4 T.O.7.3 T.8.3.12",
    "Metni okumadan başlık, görsel veya ipuçlarından içeriği tahmin etme.",
    [
      "Başlığa bakarak metinde ne anlatılacağını tahmin et.",
      "Kapak görselinden hareketle olası konuyu yaz.",
      "Verilen ipuçlarıyla okuyacağın metnin içeriğini öngör.",
    ],
    "Okunmuş metnin konusunu bulma veya olay sonrasını yorumlama ile karıştırma."
  ),

  p(
    "T.O.5.5 T.O.6.5 T.O.7.4 T.8.3.5",
    "Sözcük veya söz grubunun anlamını bağlamdan belirleme.",
    [
      "Altı çizili sözcüğün buradaki anlamını yaz.",
      "Verilen açıklamaların karşılığı olan sözcükleri metinden bul.",
      "Bu söz grubunun anlamını çevresindeki cümlelerden çıkar.",
    ],
    "İsim, fiil veya sözcük yapısı belirleme anlam tahmini değildir."
  ),

  p(
    "T.O.5.6 T.O.6.6 T.O.7.5 T.8.3.14",
    "Metinde açıkça verilen bilgiyi bulma ve soruya cevap verme.",
    [
      "Metne göre makarna suyu nerelerde kullanılabilir?",
      "Metinde belirtilen uyarıları yaz.",
      "Yazarın açıkladığı nedenleri sıralayınız.",
    ],
    "Özel olarak ana düşünce, hikâye unsurları veya örtük çıkarım soruluyorsa onları seç."
  ),

  p(
    "T.O.5.7 T.O.6.7 T.8.3.27",
    "Görselde iletilen bilgi veya mesajı anlamlandırma.",
    [
      "Afişte verilmek istenen mesajı açıkla.",
      "Karikatürde hangi durum eleştiriliyor?",
      "Resimdeki ayrıntılara göre soruyu cevapla.",
    ],
    "Görsel yalnızca süs ise seçme. Görsel eksikse otomatik eşleştirme yapma."
  ),

  p(
    "T.O.5.11 T.O.6.12",
    "Metindeki unsurları belirtilen ölçütlere göre gruplandırma.",
    [
      "Verilen sözcükleri isim ve fiil olarak ayır.",
      "Metindeki unsurları belirtilen özelliklerine göre gruplandır.",
      "Grupları adlandırıp her gruba metinden örnek yaz.",
    ],
    "Sınıflandırılan unsur ve ölçüt açık olmalı. Daha özel dil bilgisi kazanımı varsa onu tercih et."
  ),

  p(
    "T.O.5.13 T.8.3.20",
    "Öyküleyici metindeki kişi, olay, yer ve zaman unsurlarını çözümleme.",
    [
      "Metnin hikâye unsurlarını yaz.",
      "Kişi, yer, zaman ve olay alanlarını doldur.",
      "Olayı ve olayın gerçekleştiği koşulları belirle.",
    ],
    "Metnin hikâye olması yeterli değildir; unsurların belirlenmesi istenmelidir."
  ),

  p(
    "T.O.5.15 T.O.6.16 T.O.7.15",
    "Metnin içeriğini temsil eden anahtar kelimeleri belirleme.",
    [
      "Metnin anahtar kelimelerini yaz.",
      "İçeriği temsil eden temel sözcükleri belirle.",
      "Kavram haritasının merkezine uygun anahtar kelimeleri yerleştir.",
    ],
    "Ana düşünce cümlesi veya sözcük anlamı sorusu değildir."
  ),

  p(
    "T.O.5.16 T.O.6.17",
    "Metnin giriş, gelişme, sonuç veya serim, düğüm, çözüm bölümlerini belirleme.",
    [
      "Metnin giriş ve sonuç bölümlerini göster.",
      "Hikâyenin serim, düğüm ve çözümünü belirle.",
      "Paragrafları metindeki görevlerine göre adlandır.",
    ],
    "Olayları sıraya koymak tek başına metnin bölümlerini çözümlemek değildir."
  ),

  p(
    "T.O.5.17 T.O.6.18",
    "Şiirin dize, bent ve diğer biçim özelliklerini inceleme.",
    [
      "Şiirin dize ve bent sayılarını yaz.",
      "Şiirin biçim özelliklerini açıklayınız.",
      "Şiirin bölüm düzenini ve varsa ses tekrarlarını göster.",
    ],
    "Şiirin ana duygusunu veya söz sanatını bulma ile karıştırma."
  ),

  p(
    "T.O.5.18 T.O.6.19 T.8.3.34",
    "Okunan metindeki düşünceyi geliştirme yollarını belirleme.",
    [
      "Paragrafta hangi düşünceyi geliştirme yolu kullanılmıştır?",
      "Tanımlama ve örneklendirme yapılan cümleleri göster.",
      "Sayısal verilerin veya alıntının kullanım amacını açıkla.",
    ],
    "Yolu metinde bulmak okuma; kendi yazısında kullanmak yazma becerisidir."
  ),

  p(
    "T.O.5.19 T.8.3.7",
    "Metinde kullanılan söz sanatını belirleme.",
    [
      "Dizelerdeki söz sanatını yaz.",
      "Kişileştirme yapılan ifadeyi bul.",
      "Benzetmenin unsurlarını göster.",
    ],
    "Her mecazlı sözcüğü otomatik olarak söz sanatı sorusu sayma."
  ),

  p(
    "T.O.5.20 T.O.6.21 T.O.7.21",
    "Metindeki söz varlığını ilişkilerinden veya dil yapılarından hareketle çözümleme.",
    [
      "Sözcüğün farklı bağlamlardaki kullanımlarını karşılaştır.",
      "Metindeki söz varlığı unsurları arasında anlam ilişkileri kur.",
      "Verilen dil yapısını metindeki örnekler üzerinden incele.",
    ],
    "Tek sözcüğün bağlamdan anlamını tahmin etme için özel anlam kazanımını seç; her dil bilgisi sorusunu buraya koyma."
  ),

  p(
    "T.O.5.22 T.O.6.27 T.O.7.28",
    "Kendi okuma sürecini değerlendirip geliştirme kararı alma.",
    [
      "Okurken zorlandığın noktaları ve nedenlerini yaz.",
      "Kullandığın okuma yönteminin işe yarayıp yaramadığını değerlendir.",
      "Sonraki okuman için bir gelişim hedefi belirle.",
    ],
    "Öz değerlendirme görevidir; metnin içeriği hakkında görüş bildirmek değildir."
  ),

  p(
    "T.Y.5.1 T.Y.6.1 T.Y.7.1",
    "Yazma sürecini hazırlık, taslak, gözden geçirme ve sonuçlandırma aşamalarıyla yönetme.",
    [
      "Yazın için plan, taslak ve son metin oluştur.",
      "Yazma aşamalarını uygulayarak metnini tamamla.",
      "Taslağını geri bildirimle geliştirip son hâlini sun.",
    ],
    "Yalnızca kısa bir cevap yazılması bütün yazma sürecini ölçmez."
  ),

  p(
    "T.Y.5.2 T.Y.6.2 T.Y.7.2",
    "Yazma amacına uygun strateji veya yöntemi seçme.",
    [
      "Yazma amacına uygun yöntemi seçip nedenini açıkla.",
      "Fikirlerini geliştirmek için uygun yazma tekniğini uygula.",
      "Seçtiğin yazma stratejisiyle taslağını oluştur.",
    ],
    "Sadece metin üretme veya konu seçme sorusuyla karıştırma."
  ),

  p(
    "T.Y.5.3 T.Y.6.3 T.Y.7.3",
    "Yazının amaç, içerik, hedef kitle ve yapısına ilişkin seçimler yapma.",
    [
      "Hedef kitlene uygun içerik planı oluştur.",
      "Yazının bölümlerini ve ele alacağın noktaları belirle.",
      "Verilen amaç için uygun metin yapısını seç.",
    ],
    "Hazır bir metnin bölümlerini bulmak okuma becerisidir."
  ),

  p(
    "T.Y.5.4",
    "Yazılı içeriği görsel, ses veya başka ortam unsurlarıyla oluşturma.",
    [
      "Yazın ile uyumlu görseller içeren bir içerik oluştur.",
      "Metin ve görseli birlikte kullanarak dijital sunum hazırla.",
      "Bir afişte yazı ile diğer ortam unsurlarını birleştir.",
    ],
    "Hazır görseli yorumlamak değil, çoklu ortam içeriği üretmek istenmelidir."
  ),

  p(
    "T.Y.5.5 T.Y.6.7",
    "Hayal gücünden yararlanarak özgün yazılı ürün oluşturma.",
    [
      "Verilen başlangıcı özgün bir hikâyeye dönüştür.",
      "Hayalî bir olay üzerine yaratıcı metin yaz.",
      "Farklı bir bakış açısıyla hikâyenin sonunu yeniden yaz.",
    ],
    "Her yazılı cevap yaratıcı yazı değildir."
  ),

  p(
    "T.Y.5.6",
    "Tahminlerini yazılı üretim veya yazılı etkileşimde kullanma.",
    [
      "Olayın devamına ilişkin tahmininle bir bölüm yaz.",
      "Öngördüğün gelişmeleri yazılı cevabında kullan.",
      "Verilen durumun olası sonucuna göre bir ileti oluştur.",
    ],
    "Okumadan önce metnin içeriğini tahmin etmek ayrı okuma becerisidir."
  ),

  p(
    "T.Y.5.8 T.Y.6.10",
    "Kendi yazısında ölçütlere dayalı sınıflandırma yapma.",
    [
      "Canlıları belirlediğin ölçütlere göre sınıflandıran bir paragraf yaz.",
      "Verilen nesneleri gruplandırıp grupları yazında açıkla.",
      "İki kategoriyi örneklerle tanıtan bir yazı oluştur.",
    ],
    "Hazır metindeki sözcükleri liste hâlinde ayırmak okuma sınıflandırmasıdır."
  ),

  p(
    "T.Y.5.13 T.Y.6.18 T.Y.7.18",
    "Kendi yazısını uygun söz varlığı kullanarak zenginleştirme.",
    [
      "Tekrarlanan sözcükleri uygun ifadelerle değiştir.",
      "Metnini uygun deyim ve farklı sözcüklerle zenginleştir.",
      "Verilen söz varlığı unsurlarını anlamına uygun yazında kullan.",
    ],
    "Hazır metindeki sözcüğün anlamını bulmak değildir."
  ),

  p(
    "T.Y.5.15 T.8.4.15",
    "Kendi yazısında anlam ilişkisine uygun bağlantı ifadeleri kullanma.",
    [
      "Cümleleri uygun geçiş ifadeleriyle birleştir.",
      "Boşluğu anlam ilişkisine uygun bağlantı ifadesiyle tamamla.",
      "Paragraflar arasında uygun geçişler kurarak metni yaz.",
    ],
    "Hazır bağlantının anlam katkısını açıklamak okuma becerisidir."
  ),

  p(
    "T.Y.5.16 T.Y.6.21 T.Y.7.21",
    "Yazım ve noktalama kurallarını uygulama veya yanlışları düzeltme.",
    [
      "Boşluklara uygun noktalama işaretlerini yaz.",
      "Cümledeki yazım yanlışlarını düzelt.",
      "Metni yazım kurallarına uygun yeniden yaz.",
    ],
    "Metinde noktalama bulunması yetmez; kural uygulaması istenmelidir."
  ),

  p(
    "T.Y.5.17 T.Y.6.22 T.Y.7.22",
    "Kendi yazma sürecini değerlendirip gelişim kararı alma.",
    [
      "Yazma sürecinde güçlü ve gelişmesi gereken yönlerini açıkla.",
      "Aldığın geri bildirime göre sonraki yazma hedefini belirle.",
      "Yazarken yaşadığın güçlüğü ve çözümünü değerlendir.",
    ],
    "Sadece hazır metindeki yanlışı düzeltmek öz değerlendirme değildir."
  ),

  p(
    "T.O.6.8 T.O.7.7",
    "Metindeki ipuçlarından açıkça söylenmeyen yakın bir anlam çıkarma.",
    [
      "Kişinin davranışından duygusu hakkında ne çıkarılabilir?",
      "Bu sözle dolaylı olarak ne anlatılmaktadır?",
      "Verilen ipuçlarına göre kişinin amacı ne olabilir?",
    ],
    "Cevap metinde açıkça verilmişse yüzey anlamını seç."
  ),

  p(
    "T.O.6.9 T.O.7.8",
    "Birden fazla ipucunu birleştirerek derin anlam veya gerekçeli sonuç çıkarma.",
    [
      "Metindeki farklı ipuçlarından hareketle yazarın yaklaşımını değerlendir.",
      "Birden fazla olayı ilişkilendirerek çıkarımını gerekçelendir.",
      "Örtük mesajı metinden kanıtlarla açıklayınız.",
    ],
    "Basit bir bilgi bulma veya tek ipucuyla yakın çıkarım yeterli değildir."
  ),

  p(
    "T.O.6.10",
    "Aynı metindeki unsurları ortak ölçütlerle karşılaştırma.",
    [
      "Metindeki iki kişiyi davranışları bakımından karşılaştır.",
      "Anlatılan iki durumun benzer ve farklı yönlerini yaz.",
      "Önceki ve sonraki durumu aynı ölçütlerle incele.",
    ],
    "İki ayrı metnin karşılaştırılması bu tür değildir."
  ),

  p(
    "T.O.6.11 T.8.3.23",
    "İki veya daha fazla metni ortak ölçütlerle karşılaştırma.",
    [
      "İki metni konu ve anlatım bakımından karşılaştır.",
      "Metinlerin ortak ve farklı düşüncelerini yaz.",
      "Aynı konuya yaklaşımlarını kanıtlarıyla karşılaştır.",
    ],
    "Tek metindeki iki kişiyi karşılaştırmak metinler arası değildir."
  ),

  p(
    "T.O.6.23 T.8.3.13",
    "Okunan metnin önemli bilgilerini koruyarak kısaltılmış anlatım oluşturma.",
    [
      "Metni ana noktalarını koruyarak özetle.",
      "Hikâyeyi temel olaylarıyla kısaca anlat.",
      "Ayrıntıları çıkarıp metnin kısa özetini yaz.",
    ],
    "Bir soruya kısa cevap veya yalnızca ana fikir yazmak özet değildir."
  ),

  p(
    "T.Y.6.4",
    "Ön bilgilerini yeni yazılı içerikle ilişkilendirerek kullanma.",
    [
      "Önceden bildiklerini kullanarak açıklayıcı bir paragraf yaz.",
      "Deneyimlerinle yeni bilgileri ilişkilendiren bir metin oluştur.",
      "Konu hakkındaki ön bilgilerinle yazılı cevabını geliştir.",
    ],
    "Ön bilgi kullanımı açıkça istenmiyorsa her yazıya atanmaz."
  ),

  p(
    "T.Y.6.5",
    "Yazılı iletişimde duruma uygun tepki veya cevap üretme.",
    [
      "Bu davete uygun bir cevap yaz.",
      "Arkadaşının mesajına duruma uygun yanıt oluştur.",
      "Verilen isteğe saygılı bir kabul veya ret cevabı yaz.",
    ],
    "Metin anlama sorusuna cevap vermek kişiler arası yazılı etkileşim değildir."
  ),

  p(
    "T.Y.6.9",
    "Kendi yazısında iki veya daha fazla unsuru karşılaştırma.",
    [
      "İki ulaşım aracını karşılaştıran paragraf yaz.",
      "Benzerlik ve farklılıkları kullanarak bir yazı oluştur.",
      "İki seçeneği ortak ölçütlerle karşılaştırıp yazılı anlat.",
    ],
    "Hazır metindeki karşılaştırmayı belirlemek ayrı okuma becerisidir."
  ),

  p(
    "T.Y.6.11",
    "Bir konuya ilişkin yorumunu yazılı ve gerekçeli ifade etme.",
    [
      "Bu görüş hakkındaki yorumunu gerekçeleriyle yaz.",
      "Verilen olayla ilgili değerlendirmeni yazılı anlat.",
      "Kendi bakış açını destekleyen bir paragraf oluştur.",
    ],
    "Metindeki bilgiyi aynen aktarmak yorum değildir."
  ),

  p(
    "T.Y.6.17",
    "Kendi yazısında düşünceyi geliştirme yollarından yararlanma.",
    [
      "Görüşünü örneklerle destekleyen bir paragraf yaz.",
      "Tanımlama ve karşılaştırma kullanarak açıklama oluştur.",
      "Verilen sayısal verilerle düşünceni destekle.",
    ],
    "Hazır metindeki yöntemi bulmak ayrı okuma becerisidir."
  ),

  p(
    "T.O.7.14",
    "Bilgilendirici metnin yapısından yararlanarak önemli bilgileri belirleme.",
    [
      "Metnin neden-sonuç yapısındaki temel bilgileri göster.",
      "Sorun-çözüm düzeninden hareketle önemli noktaları çıkar.",
      "Karşılaştırmalı metin yapısındaki esas bilgileri belirle.",
    ],
    "Anahtar sözcük bulma veya sıradan bilgi sorusundan ayırt et."
  ),

  // 8. sınıf: mevcut katalogdaki T.8 kodları.
  // Yeni programın T.O.8 kodlarıyla karıştırılmaz.

  p(
    "T.8.3.1",
    "Noktalama işaretlerine uygun duraklama ve tonlamayla okuma.",
    [
      "Metni noktalama işaretlerine dikkat ederek sesli oku.",
      "Duraklama yerlerini uygulayarak metni tekrar oku.",
      "Soru ve ünlem cümlelerini uygun tonlamayla oku.",
    ],
    "Okuma performansıdır; noktalama işareti yazma sorusu değildir."
  ),

  p(
    "T.8.3.2",
    "Metnin türüne uygun okuma performansı gösterme.",
    [
      "Şiiri türüne uygun vurgu ve tonlamayla oku.",
      "Diyaloğu kişilerin konuşma özelliklerine uygun oku.",
      "Bilgilendirici metni türün gerektirdiği biçimde oku.",
    ],
    "Metin türünü isimlendirmek ile türüne uygun okumak farklıdır."
  ),

  p(
    "T.8.3.3",
    "Farklı yazı karakterleriyle sunulan yazıları okuyabilme.",
    [
      "El yazısıyla verilmiş metni oku.",
      "Farklı karakterlerdeki ifadeleri doğru biçimde oku.",
      "Değişik yazı biçimleriyle sunulan kısa yazıları oku.",
    ],
    "Yazı karakterinin vurgu amacıyla kullanımını açıklamak değildir."
  ),

  p(
    "T.8.3.6",
    "Deyim, atasözü veya özdeyişin metne anlam katkısını açıklama.",
    [
      "Bu atasözü metindeki düşünceyi nasıl destekliyor?",
      "Deyimin metne kattığı anlamı açıkla.",
      "Özdeyişin kullanılış amacını belirt.",
    ],
    "Kendi yazısında deyim kullanma veya sadece sözlük anlamı bulma değildir."
  ),

  p(
    "T.8.3.8",
    "Hazır metindeki anlatım bozukluğunu belirleme.",
    [
      "Cümledeki anlatım bozukluğunu bul.",
      "Anlam veya yapı bakımından sorunlu ifadeyi göster.",
      "Anlatım bozukluğunun nedenini açıkla.",
    ],
    "Yalnızca yazım veya noktalama yanlışı anlatım bozukluğu değildir."
  ),

  p(
    "T.8.3.9",
    "Fiilimsileri ve cümledeki işlevlerini belirleme.",
    [
      "Fiilimsileri bulup türlerini yaz.",
      "Altı çizili fiilimsinin cümledeki görevini açıkla.",
      "İsim-fiil, sıfat-fiil ve zarf-fiil örneklerini ayır.",
    ],
    "Çekimli fiil, isim-fiil veya kalıcı isim ayrımını bağlamla değerlendir."
  ),

  p(
    "T.8.3.10",
    "Hazır metindeki geçiş ve bağlantı ifadesinin anlam katkısını açıklama.",
    [
      "Ancak sözcüğü cümleler arasında nasıl bir ilişki kuruyor?",
      "Bağlantı ifadesinin metne katkısını açıkla.",
      "Bu geçiş kaldırılırsa anlam ilişkisi nasıl değişir?",
    ],
    "Boşluğa bağlantı yazma ve kendi yazısında kullanma ayrı yazma becerisidir."
  ),

  p(
    "T.8.3.11",
    "Hazır metindeki anlatım biçimini belirleme.",
    [
      "Paragrafta kullanılan anlatım biçimini yaz.",
      "Betimleme yapılan bölümü göster.",
      "Öyküleme ve açıklama bölümlerini ayırt et.",
    ],
    "Kendi metninde anlatım biçimi kullanmak veya düşünceyi geliştirme yolu bulmak değildir."
  ),

  p(
    "T.8.3.15",
    "Okunan metne ilişkin uygun sorular oluşturma.",
    [
      "Metnin içeriğiyle ilgili iki soru yaz.",
      "Cevabı metinde bulunan bir soru oluştur.",
      "Metni anlamayı sağlayacak sorular hazırla.",
    ],
    "Öğrencinin hazır soruyu cevaplaması ile soru üretmesini ayırt et."
  ),

  p(
    "T.8.3.16",
    "Okunan metnin ele aldığı konuyu belirleme.",
    [
      "Metnin konusunu yaz.",
      "Bu paragrafta ne üzerinde durulmaktadır?",
      "Şiirde ele alınan konuyu belirt.",
    ],
    "Yazarın vermek istediği mesaj ana fikirdir; konu ile karıştırma."
  ),

  p(
    "T.8.3.17",
    "Metnin ana fikrini veya şiirin ana duygusunu belirleme.",
    [
      "Metnin ana düşüncesini yaz.",
      "Yazarın vermek istediği temel mesaj nedir?",
      "Şiirin ana duygusunu belirt.",
    ],
    "Konu, yardımcı fikir ve anahtar kelime değildir."
  ),

  p(
    "T.8.3.18",
    "Ana düşünceyi destekleyen yardımcı fikirleri belirleme.",
    [
      "Metindeki yardımcı düşünceleri yaz.",
      "Ana fikri destekleyen görüşleri belirle.",
      "Paragrafın destekleyici düşüncelerini göster.",
    ],
    "Tek bir ana mesajı bulmak ana fikir kazanımıdır."
  ),

  p(
    "T.8.3.19",
    "Okunan hazır metnin içeriğine uygun başlık belirleme.",
    [
      "Metne uygun bir başlık yaz.",
      "İçeriği kapsayan iki farklı başlık öner.",
      "Bu başlığın metne uygunluğunu gerekçelendir.",
    ],
    "Kendi yazdığı metne başlık koymak ayrı yazma kazanımıdır."
  ),

  p(
    "T.8.3.21",
    "Metnin içeriğini yorumlayıp gerekçeli değerlendirme yapma.",
    [
      "Yazarın yaklaşımını kendi düşüncelerinle değerlendir.",
      "Metindeki görüşe katılıp katılmadığını gerekçelendir.",
      "Anlatılan durumu farklı bir bakış açısıyla yorumla.",
    ],
    "Açık bilgiyi bulmak veya tek bir örtük anlam çıkarmak ile ayırt et."
  ),

  p(
    "T.8.3.22",
    "Metinde ele alınan soruna farklı çözümler üretme.",
    [
      "Metindeki soruna farklı bir çözüm öner.",
      "Yazarın önerisinden başka ne yapılabilir?",
      "Sorunu azaltacak iki uygulanabilir öneri yaz.",
    ],
    "Metinde zaten verilen çözümü bulmak yeni çözüm üretmek değildir."
  ),

  p(
    "T.8.3.24",
    "Gerçek ve kurgusal unsurları ayırt etme.",
    [
      "Gerçek ve hayal ürünü unsurları ayır.",
      "Gerçekte gerçekleşemeyecek olayı belirle.",
      "Metindeki kurgusal ayrıntıları göster.",
    ],
    "Öznel-nesnel veya doğru-yanlış ayrımıyla karıştırma."
  ),

  p(
    "T.8.3.25",
    "Metindeki ipuçlarından çıkarım yapma ve anlam ilişkilerini belirleme.",
    [
      "Kişinin davranışından hangi sonuç çıkarılabilir?",
      "Metindeki neden-sonuç veya amaç-sonuç ilişkisini açıkla.",
      "İfadeyi öznel, nesnel veya koşul anlamı bakımından incele.",
    ],
    "Bu katalogda açıklamalarına bağlı anlam ilişkilerini kapsar; konu üzerinden kod seçme."
  ),

  p(
    "T.8.3.26",
    "Metin türünü ayırt edip özellikleriyle gerekçelendirme.",
    [
      "Metnin türünü belirt.",
      "Bu metnin neden anı olduğunu açıkla.",
      "Verilen metinleri tür özelliklerine göre ayır.",
    ],
    "Anlatım biçimi veya düşünceyi geliştirme yolu değildir."
  ),

  p(
    "T.8.3.28",
    "Önemli bilgilerin metinde nasıl vurgulandığını açıklama.",
    [
      "Koyu yazılan ifadelerin kullanım amacını açıkla.",
      "Yazar önemli noktaları hangi yollarla vurgulamıştır?",
      "Tekrarların dikkat çekmedeki işlevini belirt.",
    ],
    "Farklı yazı karakterini okuyabilmek veya ana fikir bulmak değildir."
  ),

  p(
    "T.8.3.29",
    "Medya metninin amacı, hedef kitlesi ve iletisini çözümleme.",
    [
      "Reklamın hedef kitlesini ve amacını belirle.",
      "Haber metninin sunuluş biçimini incele.",
      "Medya iletisindeki yönlendirmeyi açıkla.",
    ],
    "Her görsel sorusunu medya analizi sayma."
  ),

  p(
    "T.8.3.30",
    "Bilgiye ulaşmak için kaynakları işlevine uygun kullanma.",
    [
      "Aradığın bilgiyi uygun kaynaktan bul.",
      "Sözlük veya dizini kullanarak bilgiye ulaş.",
      "Araştırma sorusuna uygun kaynakları kullanıp sonucu belirt.",
    ],
    "Kaynağın güvenilirliğini değerlendirmek ayrı kazanımdır."
  ),

  p(
    "T.8.3.31",
    "Bilgi kaynağının güvenilirliğini ölçütlerle sorgulama.",
    [
      "Bu kaynağın güvenilirliğini gerekçeleriyle değerlendir.",
      "İki kaynaktan hangisinin daha güvenilir olduğunu açıkla.",
      "Yazar, tarih ve kanıtlar bakımından kaynağı incele.",
    ],
    "Kaynakta bilgiyi bulmak tek başına güvenilirlik sorgulaması değildir."
  ),

  p(
    "T.8.3.32",
    "Grafik, tablo veya çizelgedeki verileri yorumlama.",
    [
      "Tablodaki verilere göre değişimi açıkla.",
      "Grafikteki iki değeri karşılaştırıp sonucu yaz.",
      "Çizelgeden hareketle soruyu cevapla.",
    ],
    "Tablo oluşturmak ayrı yazma becerisidir. Veri görseli eksikse tahmin etme."
  ),

  p(
    "T.8.3.33",
    "Edebî eserin yazılı hâliyle medya uyarlamasını karşılaştırma.",
    [
      "Hikâye ile film uyarlamasının farklarını yaz.",
      "Yazılı metinle sahne sunumunu karşılaştır.",
      "Uyarlamada değiştirilen unsurları belirt.",
    ],
    "İki yazılı metnin karşılaştırılmasından ayırt et."
  ),

  p(
    "T.8.3.35",
    "Hazır metindeki iş veya işlem sırasını anlama.",
    [
      "Metindeki işlemleri gerçekleşme sırasına göre yaz.",
      "Tarifte önce ve sonra yapılacakları belirt.",
      "Verilen yönergedeki eksik işlem basamağını bul.",
    ],
    "Kendi yönergesini yazmak ayrı yazma kazanımıdır."
  ),

  p(
    "T.8.4.1",
    "Şiir biçiminde yazılı ürün oluşturma.",
    [
      "Verilen konuda bir şiir yaz.",
      "Belirlenen duyguyu anlatan iki dörtlük oluştur.",
      "Başlangıç dizelerini bir şiire tamamla.",
    ],
    "Hazır şiirin biçimini veya duygusunu incelemek değildir."
  ),

  p(
    "T.8.4.2",
    "Bilgi verme amacıyla düzenli ve açıklayıcı metin oluşturma.",
    [
      "Su tasarrufu hakkında bilgilendirici metin yaz.",
      "Bir kavramı açıklayan giriş, gelişme ve sonuçlu yazı oluştur.",
      "Verilen bilgileri kullanarak açıklayıcı bir metin hazırla.",
    ],
    "Kısa bilgi sorusuna cevap vermek her zaman bilgilendirici metin üretimi değildir."
  ),

  p(
    "T.8.4.3",
    "Olay örgüsü ve hikâye unsurlarıyla anlatı oluşturma.",
    [
      "Verilen kişilerle bir hikâye yaz.",
      "Olayı serim, düğüm ve çözümle anlat.",
      "Hikâyenin eksik bölümünü olay örgüsüne uygun tamamla.",
    ],
    "Hazır hikâyenin unsurlarını bulmak ayrı okuma kazanımıdır."
  ),

  p(
    "T.8.4.4",
    "Yazma stratejisini uygulayarak ürün oluşturma.",
    [
      "Notlarından hareketle bir yazı oluştur.",
      "Verilen yazma tekniğini uygulayarak metin yaz.",
      "Planlı yazma aşamalarını kullanıp taslağını tamamla.",
    ],
    "Strateji uygulaması açıkça istenmelidir; her yazıya atanmaz."
  ),

  p(
    "T.8.4.5",
    "Kendi anlatımını grafik veya tabloyla destekleme.",
    [
      "Yazını destekleyen bir tablo oluştur.",
      "Verileri grafikle sunup yazına ekle.",
      "Açıklamanla uyumlu çizelge hazırla.",
    ],
    "Hazır grafik veya tabloyu yorumlamak ayrı okuma kazanımıdır."
  ),

  p(
    "T.8.4.6",
    "Bir işin yapılmasını işlem basamaklarıyla yazma.",
    [
      "Bir tarifin uygulanışını adım adım yaz.",
      "Oyunun kurallarını işlem sırasıyla anlat.",
      "Bir aracın kullanım yönergesini oluştur.",
    ],
    "Hazır metindeki işlem sırasını bulmak okuma kazanımıdır."
  ),

  p(
    "T.8.4.7",
    "Kendi yazısını atasözü, deyim veya özdeyişle zenginleştirme.",
    [
      "Uygun bir atasözü kullanarak paragraf yaz.",
      "Verilen deyimi anlamına uygun yazında kullan.",
      "Görüşünü bir özdeyişle destekleyen yazı oluştur.",
    ],
    "Hazır metindeki deyimin katkısını açıklamak değildir."
  ),

  p(
    "T.8.4.8",
    "Yazılı anlatımda mizahi unsurlar kullanma.",
    [
      "Mizahi bir olay anlatısı yaz.",
      "Diyaloğu güldürücü unsurlarla tamamla.",
      "Gündelik bir durumu mizahi bakışla anlat.",
    ],
    "Komik bir metni okumak veya yorumlamak değildir."
  ),

  p(
    "T.8.4.9",
    "Kendi yazısında uygun anlatım biçimini kullanma.",
    [
      "Bir yeri betimleyen paragraf yaz.",
      "Bir görüşü tartışmacı anlatımla savun.",
      "Olayı öyküleyici anlatımla aktar.",
    ],
    "Hazır paragrafın anlatım biçimini bulmak değildir."
  ),

  p(
    "T.8.4.10",
    "Yerleşmemiş yabancı sözcükler yerine Türkçe karşılıklarını kullanma.",
    [
      "Yabancı sözcükleri Türkçe karşılıklarıyla değiştir.",
      "Verilen ifadeleri uygun Türkçe sözcüklerle yeniden yaz.",
      "Metnindeki yabancı kelimelerin Türkçe karşılıklarını kullan.",
    ],
    "Sözcük anlamı tahmini veya genel yazım yanlışı değildir."
  ),

  p(
    "T.8.4.12",
    "Amaca uygun kısa yazılı ileti oluşturma.",
    [
      "Kısa bir duyuru yaz.",
      "Verilen durum için bir tebrik mesajı oluştur.",
      "Uygun bir davet veya kısa e-posta yaz.",
    ],
    "Her kısa cevap bir ileti türü üretmek değildir."
  ),

  p(
    "T.8.4.13",
    "Kendi yazdığı içeriğe uygun başlık belirleme.",
    [
      "Yazdığın metne uygun bir başlık koy.",
      "Taslağın için içerikle uyumlu başlık öner.",
      "Kendi yazının başlığını gerekçelendir.",
    ],
    "Hazır okuma metnine başlık bulmak ayrı okuma kazanımıdır."
  ),

  p(
    "T.8.4.14",
    "Araştırma sonuçlarını düzenli bir yazılı sunuma dönüştürme.",
    [
      "Araştırma bulgularını rapor olarak yaz.",
      "Topladığın verilerle sonuç yazısı oluştur.",
      "Kaynaklarını belirterek araştırmanı yazılı sun.",
    ],
    "Hazır metindeki bilgiyi bulmak araştırma raporu değildir."
  ),

  p(
    "T.8.4.16",
    "Kendi yazısının içerik, dil veya düzenini gözden geçirip düzeltme.",
    [
      "Taslağını dil ve içerik bakımından düzenle.",
      "Tekrarları giderip paragraf düzenini iyileştir.",
      "Geri bildirimlere göre yazını yeniden düzenle.",
    ],
    "Sadece hazır cümlede anlatım bozukluğu bulmakla aynı değildir."
  ),

  p(
    "T.8.4.17",
    "Yazılı ürününü uygun ortam ve hedef kitleyle paylaşma.",
    [
      "Yazını sınıf panosunda paylaş.",
      "Metnini uygun dijital ortamda okuyuculara sun.",
      "Yazını paylaşacağın ortamı seçip paylaşımı gerçekleştir.",
    ],
    "Paylaşma performansıdır; yalnızca metin yazmakla ölçülemez."
  ),

  p(
    "T.8.4.18",
    "Cümlenin ögelerini ayırt etme.",
    [
      "Cümleyi ögelerine ayır.",
      "Özne ve yüklemi belirle.",
      "Altı çizili bölümün cümledeki görevini yaz.",
    ],
    "Sözcük türü, fiilimsi veya cümle türüyle karıştırma."
  ),

  p(
    "T.8.4.19",
    "Cümleyi yüklem, anlam veya yapı özellikleriyle sınıflandırma.",
    [
      "Cümlenin türünü belirtilen ölçütlere göre yaz.",
      "İsim ve fiil cümlelerini ayırt et.",
      "Cümleyi kurallılık ve anlam bakımından incele.",
    ],
    "Cümlenin ögelerini bulmak veya fiil çatısını belirlemek değildir."
  ),

  p(
    "T.8.4.20",
    "Fiilin çatı özelliğini ve anlam üzerindeki etkisini belirleme.",
    [
      "Fiilin çatı özelliğini belirt.",
      "Etken ve edilgen anlatımın anlam farkını açıkla.",
      "Geçişli ve geçişsiz fiilleri cümle içinde ayırt et.",
    ],
    "Fiilimsi, zaman eki veya cümle türü sorusu değildir."
  ),
];

export function skillsFor(
  grade: number,
  program: string
): Array<QuestionSkill & { outcomeTitle: string }> {
  const normalizedProgram = program
    .replace(/\s/g, "")
    .replace(/[-–—]/g, "-");

  const catalogProgram = catalog.year
    .replace(/\s/g, "")
    .replace(/[-–—]/g, "-");

  if (
    ![5, 6, 7, 8].includes(grade) ||
    normalizedProgram !== catalogProgram
  ) {
    return [];
  }

  return catalog.outcomes
    .filter((outcome) => outcome.grade === grade)
    .flatMap((outcome) => {
      const profile = profiles.find((item) =>
        item.codes.includes(outcome.code)
      );

      if (!profile) return [];

      return [
        {
          id: outcome.code,
          name: outcome.title,
          measuredTask: profile.task,
          examples: [...profile.examples],
          exclusions: [
            profile.exclusion,
            "Metinde konunun geçmesi yeterli değildir; yönergede bu işlem istenmelidir.",
            "Özel beceri açıkça soruluyorsa genel metin anlama yerine özel beceriyi seç.",
          ],
          outcomeCode: outcome.code,
          outcomeTitle: outcome.title,
        },
      ];
    });
}