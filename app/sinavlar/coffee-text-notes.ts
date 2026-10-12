import type {ReadingText,ReadingPreparationNotes} from "./reading-bank";
const url="https://bilimgenc.tubitak.gov.tr/makale/kahve-neden-hepimizi-ayni-sekilde-etkilemiyor";
export function canExplainCoffeeText(text:ReadingText){
 return text.title==="Kahvenin Etkileri"&&text.source.includes(url)&&!text.preparationNotes;
}
export function explainCoffeeText(text:ReadingText):ReadingText{
 if(!canExplainCoffeeText(text))return text;
 const preparationNotes:ReadingPreparationNotes={
  treatment:"Kaynak makalenin kafeine verilen bireysel yanıtları ele alan başlangıç bölümünden seçilmiş metin. Buradaki açıklamalar kayıtlı bölüm içindir; makalenin tamamını kapsamaz.",
  sourceTitle:"Kahve Neden Hepimizi Aynı Şekilde Etkilemiyor?",
  sourcePublisher:"TÜBİTAK Bilim Genç",
  sourceUrl:url,
  sourceDate:"2026-10-01",
  sourceInspection:"Kaynak makalenin yazarı ve tarihi doğrulandı. Havuzdaki bölüm kaynakla karşılaştırıldı; makalenin daha sonraki reseptör ve enzim açıklamaları bu kayıtta bulunmuyor.",
  vocabulary:["etken","yanıt","bireysel","tüketim","alışkanlık","düzenli"],
  structure:"Bilgilendirici ve açıklayıcı metin. Önce kişiden kişiye değişen etki belirtiliyor; ardından alışkanlıklar, tüketim miktarı ve zamanı, uyku düzeni, ilaçlar, fizyolojik ve genetik özellikler sıralanıyor. Son bölümde tek bir açıklamanın yeterli olmadığı vurgulanıyor. Çok etkenli bir neden-sonuç açıklaması bulunuyor.",
  candidates:[
   {component:"T.O.5.6/b",evidence:"Kafeine verilen yanıtı etkileyebilen unsurlar doğrudan sıralanıyor. Öğrenciden metinde belirtilen belirli etkenleri bulması istenebilir; dışarıdan biyoloji bilgisi gerekmez."},
   {component:"T.O.5.14/a",evidence:"Kişisel farklılıkları açıklayan ana bilgi ile bu açıklamayı destekleyen etkenler ayırt edilebilir. Öğrenci ana açıklamayı ve onu destekleyen önemli bilgileri belirleyebilir."},
   {component:"T.O.5.14/b",evidence:"Kafeine verilen yanıt ile miktar, zaman, alışkanlık ve genetik özellikler arasındaki ilişkiler açıklanıyor. Birden fazla etkenin aynı yanıtı etkileyebileceği metne dayanarak gösterilebilir."},
   {component:"T.O.5.15/a",evidence:"Kafein, bireysel yanıt ve genetik farklılık gibi ifadeler metnin içeriğini temsil eden anahtar kelime adaylarıdır. Öğrencinin seçimi, metnin ana konusuyla uyumu üzerinden değerlendirilmelidir."},
   {component:"T.O.5.15/b",evidence:"Seçilen anahtar kelimenin metnin hangi düşüncesini temsil ettiği açıklanabilir. Yalnız kelimeyi sıralamak yerine içerikle bağlantısı görünür olmalıdır."},
   {component:"T.O.5.21/c",evidence:"Etkenlerin tamamını tek tek kopyalamadan, farklı yanıtların tek nedenle açıklanamayacağı düşüncesini koruyan kısa bir özet yazılabilir. Özet, kayıtlı bölümün bilgi akışına dayanmalıdır."}
  ],
  limits:"CYP1A2, fizyolojik özellik, metabolize edilme ve tolerans ifadeleri 5. sınıf için teknik olabilir; sorunun cevabı bu terimlerin dışarıdan bilinmesine bağlanmamalıdır. Bu bölümde sözlük veya yeterli anlam ipucu bulunmadığından teknik sözcüklerin anlamını tahmin ettirme bileşeni doğrudan etiketlenmedi. Kişilerin farklı tepkileri anlatılsa da iki somut kişinin verileri karşılaştırılmadığından karşılaştırma kurgusu için ek materyal gerekir. Yüzey anlamda açıkça verilen düşünce zorla üst düzey çıkarım diye sunulmaz. Metin kahve tüketme önerisi veya sağlık yönlendirmesi olarak kullanılmaz.",
  readiness:"soru tasarımı için inceleme adayı; teknik söz varlığı açısından düzey kontrolü gerekli",
  wordCount:text.text.trim().split(/\s+/u).length,
  teacherApproved:false
 };
 return {...text,genre:"information",subtype:"Makale",author:"Yaren Toramanoğlu",preparationNotes};
}
