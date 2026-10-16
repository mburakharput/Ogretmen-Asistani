// Editorial decisions for these exact bank versions. This is not a text classifier.
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto'),assert=require('node:assert/strict'),ts=require('typescript');
require.extensions['.ts']=(m,f)=>m._compile(ts.transpileModule(fs.readFileSync(f,'utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022,esModuleInterop:true}}).outputText,f);
const texts=require('./reviewed-reading-fixtures.cjs')('surface');
const catalog=require('../app/sinavlar/reviewed-reading-blueprints.json');
const blueprints=catalog.records.filter(b=>b.outcomeCode==='T.O.5.6');
const target=path.join(__dirname,'../app/sinavlar/surface-meaning-reviews.json');
const previous=fs.existsSync(target)?JSON.parse(fs.readFileSync(target,'utf8')):null;
const {assertReviewedSource,sourceHash}=require('./reviewed-source-transition.cjs');
if(previous){assert.equal(previous.blueprintVersion,catalog.version);assert.ok(previous.texts.every(r=>texts.some(t=>t.id===r.textId)));for(const t of texts)assertReviewedSource(previous.texts.find(r=>r.textId===t.id),t,catalog.version);}
const id=key=>key.startsWith('B')||/^O00|^O010$|^O017$/.test(key)?`maarif-local-text-v1-${key}`:key.startsWith('N')?`maarif-local-literature-v2-${key}`:key.startsWith('H')?`maarif-local-history-v1-O${key.slice(1)}`:key.startsWith('F')?`maarif-local-folktale-v1-O${key.slice(1)}`:key.startsWith('S')||/^O01[1-6]$/.test(key)?`maarif-local-turkish-v1-${key}`:key;
const decisions=new Map();
function q(key,task,question,answer,evidence,accepted,wrong,criteria){
 const naturalAnswers={
  'Birlikte durursanız':'Birlikte durarak.',
  'Kim şu yolcunun pelerinini çıkartırsa':'Yolcunun pelerinini çıkarmasını sağlamalıdır.',
  'durmasını söyleyen sözler duyulunca':'Tencereye durmasını söyleyen sözler söylendiğinde.',
  'Başını otlara doğru eğdiğinde bile':'Başlarını otlara doğru eğdiklerinde bile.',
  'Yakındaki bir kaynak için':'Besin kaynağı yakında olduğunda.',
  'Daha uzaktaki bir kaynak için':'Besin kaynağı uzakta olduğunda.',
  'İlk sayfalarda kişisel bilgileriniz yazıyorsa':'İlk sayfalarda kişisel bilgiler varsa.',
  'Öğrenci sayısını önceden bildirmemiz veya bir belge hazırlamamız gerekiyorsa':'Öğrenci sayısını önceden bildirmek veya bir belge hazırlamak gerekirse.',
  'Okursan':'Deniz kitabı okursa.',
  'yalnız akıllı ve görevine uygun kişilerin':'Yalnız akıllı ve görevine uygun kişiler.',
  'Bu yardım sürdükçe':'Küçük yardımcıların yardımı sürdükçe.',
  'Başaramazsa':'Sazına keklik kondurmayı başaramazsa.',
  'Seni sokarsam':'Kurbağayı sokarsa.',
  'yerini kimseye söylememesi koşuluyla':'Şahmeran’ın yerini kimseye söylememesi koşuluyla.',
  'Katılmak isteyenler; Kitap getirmeyenler de':'İsteyen herkes katılabilir. Kitap getirmeyenler de katılabilir.',
  'Ayrılırsanız':'Birbirlerinden ayrılırlarsa.'
 };
 answer=naturalAnswers[answer]||answer;
 const t=texts.find(t=>t.id===id(key));assert.ok(t,key);
 const taskId=`reviewed-reading:T.O.5.6:${task}`;assert.ok(blueprints.some(b=>b.id===taskId),task);
 const quotes=Array.isArray(evidence)?evidence:[evidence];for(const quote of quotes)assert.ok(t.text.includes(quote),`${t.title}: ${quote}`);
 const mapKey=t.id+'|'+taskId,items=decisions.get(mapKey)||[];
 assert.ok(!items.some(d=>d.question===question),`Aynı soru yeniden yazılamaz: ${mapKey}`);
 const measures=criteria||[`Sorulan açık bilgiyi anlamını koruyarak belirtme: ${answer}`];
 items.push({id:'surface-'+crypto.createHash('sha256').update(mapKey+'|'+question+(sourceHash(t,catalog.version)?'|'+sourceHash(t,catalog.version):'')).digest('hex').slice(0,16),question,answer,evidence:quotes,criteria:measures.map((criterion,n)=>({criterion,points:Math.floor(10/measures.length)+(n<10%measures.length?1:0)})),maxPoints:10,acceptedAlternatives:accepted,wrongExamples:wrong});
 decisions.set(mapKey,items);
}
function place(key,question,quote,wrong){
 const proper=/^(Hoca|Tom|Cahit|Porto|Ece|Ala|Kıyan|Bozoklar|Dirse|Köroğlu|Sarıkız|Tüydeş|Kızkalesi|Göksu|Nezahet|Keloğlan|Cemşab|Lokman|Yusuf|Üçoklar|Dede|Pamuk|Şerife|Tuğla|Güneş|Rüzgâr|Tilki|Turna|Meşe|Tavşan)/u.test(question);
 const wording=proper?question:question[0].toLocaleLowerCase('tr')+question.slice(1);
 const answers={'meydandaki':'Meydanda.','kıyıdaki':'Kıyıda.','kasabalarındaki':'Kasabalarında.','panayırdaki':'Panayırda.','Ankara’daki':'Ankara’da.', 'nemli bir yüzeydeki':'Nemli bir yüzeyde.', 'Küçük bir akarsuyun geçtiği vadiye':'Küçük bir akarsuyun geçtiği vadide.', 'Aradan günler geçmiş':'Günler sonra.', 'çeşmenin yanındaki':'Çeşmenin yanında.', 'Silifke yakınlarındaki':'Silifke yakınlarında.', 'Hoca’nın kapısını':'Hoca’nın kapısına.', 'annemin odasına':'Annesinin odasına.', 'Üstündeki dalda':'Irmağın üzerindeki bir dalda.', 'kayığına':'Adem Amca’nın kayığına.', 'denizin ortasındaki küçük adacığa':'Denizin ortasındaki küçük adacıkta.', 'bal dolu bir mağara':'Bal dolu bir mağaraya.', 'Ceyhan Nehri üzerindeki Misis Köprüsü’ne':'Ceyhan Nehri üzerindeki Misis Köprüsü’nde.', 'İtil Irmağı’nın kıyısına':'İtil Irmağı’ndan.', 'Hulin adında bir dağ':'Hulin Dağı’nın.'};
 const answer=question==='Kız, yaşlı kadınla nerede karşılaşmıştır?'?'Ormanda.':answers[quote]||quote;
 q(key,'a:1','Metne göre '+wording,answer,quote,[answer.replace(/[.!]$/,'')],[wrong],['Sorulan yer veya zamanı anlamını koruyarak belirtme: '+answer]);
}
// Place and time: one explicit clue is enough; no inferred season, exact hour or location.
place('B001','Ağaçların altında renkli yapraklar ne zaman görülmektedir?','Sonbaharda','İlkbaharda.');
place('B002','Keçi nerede otlamaktadır?','Açık arazide','Ahırda.');
place('B003','Arı nerede dans etmektedir?','Peteğin üzerinde','Çiçeğin üzerinde.');
place('O001','Fare, aslanın yüzünden ne zaman geçmiştir?','Bir gün','Gece yarısı.');
place('O002','Hikâye ne zaman geçmektedir?','Günün birinde','Gece yarısı.');
place('O003','Rüzgâr ile Güneş ne zaman tartışmıştır?','Bir zamanlar','Kış sabahı.');
place('O004','Turna, Tilki’yi ne zaman yemeğe çağırmıştır?','Bir başka akşam','Ertesi sabah.');
place('O005','Baba, oğullarından ne zaman dal getirmelerini istemiştir?','Bir gün','Pazar sabahı.');
place('O006','Kız, yaşlı kadınla nerede karşılaşmıştır?','ormana','Pazarda.');
place('O007','Tavşan uyumak için nereye uzanmıştır?','yol kenarına','Bitiş çizgisinde.');
place('O008','Meşe nereye devrilmiştir?','dereye','Ormanın ortasına.');
place('O009','Hoca, kazanı ikinci kez ne zaman ödünç istemiştir?','Bir süre sonra','Ertesi sabah.');
place('O010','Tom, çiti boyamaya ne zaman başlamıştır?','cumartesi sabahı','Pazar akşamı.');
place('B006','Anlatıcı, Henslow ile yürüyüş yaptığı dönemde nerede yaşamaktadır?','Cambridge’de','Londra’da.');
place('B007','Porto Praya’ya ne zaman varılmıştır?','1832 yılının ocak ayında','1832 yazında.');
place('B008','Cahit Arf yükseköğrenimini nerede tamamlamıştır?','Fransa’da','Almanya’da.');
place('B009','Kitap değişim etkinliği ne zaman yapılacaktır?','18 Kasım Çarşamba günü son dersten sonra','18 Kasım günü ilk dersten önce.');
place('B011','Öğrenciler kütüphaneye ne zaman gelebilir?','Gelecek hafta salı veya perşembe öğleden sonra','Gelecek hafta her sabah.');
place('B012','Ece, sözünü ettiği kitabı ne zaman okumuştur?','Geçen hafta','Gelecek hafta.');
place('S002','Ala Geyik nereye kaçmıştır?','ormana','Kasabaya.');
place('O011','Kıyan ile Negüz aileleriyle birlikte nereye sığınmıştır?','yüksek dağların arasında gizli bir vadiye','Açık bir ovaya.');
place('O012','Bozoklar nereye oturmuştur?','sağ yana','Sol yana.');
place('O013','Dirse Han’ın oğlu boğayla nerede karşılaşmıştır?','meydandaki','Ormandaki.');
place('O014','Köroğlu nereye yerleşmiştir?','Çamlıbel’e','İstanbul’a.');
place('O015','Kız kardeşin çıktığı ağaç nerededir?','çeşmenin yanındaki','Değirmenin yanındaki.');
place('O016','Sarıkız nerede yaşamaktadır?','Kütahya’da, kayaların arasındaki bir mağarada','Mersin’deki bir kalede.');
place('N001','Karınca su içmek için nereye inmiştir?','ırmağın kıyısına','Göle.');
place('N002','Küçük yardımcılar ne zaman gelmiştir?','Gece yarısı','Öğle vakti.');
place('N003','Sahtekârlar nereye gelmiştir?','kralın ülkesine','Komşu bir köye.');
place('N004','Çocuklar toprak kaymasını nerede görmüştür?','demiryolunun üzerindeki yamaçta','İstasyondaki peronda.');
place('N005','Anne, çocuğunu ne zaman uyandırmıştır?','bir kış sabahı','Bir yaz akşamı.');
place('N006','Hoca maya çalmak için nereye gitmiştir?','gölün kıyısına','Irmağın ortasına.');
place('N008','Çocuklar sahile ne zaman gitmiştir?','yaz tatilinde','Kış tatilinde.');
place('N009','Tüydeş leylek festivali için nereye gitmiştir?','Eskikaraağaç köyüne','Silifke’ye.');
place('O017','Ozanın geldiği oba nerededir?','Silifke yakınlarındaki','Bolu yakınlarındaki.');
place('B013','Kızkalesi hangi kıyıdan görülmektedir?','Mersin’in Erdemli kıyısından','Antalya kıyısından.');
place('B014','Göksu Irmağı nerede denize dökülmektedir?','Silifke ile Taşucu arasında','Mersin ile Adana arasında.');
place('S004','Şiirde sözü edilen kişi nereye girmiştir?','bahçeye','Ormana.');
place('H001','Heyet Sivas’tan ne zaman yola çıkmıştır?','18 Aralık 1919’da','27 Aralık 1919’da.');
place('H002','Nezahet ilk üniformasını nerede giymiştir?','Geyve’de','Akhisar’da.');
place('H003','Cephane ne zaman taşınmıştır?','1921 yılının kışında','1919 yazında.');
place('F001','Keloğlan kaçıp nerede kalabalığa karışmıştır?','panayırdaki','Ormandaki.');
place('F002','Hoca nereye gitmek için yola çıkmıştır?','Akşehir pazarına','Bolu pazarına.');
place('F003','Hoca kürkünü giydikten sonra nereye dönmüştür?','Şölen evine','Pazar yerine.');
place('prepared-fable-scorpion-frog-v1','Akrep, kurbağayı nerede sokmuştur?','Irmağın ortasında','Irmağın kıyısında.');
place('regional-legend-kizkalesi-v1','Kralın kızını yerleştirdiği kale nerededir?','denizin ortasındaki küçük adacığa','Dağın tepesine.');
place('regional-legend-sahmeran-tarsus-v1','Cemşab nerede yaşamaktadır?','Tarsus’ta','Bolu’da.');
place('regional-legend-lokman-misis-v1','Lokman Hekim nereye yerleşmiştir?','Misis’e','Ankara’ya.');
place('turkish-myth-oguz-kurt-v1','Ordu nereye çadır kurmuştur?','Buz Dağı’nın eteklerine','Çamlıbel’e.');
place('turkish-myth-uygur-tree-v1','Işık ne zaman görülmüştür?','bir gece','Öğle vakti.');
function speech(key,words,answer,quotes,wrong){q(key,'a:2',`“${words}” sözünü kim, kime söylemiştir?`,answer,quotes,[answer],wrong,answer.split(' → ').map((part,n)=>(n?'Sözün söylendiği kişiyi':'Konuşanı')+` doğru belirtme: ${part}`));}
speech('O001','Beni bırak!','Fare → Aslan',['Fare korkudan titriyormuş:','— Beni bırak! Belki bir gün ben de sana yardım ederim.'],['Aslan → Fare.']);
speech('O005','Haydi, bu demeti kırın.','Baba → Oğulları',['Dalları bağlayıp sırayla oğullarına uzattı:','— Haydi, bu demeti kırın.'],['Oğulları → Baba.']);
speech('O007','İstersen yarışalım. Ben seni geçerim!','Kaplumbağa → Tavşan',['Bir zamanlar bir tavşan, Kaplumbağa’nın yavaş yürüyüşüne gülüp dururmuş. Kaplumbağa bir gün dayanamayıp seslenmiş:','— İstersen yarışalım. Ben seni geçerim!'],['Tavşan → Kaplumbağa.']);
speech('O008','Ben devrildim, siz nasıl kaldınız?','Meşe → Sazlar',['Meşe, kıyıdaki ince sazlara bakmış.','— Ben devrildim, siz nasıl kaldınız? diye sormuş.'],['Sazlar → Meşe.']);
speech('O009','Kazanın doğurduğuna inandın da öldüğüne niye inanmıyorsun?','Hoca → Komşusu',['Komşusu öfkelenip itiraz etmiş:','Hoca da cevap vermiş:','— Kazanın doğurduğuna inandın da öldüğüne niye inanmıyorsun?'],['Komşusu → Hoca.']);
speech('B011','Kısa bir tanıtımdan sonra bunu kendimiz deneyebilir miyiz?','Beşinci Sınıf Kitap Kulübü → Kütüphane Görevlisi',['Sayın Kütüphane Görevlisi,','Kısa bir tanıtımdan sonra bunu kendimiz deneyebilir miyiz?','Beşinci Sınıf Kitap Kulübü'],['Kütüphane görevlisi → Okul müdürü.']);
speech('B012','Senin de bana bir kitap önermeni bekliyorum.','Ece → Deniz',['Sevgili Deniz,','Senin de bana bir kitap önermeni bekliyorum.','Ece'],['Deniz → Ece.']);
speech('N008','Gakgak, dondurmamı geri getir!','Pamuk → Gakgak Karga',['Pamuk arkasından seslendi:','— Gakgak, dondurmamı geri getir!'],['Öğretmen → Mete.']);
speech('O017','Çal da görelim!','Oba beyi → Ozan',['Bir süre sohbet ettikten sonra bey ondan ustalığını göstermesini istemiş:','— Ozan dediğin sazına keklik kondurur. Çal da görelim!'],['Ozan → Oba beyi.']);
speech('F002','Parayı veren düdüğü çalar!','Hoca → Düdük bekleyen öteki çocuklar',['Ötekiler de düdük bekleyince onlara dönmüş:','— Parayı veren düdüğü çalar!'],['Parasını veren çocuk → Hoca.']);
speech('F003','Bu ilgi bana değil, kürküme.','Hoca → Sofradakiler',['Sofradakiler şaşırıp sormuşlar:','Hoca kürkünü göstererek cevap vermiş:','— Bu ilgi bana değil, kürküme. Yemek de onun hakkı olsun!'],['Ev sahibi → Hoca.']);
speech('prepared-fable-scorpion-frog-v1','Ne yaptın? Şimdi ikimiz de boğulacağız!','Kurbağa → Akrep',['Akrep onu sokmuş.','— Ne yaptın? Şimdi ikimiz de boğulacağız! diye bağırmış kurbağa.'],['Akrep → Kurbağa.']);
q('O005','a:3','Babaya göre oğulları nasıl güçlü olabilir?','Birlikte durursanız','Birlikte durursanız bu demet gibi güçlü olursunuz.',['Birlikte durmak.'],['Ayrılmak.']);
q('O003','a:3','Rüzgâr ile Güneş yarışmayı kazanmak için ne yapmalıdır?','Kim şu yolcunun pelerinini çıkartırsa','Kim şu yolcunun pelerinini çıkartırsa o kazansın',['Yolcunun pelerinini çıkarmasını sağlamak.'],['En sert rüzgârı estirmek.']);
q('O006','a:3','Metne göre tencere hangi durumda pişirmeyi durdurmaktadır?','durmasını söyleyen sözler duyulunca','durmasını söyleyen sözler duyulunca pişirme sona eriyordu.',['Durmasını söyleyen sözler söylendiğinde.'],['Yiyecek hazır olunca kendiliğinden.']);
q('O008','a:3','Metne göre sazlar hangi durumda eğilmektedir?','rüzgâr geldiğinde','Biz rüzgâr geldiğinde eğiliriz.',['Rüzgâr gelince.'],['Rüzgâr geçince.']);
q('B002','a:3','Metne göre keçiler otlarken göz bebekleri hangi durumda yatay kalmaktadır?','Başını otlara doğru eğdiğinde bile','Başını otlara doğru eğdiğinde bile göz bebekleri yatay duruşlarını korur.',['Başlarını otlara doğru eğdiklerinde.','Başını otlara doğru eğdiğinde bile.'],['Yalnız başlarını yukarı kaldırdıklarında.','Göz bebeklerinin yatay kalması.'],['Başın otlara doğru eğilmesi koşulunu belirtme.']);
q('B004','a:3','Metne göre elmanın dokusunda kimyasal tepkimeler hangi durumda başlamaktadır?','Kesilen yüzey havadaki oksijenle temas ettiğinde','Kesilen yüzey havadaki oksijenle temas ettiğinde elmanın dokusunda kimyasal tepkimeler başlar.',['Kesilen yüzey oksijene temas edince.'],['Elma bütün hâlde dururken.']);
q('B003','a:3','Metne göre arı hangi durumda daire çizerek dans etmektedir?','Yakındaki bir kaynak için','Yakındaki bir kaynak için daireler çizer.',['Kaynağın yakında olması.'],['Daha uzaktaki bir kaynak için.']);
q('B009','a:3','Kitapların ilk sayfaları hangi durumda etkinlikten önce kontrol edilmelidir?','İlk sayfalarda kişisel bilgileriniz yazıyorsa','İlk sayfalarda kişisel bilgileriniz yazıyorsa etkinlikten önce kontrol edin.',['İlk sayfalarda kişisel bilgi yazması.'],['Kitabın yeni olması.']);
// “Hangi durumda değişiklik olmadığı yazılır?” gives its own condition away.
// The genuine instruction is kept under b/4, without a second, tautological a/3.
q('B011','a:3','Kütüphane görevlisinden hangi durumda haber vermesi istenmektedir?','Öğrenci sayısını önceden bildirmemiz veya bir belge hazırlamamız gerekiyorsa','Öğrenci sayısını önceden bildirmemiz veya bir belge hazırlamamız gerekiyorsa lütfen bize haber verin.',['Sayı bildirmenin ya da belge hazırlamanın gerekmesi.'],['Mutlaka kırk öğrenci gelmesi.']);
q('B012','a:3','Ece, Deniz’den hangi durumda sevdiği ayrıntıyı yazmasını istemektedir?','Okursan','Okursan en çok hangi ayrıntıyı sevdiğini bana yaz.',['Kitabı okuması.'],['Kitabı satın alması.']);
q('N003','a:3','Sahtekârlara göre kumaşı kimler görebilir?','yalnız akıllı ve görevine uygun kişilerin','Yapacakları kumaşı yalnız akıllı ve görevine uygun kişilerin görebileceğini söylemişler.',['Akıllı ve görevine uygun kişilerin.'],['Yalnız zenginlerin.']);
q('N002','a:3','Metne göre ayakkabıcının işleri hangi koşulda düzelmiştir?','Bu yardım sürdükçe','Bu yardım sürdükçe işleri düzeldi.',['Yardım sürdükçe.'],['Yardımcılar gelmeyi bıraktığında.']);
q('F002','a:3','Hoca’ya göre düdüğü kim çalar?','Parayı veren','Parayı veren düdüğü çalar!',['Parasını veren kişi.'],['Düdük isteyen herkes.']);
q('O017','a:3','Bey, ozanın hangi durumda obadan ayrılmasını istemiştir?','Başaramazsa','Başaramazsa obadan ayrılmasını söylemiş.',['Sazına keklik kondurmayı başaramazsa.'],['Ozan hediyeyi kabul ederse.']);
q('prepared-fable-scorpion-frog-v1','a:3','Akrep kendi sözlerine göre hangi durumda boğulacaktır?','Seni sokarsam','Seni sokarsam ben de boğulurum.',['Kurbağayı sokarsa.'],['Kurbağa kıyıya varırsa.']);
q('regional-legend-sahmeran-tarsus-v1','a:3','Şahmeran, Cemşab’ın gitmesine hangi koşulla izin vermiştir?','yerini kimseye söylememesi koşuluyla','Şahmeran, yerini kimseye söylememesi koşuluyla gitmesine izin vermiş.',['Şahmeran’ın yerini kimseye söylememesi.'],['Padişahı iyileştirmesi.']);
q('B009','a:4','Duyuruya göre kitap değişim etkinliğine kimler katılabilir?','İsteyen herkes katılabilir; kitap getirmek şart değildir.',['Katılmak isteyenler okudukları bir kitabı getirebilir.','Kitap getirmeyenler de etkinliğe katılabilir.'],['İsteyen herkes.','Kitap getirenler de getirmeyenler de katılabilir.'],['Yalnız kitap getiren beşinci sınıflar.'],['Kitap getirme şartı olmadan isteyen herkesin katılabileceğini belirtme.']);
q('B001','b:1','Metne göre yaprağa yeşil rengini veren maddeye ne denir?','Klorofil','Yaprağa yeşil rengini veren maddeye klorofil denir.',['Klorofil maddesi.'],['Enzim.','Güneş ışığı.']);
q('B004','b:1','Metne göre kimyasal tepkimeleri hızlandıran proteine ne denir?','Enzim','Enzim, kimyasal tepkimeleri hızlandıran bir proteindir.',['Enzim proteini.'],['Oksijen.','Limon suyu.']);
q('O003','b:2','Rüzgâr ile Güneş, kendi güçleri hakkında ne söylüyor?','İkisi de kendisinin daha güçlü olduğunu söylüyor.','İkisi de kendisinin daha güçlü olduğunu söylüyormuş.',['Her biri kendini diğerinden güçlü görüyor.'],['İkisi de yolcunun daha güçlü olduğunu söylüyor.']);
q('O007','b:2','Tavşan, uyumadan önce zamanı hakkında ne düşünüyor?','Biraz uyuyacak vakti olduğunu.','Biraz uyuyacak vakti olduğunu düşünüp yol kenarına uzanmış.',['Uyumaya zamanının olduğunu düşünüyor.'],['Yarışı bitirdiğini düşünüyor.']);
q('B006','b:2','Anlatıcı, çiçek tozlarından çıkan tüpleri görünce ne yaptığını sanıyor?','Büyük bir keşif yaptığını.','Büyük bir keşif yaptığımı sanarak heyecanla Henslow’un yanına koştum.',['Önemli bir keşif yaptığını sanıyor.'],['Gözlemin daha önce bilindiğini o anda düşünüyor.']);
q('B007','b:2','Anlatıcı, adanın kurak arazisini İngiltere’nin manzaralarına göre nasıl buluyor?','Çok farklı buluyor.','İngiltere’nin yeşil manzaralarından sonra bu kurak arazi bana çok farklı geldi.',['İngiltere’nin yeşil manzaralarından çok farklı olduğunu söylüyor.'],['İngiltere ile aynı derecede yeşil buluyor.']);
q('O014','b:2','Bolu Beyi, tayı görünce Yusuf hakkında ne düşünüyor?','Yusuf’un kendisiyle alay ettiğini.','Yusuf’un kendisiyle alay ettiğini sanmış.',['Yusuf’un onunla dalga geçtiğini sanıyor.'],['Yusuf’un en iyi atı getirdiğini düşünüyor.']);
q('N008','b:2','Çocuklar, haritadaki ağacın hangi ağaç olduğunu düşünüyor?','Sahildeki palmiye olduğunu.','Haritadaki ağacın sahildeki palmiye olduğunu düşündüler',['Sahildeki palmiye ağacı.'],['Ormandaki ardıç olduğunu.']);
q('O010','b:2','Tom, Ben’e çit boyama işi hakkında ne söylüyor?','Çit boyamanın herkese düşmeyen özel bir iş olduğunu söylüyor.','Ben’e çit boyamanın herkese düşmeyen özel bir iş olduğunu söyledi.',['Herkesin yapamayacağı özel bir iş olduğunu.'],['Çit boyamanın çok sıkıcı olduğunu söyledi.','Tom aslında çalışmak istemiyordu.']);
q('O011','b:2','Demirci, dağdaki demirli bölümden nasıl yol açabileceklerini söylüyor?','Demirli bölümü eriterek yol açabileceklerini.','Burayı eriterek yol açabileceklerini söylemiş.',['Demiri eriterek.'],['Dağın çevresini dolaşarak.']);
q('F003','b:2','Hoca, kendisine gösterilen ilginin neye yönelik olduğunu söylüyor?','İlginin kendisine değil, kürküne yönelik olduğunu.','Bu ilgi bana değil, kürküme.',['İlgi kürküneymiş.'],['İnsanlar Hoca’yı çok sevdiği için ilgilenmiş.']);
q('regional-legend-kizkalesi-v1','b:2','Kral, kızını kaleye yerleştirdikten sonra yılanlar hakkında ne düşünüyor?','Denizi aşan hiçbir yılanın kızına ulaşamayacağını.','Artık denizi aşan hiçbir yılanın ona ulaşamayacağını düşünüyormuş.',['Yılanların denizi geçip kızına ulaşamayacağını.'],['Yılanların sepette gizlenebileceğini düşünüyor.']);
q('O005','b:5','Babanın oğullarına vermek istediği mesaj nedir?','Birlikte duranlar güçlü olur; ayrılanlar kolayca yenilir.','Birlikte durursanız bu demet gibi güçlü olursunuz. Ayrılırsanız tek dal gibi kolayca kırılırsınız.',['Birlik güçlü kılar, ayrılık güçsüz bırakır.','Babanın son iki cümlesini anlamını koruyarak aktarma.'],['Dallar her zaman kolay kırılır.','Yalnız Oğullar tartışıyordu demek ana düşünce değildir.']);
q('B005','b:5','Metne göre gaganın biçimi, kuşların beslenmesini nasıl etkilemektedir?','Gaganın biçimi, kuşun hangi besinlere ulaşabileceğini etkiler.','Gaganın biçimi, kuşun hangi besinlere ulaşabileceğini de etkiler.',['Kuşun gaga yapısı ulaşabildiği besinleri etkiler.'],['Bütün kuşlar aynı besinleri yer.','Kuşlar yalnız yuva yapmak için gagalarını kullanır.']);
q('B010','b:3','İlk sayfadaki bilgileri yazdıktan sonra günlük kayıtlar için hangi üç bölümü ayırmalısınız?','Tarih, Gördüklerim ve Yaptıklarım.',['İlk sayfaya saksının adını, ekim tarihini, tohumun adını ve saksının bulunduğu yeri yazın.','Günlük kayıtlar için “Tarih”, “Gördüklerim” ve “Yaptıklarım” başlıklı üç bölüm ayırın.'],['Aynı üç bölümün farklı sırada yazılması.'],['Tahminlerim, Sonuç ve Arkadaşımın Gözlemleri.'],['Tarih bölümünü belirtme.','Gördüklerim bölümünü belirtme.','Yaptıklarım bölümünü belirtme.']);
q('B009','b:4','Getirilecek kitap için hazırlanacak tanıtım kartında hangi bilgiler isteniyor?','Kitabın adı, yazarı ve okuyacak kişiye öneri.','Kartta kitabın adı, yazarı ve okuyacak kişiye öneriniz yer alsın.',['Kitap adı, yazar adı ve okuyacak kişiye öneri.'],['Kitabın fiyatı ve sayfa sayısı.'],['Kitabın adını belirtme.','Yazarını belirtme.','Okuyacak kişiye öneriyi belirtme.']);
q('B010','b:4','Metinde tahminlerin gözlemlerle karışmaması için ne yapmanız isteniyor?','Olası gelişmeler için ayrı bir bölüm kullanmak.','Tahminlerinizi gözlemle karıştırmayın; olası gelişmeler için ayrı bir bölüm kullanın.',['Tahminleri ayrı bir bölüme yazmak.'],['Hiç tahmin yapmamak.','Arkadaşının defterini kopyalamak.']);
q('B011','b:4','Öğrenci sayısını bildirmek veya belge hazırlamak gerekirse görevliden ne isteniyor?','Öğrencilere haber vermesi.','Öğrenci sayısını önceden bildirmemiz veya bir belge hazırlamamız gerekiyorsa lütfen bize haber verin.',['Gereken hazırlıkları kitap kulübüne bildirmesi.'],['Kitap kulübünden ücret alması.']);
q('B012','b:4','Ece, Deniz’den kendisi için ne yapmasını bekliyor?','Kendisine bir kitap önermesini.','Senin de bana bir kitap önermeni bekliyorum.',['Ece’ye kitap tavsiye etmesini.'],['Kitabın sonunu anlatmasını.']);
// Additional distinct contents in the same text and scenario. No paraphrase quota.
place('B001','Klorofilin etkisi hangi mevsimlerde daha belirgindir?','İlkbahar ve yaz aylarında','Yalnız kışın.');
place('B002','Keçi yiyecek ararken günün hangi bölümünde daha net görebilmektedir?','gündüz','Yalnız gece.');
place('B003','Besin bulan arı nereye dönmektedir?','kovana','Bir mağaraya.');
place('O001','Fare, aslanla ilk karşılaşmasından ne kadar sonra onun yardımına gelmiştir?','Aradan günler geçmiş','Aynı anda.');
place('O002','Karga taşları nereye bırakmıştır?','testinin içine','Derenin kıyısına.');
place('O003','Güneş parlamaya başladıktan ne kadar sonra yolcu pelerinini çıkarmıştır?','Biraz sonra','Bir yıl sonra.');
place('O004','Tilki, Turna’yı hangi öğüne davet etmiştir?','akşam yemeğine','Sabah kahvaltısına.');
place('O006','Tencereden taşan yiyecek, mutfak ve evden sonra nereye yayılmıştır?','sokağa','Sarayın bahçesine.');
place('O006','Annesi tencereyi çalıştırdığında kız nereden ayrılmıştır?','evden','Kasabadan.');
place('O007','Tavşan uyandıktan sonra nereye koşmuştur?','bitişe','Ormana.');
place('O008','Sazlar nerede bulunmaktadır?','kıyıdaki','Dağın tepesindeki.');
place('O009','Komşusu kazanı sormak için nereye gelmiştir?','Hoca’nın kapısını','Pazar yerini.');
place('O010','Tom boya yaparken nerede durmaktadır?','çitin önünde','Evin içinde.');
place('O010','Tom, çiti başkaları boyarken nerede oturmuştur?','gölgede','Çatının üzerinde.');
place('B006','Anlatıcı çiçek tozlarını nasıl bir yüzeyde incelemiştir?','nemli bir yüzeydeki','Kuru bir tarladaki.');
place('B007','Yolcular nereye varmıştır?','Porto Praya’ya','Ankara’ya.');
place('B007','Anlatıcı daha canlı bitkileri nerede görmüştür?','Küçük bir akarsuyun geçtiği vadiye','Denizin ortasındaki adaya.');
place('B008','Cahit Arf doktorasını nerede tamamlamıştır?','Almanya’da','Fransa’da.');
place('B008','Cahit Arf hangi yıllar arasında yaşamıştır?','1910–1997 yılları arasında','1910–2013 yılları arasında.');
place('B009','Kitap değişim etkinliği nerede yapılacaktır?','okul kütüphanesinde','Okul bahçesinde.');
place('B012','Mektupta sözü edilen çocukların araştırdığı bina nerededir?','kasabalarındaki','Başka bir ülkedeki.');
place('S002','Ala Geyik’i izleyen çocuk, gölden sonra nereye çıkmıştır?','bir çöle','Bir şehre.');
place('S002','Doğan, çocuğu hangi dağdan aşırmıştır?','Kaf Dağından','Toros Dağlarından.');
place('O011','Aileler dağlara ne zaman sığınmıştır?','Bir savaşın ardından','Savaştan önce.');
place('O012','Üçoklar nereye oturmuştur?','sol yana','Sağ yana.');
place('O012','Altın tavuk nereye konmuştur?','Sağ direğin üzerine','Sol direğin altına.');
place('O012','Gümüş tavuk nerede bulunmaktadır?','Sol direğin üstünde','Sağ direğin dibinde.');
place('O013','Dede Korkut çocuğu nereye götürmüştür?','babasının yanına','Ormana.');
place('O014','Yusuf, satın aldığı tayla nereye dönmüştür?','köyüne','Çamlıbel’e.');
place('O015','Baba küçük iki çocuğunu nereye bırakmıştır?','ormana','Saraya.');
place('O015','Erkek çocuk nereden su içmiştir?','bir izden','Bir kuyudan.');
place('O016','Sarıkız ineğine saman götürmek için nereye girmiştir?','samanlığa','Mutfağa.');
place('O016','Sarıkız ilk uğultuyu ne zaman duymuştur?','Bir gece','Öğle vakti.');
place('O016','Sarıkız ile annesi sesin sahibine kaçıncı gece cevap vermeye karar vermiştir?','Üçüncü gece','İlk sabah.');
place('N001','Güvercin, karıncayı gördüğünde nerede bulunmaktadır?','Üstündeki dalda','Irmağın dibinde.');
place('N001','Avcı nereye gelmiştir?','ağacın altına','Yaprağın üzerine.');
place('N002','Ayakkabıcı kestiği deriyi nereye bırakmıştır?','masasına','Dolaba.');
place('N002','Ayakkabıcı ilk deriyi ne zaman kesip bırakmıştır?','Akşam','Öğle vakti.');
place('N004','Çocuklar bayraklarla nerede beklemiştir?','yığını gizleyen dönemeçten önce','Tünelin içinde.');
place('N004','Makinist bayılan Roberta’yı nereye taşımıştır?','vagona','İstasyonun önüne.');
place('N005','Çocuk, annesi uyandırdıktan sonra nereye geçmiştir?','annemin odasına','Okula.');
place('N005','Anne, Kur’an okumaya nerede başlamıştır?','Pencerenin yanında','Bahçede.');
place('N006','Hoca göle maya çalmaya ne zaman gitmiştir?','bir gün','Gece yarısı.');
place('N008','Pamuk sandığı nerede bulmuştur?','otların arasında','Denizin içinde.');
place('N008','Çocuklar işaretleri izleyerek nereye gitmiştir?','kayalıklara','İstasyona.');
place('N009','Leylek her sabah nereye gelmektedir?','kayığına','Köy meydanına.');
place('N009','Leylek, Adem Amca’nın kayığına ne zaman gelmektedir?','her sabah','Her akşam.');
place('O017','Ozan sazını çalarken nereye yaslanmıştır?','bir ardıç ağacına','Bir palmiye ağacına.');
place('B013','Kızkalesi hangi yıl yaptırılmıştır?','1199’da','1361’de.');
place('B013','Kale hangi yıl Kıbrıs Krallığı’nın eline geçmiştir?','1361’de','1199’da.');
place('B014','Göksu Irmağı hangi denize dökülmektedir?','Akdeniz’e','Karadeniz’e.');
place('H001','Heyet Ankara’ya ne zaman yaklaşmıştır?','27 Aralık’ta','18 Aralık’ta.');
place('H001','Heyet Ankara’da nereye yerleşmiştir?','Ziraat Mektebine','Meclis binasına.');
place('H002','Nezahet’e taşıyabileceği bir tüfek nerede verilmiştir?','Akhisar’da','Geyve’de.');
place('H002','Nezahet’e madalya verilmesi ne zaman kararlaştırılmıştır?','30 Ocak 1921’de','2013 yılında.');
place('H002','Nezahet hangi yıl hayatını kaybetmiştir?','1993’te','1921’de.');
place('H002','Madalya ve berat, Nezahet’in torunlarına hangi şehirde verilmiştir?','Ankara’daki','Bursa’daki.');
place('H003','Şerife Bacı yükünü nereye götürmektedir?','Kastamonu’daki kışlaya','Sivas’taki bir okula.');
place('H003','Şerife Bacı’nın kağnısına mermiler nerede yüklenmiştir?','İnebolu’da','Ankara’da.');
place('F001','Keloğlan kovalamaca sırasında nereye sığınmıştır?','Köse’nin değirmenine','Ormandaki mağaraya.');
place('F001','Masal yarışması nerede yapılmıştır?','Meydanda','Ormanda.');
place('F002','Çocuklar Hoca’nın dönüşünü ne zaman beklemeye başlamıştır?','Akşamüstü','Sabah erkenden.');
place('F003','Hoca bayramlıklarını giymek için nereye dönmüştür?','Eve','Pazara.');
place('prepared-fable-scorpion-frog-v1','Akrep karşıya geçmek için nerede beklemektedir?','ırmağın kıyısında','Ormanın ortasında.');
place('regional-legend-kizkalesi-v1','Kral nerede yaşamaktadır?','Mersin kıyılarında','Kütahya’da.');
place('regional-legend-sahmeran-tarsus-v1','Arkadaşları Cemşab’ı nereye indirmiştir?','bal dolu bir mağara','Bir kuyu.');
place('regional-legend-sahmeran-tarsus-v1','Cemşab, Şahmeran’ın bahçesinde ne kadar kalmıştır?','yıllarca','Bir gün.');
place('regional-legend-lokman-misis-v1','Lokman Hekim notlarını ve bitkiyi nerede kaybetmiştir?','Ceyhan Nehri üzerindeki Misis Köprüsü’ne','Deniz kıyısındaki bir kaleye.');
place('regional-legend-lokman-misis-v1','Lokman Hekim bitkinin sesini nerede duymuştur?','Bir çınarın altında','Bir mağaranın içinde.');
place('turkish-myth-oguz-kurt-v1','Kurt çadırda ne zaman görünmüştür?','Sabah olduğunda','Gece yarısı.');
place('turkish-myth-oguz-kurt-v1','Askerler salla hangi ırmaktan geçmiştir?','İtil Irmağı’nın kıyısına','Göksu Irmağı’nın kıyısına.');
place('turkish-myth-uygur-tree-v1','Tuğla ve Selenge ırmakları hangi dağın çevresinden akmaktadır?','Hulin adında bir dağ','Buz Dağı.');
place('turkish-myth-uygur-tree-v1','Işığı gören insanlar nerede yaşamaktadır?','İki ırmağın arasında','Denizin ortasında.');
speech('O005','Birlikte durursanız bu demet gibi güçlü olursunuz.','Baba → Oğulları',['Baba kırılan dalları gösterdi:','— Birlikte durursanız bu demet gibi güçlü olursunuz.'],['Oğullar → Baba.']);
speech('O008','Biz rüzgâr geldiğinde eğiliriz.','Sazlar → Meşe',['Sazlar cevap vermiş:','— Biz rüzgâr geldiğinde eğiliriz.'],['Meşe → Sazlar.']);
speech('O009','Hiç kazan ölür mü?','Komşusu → Hoca',['Komşusu öfkelenip itiraz etmiş:','— Hiç kazan ölür mü?'],['Hoca → Komşusu.']);
speech('F002','Hoca, bize de düdük alır mısın?','Mahallenin çocukları → Hoca',['Mahallenin çocukları çevresini sarmış:','— Hoca, bize de düdük alır mısın?'],['Hoca → Çocuklar.']);
speech('F003','Hoca, ne yapıyorsun?','Sofradakiler → Hoca',['Sofradakiler şaşırıp sormuşlar:','— Hoca, ne yapıyorsun?'],['Hoca → Sofradakiler.']);
speech('prepared-fable-scorpion-frog-v1','Kendime engel olamadım. Huyum böyle.','Akrep → Kurbağa',['diye bağırmış kurbağa.','Akrep de cevap vermiş:','— Kendime engel olamadım. Huyum böyle.'],['Kurbağa → Akrep.']);
q('O005','a:3','Babaya göre oğulları hangi durumda güçsüz kalacaktır?','Ayrılırsanız','Ayrılırsanız tek dal gibi kolayca kırılırsınız.',['Ayrı düşmek.'],['Birlikte durmak.']);
q('O006','a:3','Metne göre tencere hangi durumda yemek pişirmeye başlamaktadır?','Tencereye pişirmesini söyleyen sözleri söylediğinde','Tencere, kadının öğrettiği sözlerle pişirmeye başlıyordu. İçinde tatlı bir yiyecek hazırlanıyor',['Pişirmesini söyleyen sözler söylendiğinde.'],['Tencere kendi kendine ısındığında.']);
q('B003','a:3','Metne göre arı hangi durumda kuyruk sallama dansı yapmaktadır?','Daha uzaktaki bir kaynak için','Daha uzaktaki bir kaynak için kuyruk sallama dansı yapar.',['Kaynağın daha uzakta olması.'],['Yakındaki bir kaynak için.']);
q('B012','a:3','Ece, okurun hangi durumda önceki tahminlerine yeniden bakmasını önermektedir?','yeni bir bilgi bulunca','yeni bir bilgi bulunca geri dönüp bakabilirsin.',['Yeni bilgi bulunduğunda.'],['Yalnız kitabın sonunu okuyunca.']);
q('O014','b:2','Yusuf, satın aldığı tayın gelecekte nasıl bir at olacağını düşünüyor?','Büyüyünce güçlü bir at olacağını.','bu tayın büyüyünce güçlü bir at olacağını anlamış.',['Güçlü bir ata dönüşeceğini.'],['Her zaman cılız kalacağını.']);
q('B010','b:3','Saksıyı inceledikten hemen sonra gördüğünüz değişimi nasıl kaydetmelisiniz?','Kısa cümlelerle.',['Saksıyı her gün mümkünse aynı saatte inceleyin.','Değişimi kısa cümlelerle kaydedin.'],['Değişimi kısa kısa cümlelerle yazmalıyım.'],['Bütün günleri en sonda tahmin ederek yazmalıyım.']);
q('B010','b:3','İlk ve son günün kayıtlarını karşılaştırdıktan hemen sonra ne yapmalısınız?','En belirgin değişimi seçip kısa bir sonuç paragrafı yazmalıyım.',['Bir hafta sonra ilk ve son günün kayıtlarını karşılaştırın.','En belirgin değişimi seçip kısa bir sonuç paragrafı yazın.'],['Belirgin değişimi seçerek kısa bir sonuç yazmak.'],['Arkadaşımın gözlemlerini kendi sonuç paragrafıma eklemek.'],['En belirgin değişimi seçmeyi belirtme.','Kısa bir sonuç paragrafı yazmayı belirtme.']);
q('B009','b:4','Etkinliğe getirilen kitapların nasıl olması isteniyor?','Temiz ve kullanılabilir.','Kitaplar temiz ve kullanılabilir olmalı.',['Temiz, kullanılabilecek durumda.'],['Mutlaka yeni satın alınmış olmalı.'],['Temiz olmasını belirtme.','Kullanılabilir olmasını belirtme.']);
q('B009','b:4','İlk sayfalarda kişisel bilgileri yazanlardan etkinlik öncesinde ne yapmaları isteniyor?','Kişisel bilgilerini kontrol etmeleri.','İlk sayfalarda kişisel bilgileriniz yazıyorsa etkinlikten önce kontrol edin.',['Kitabın başındaki kişisel bilgileri kontrol etmek.'],['Kitaba yeni kişisel bilgiler eklemek.']);
q('B010','b:4','Gözlem defterinin ilk sayfasına hangi bilgiler yazılmalı?','Saksının adı, ekim tarihi, tohumun adı ve saksının bulunduğu yer.','İlk sayfaya saksının adını, ekim tarihini, tohumun adını ve saksının bulunduğu yeri yazın.',['Saksı adı, ekim günü, tohum adı, saksının yeri.'],['Yalnız bitkinin son günkü boyu.'],['Saksının adını belirtme.','Ekim tarihini belirtme.','Tohumun adını belirtme.','Saksının bulunduğu yeri belirtme.']);
q('B010','b:4','Saksıyı her gün incelemek için nasıl bir zaman seçmeniz öneriliyor?','Mümkünse her gün aynı saat.','Saksıyı her gün mümkünse aynı saatte inceleyin.',['Olanak varsa her gün aynı saatte incelemek.'],['Yalnız hafta sonunda bakmak.']);
q('B010','b:4','Saksıda değişiklik yoksa deftere ne yazmanız isteniyor?','Değişiklik olmadığını yazmak.','Değişiklik yoksa bunu da yazın.',['Değişiklik yok diye not düşmek.'],['O gün için hiçbir kayıt yapmamak.']);
q('B010','b:4','Sonuç paragrafına nelerin eklenmemesi isteniyor?','Kendi defterinde olmayan ayrıntılar ve arkadaşının gözlemleri.','Kendi defterinizde bulunmayan ayrıntıları veya arkadaşınızın gözlemlerini bu paragrafa eklemeyin.',['Kaydımda olmayan ayrıntıları ve başkasının gözlemlerini eklememeliyim.'],['Kendi kaydettiğim değişimleri eklememeliyim.'],['Defterde bulunmayan ayrıntıları belirtme.','Arkadaşın gözlemlerini belirtme.']);
q('B011','b:4','Öğrenciler, ziyaret zamanı hakkında görevliden hangi bilgiyi istiyor?','Yaklaşık kırk dakikalık ziyaret için uygun gün ve saati.','Yaklaşık kırk dakikalık ziyaret için hangi gün ve saat uygundur?',['Hangi gün ve saatte gelebileceklerini.'],['Ziyaretin ücretini.']);
q('B012','b:4','Ece, Deniz kitabı okursa kendisine ne yazmasını istiyor?','En çok hangi ayrıntıyı sevdiğini.','Okursan en çok hangi ayrıntıyı sevdiğini bana yaz.',['Kitapta en sevdiği ayrıntıyı yazmasını.'],['Kitabın sonunu anlatmasını.']);
require('./science-surface-questions.cjs')({q});
const demandReview=require('./review-surface-demand.cjs')({texts,id,q,decisions,assert});
const reasons={
 'a:1':'Bu sürümde bu kurgu için seçilmiş açık yer/zaman dayanağı yok. Genel ortam veya dönem dış bilgiden tamamlanmaz.',
 'a:2':'Bu sürümde konuşan–muhatap ikilisini doğrudan gösteren yeterli ifade yok. Anlatılan davranıştan konuşma veya belirsiz zamirden muhatap üretilmez.',
 'a:3':'Bu sürümde bu kurguya ayrılmış açık kapsam/koşul ifadesi yok. Olayın nedeni, sıra bilgisi veya öyküden çıkarılan sonuç koşul diye kullanılmaz.',
 'a:4':'Bu sürüm hedef kitlesi açıkça verilen bir duyuru değil. Kahramanlar, mektup muhatabı veya bir yerin ziyaretçileri duyurunun hedef kitlesi sayılmaz.',
 'a:5':'Havuz kaydında incelenmiş eşlik görseli yok. Metin ve görselin birlikte cevap için gerekli olduğu bir materyal hazırlanıp ayrıca incelenmeli.',
 'b:1':'Bu sürümde bu kurgu için açık tanım–kavram eşleşmesi yok. Kişi, yer adı, benzetme veya bağlamdan tahmin edilen anlam tanım yerine geçmez.',
 'b:2':'Bu sürümde bu kurgu için seçilmiş, kişiye açıkça bağlanmış görüş yok. Kişinin davranışı, anlatıcının bilgisi ve örtük niyet görüş diye sorulmaz.',
 'b:3':'Bu sürüm açık basamaklarıyla bir yönerge sunmuyor. Hikâye olayları veya yöntem açıklamaları, uygulanacak yönerge basamaklarına dönüştürülmez.',
 'b:4':'Bu sürümde okura yönelik doğrudan talep/uyarı seçilmedi. Kahramanlar arası konuşmalar ve hikâyeden çıkarılan öğüt, okura yönelik talep sayılmaz.',
 'b:5':'Bu sürümün bütününü kapsayan, doğrudan yazılmış ana düşünce dayanağı seçilemedi. Ana düşünceyi çıkarımla bulma bu kurgunun yerine kullanılmaz.'
};
const records=texts.map(t=>({textId:t.id,title:t.title,grade:t.grade,sourceText:t.text,sourceImage:t.image||null,sourceHash:crypto.createHash('sha256').update(t.text).digest('hex'),teacherApproved:false,records:blueprints.map(b=>{
 const key=b.id.split(':').slice(-2).join(':'),drafts=decisions.get(t.id+'|'+b.id)||[];
 const missingReason=t.id===id('B010')&&key==='a:3'?'Bu metindeki değişiklik yoksa ifadesiyle kurulan önceki koşul sorusu cevabını kendi içinde veriyordu; kaldırıldı. Metnin gerçek yönerge ve talepleri b/3 ve b/4 kurgularında korunur.':reasons[key];
 return {taskId:b.id,component:b.componentId,status:drafts.length?'ready-draft':key==='a:5'?'needs-material':'unsupported',reason:drafts.length?'Sorular ve cevaplar, bu metin sürümündeki ayrı açık dayanaklara bağlandı; öğretmen kontrolü bekler.':missingReason,teacherApproved:false,drafts};
})}));
const result={version:'surface-meaning-review-2026-10-16-v5',blueprintVersion:catalog.version,outcome:'T.O.5.6',scope:texts.length+' güncel metin için editoryal inceleme. Her metin–kurgu birden fazla soru adayı içerebilir. Sadece kayıtlı soru adayları sunulur; model üretimi, öğrenci uygulaması ve öğretmen onayı anlamına gelmez. Görselli a/5 ek materyal bekler.',texts:records};
fs.writeFileSync(target,JSON.stringify(result,null,2)+'\n');
const counts=Object.fromEntries(['ready-draft','unsupported','needs-material'].map(status=>[status,records.flatMap(r=>r.records).filter(r=>r.status===status).length]));
const questionCount=records.flatMap(r=>r.records).reduce((n,r)=>n+r.drafts.length,0);
const lines=['# T.O.5.6 — Yüzey anlam incelemesi','',result.scope,'',`Toplam ${texts.length} metin × ${blueprints.length} kurgu: ${counts['ready-draft']} uygun eşleşmede ${questionCount} soru taslağı, ${counts.unsupported} uygun olmayan, ${counts['needs-material']} ek materyal isteyen eşleşme.`,'','## Sınırlar','','- Bir kurguya uygun farklı içerikler ayrı adaylardır; aynı sorunun farklı söylenişleri yeni içerik sayılmaz. Bir metin için yapay soru sayısı kotası yoktur.','- Mevcut beşli setler korundu; uygun olmayan metne soru yazılmadı. a/5 için çizilmiş ve incelenmiş görsel bulunmadığından hazır soru yok.','- Kısa cevaplar yeterli; sorulmayan gerekçe, dış bilgi veya ana fikir çıkarımı puan şartı değil.','- Aynı metne bağlı birden fazla farklı soru taslağı alınabilir. Hepsi aynı kaynak kimliğine ve gövdesine bağlı kalır; sınavın ortak metin yerleşimi korunur.','- a/1 ve diğer doğrudan bilgi soruları aynı cevabı kullanıyorsa iki bağımsız başarı gibi sayılmaz.','- Kaynak gövdesi, görseli, sınıfı veya kurgu sürümü değişirse kayıt kullanılmaz. Başlık değişikliği kaydı bozmaz.','- Yeni metinler ve değiştirilen gövdeler yeniden inceleme bekler; eski cevaplar otomatik aktarılmaz.','- Antigravity teslimi bulunmadığından bu inceleme mevcut güncel havuz üzerinden yeniden yapıldı.',''];
for(const row of records){lines.push(`## ${row.title}`,'');for(const r of row.records){lines.push(`### ${r.taskId} — ${blueprints.find(b=>b.id===r.taskId).title}`,'',r.reason,'');for(const [index,d] of r.drafts.entries()){lines.push(`**Soru ${index+1}:** `+d.question,'','**Cevap:** '+d.answer,'','**Dayanak:**',...d.evidence.map(s=>'- '+s),'','**Puanlama:**',...d.criteria.map(c=>`- ${c.criterion} ${c.points} puan.`),'','**Doğru kabul edilebilecek örnekler:**',...d.acceptedAlternatives.map(s=>'- '+s),'','**Yanlış/eksik örnekler:**',...d.wrongExamples.map(s=>'- '+s),'');}}}
fs.writeFileSync(path.join(__dirname,'../docs/yuzey-anlam-metin-incelemesi.md'),lines.join('\n')+'\n');
fs.writeFileSync(path.join(__dirname,'../docs/soru-kapsami-incelemesi.md'),[
 '# Sade dil, yeterli kapsam ve iki yönlü bağlam soruları','',
 texts.length+' güncel metin incelendi. Sade dil, cevabı tek bir ayrıntıya indirme zorunluluğu değildir. Aynı bağlamın ilişkili açık bilgileri birlikte sorulur. Yer/zaman verilip o bağlamdaki açık olay, işlem veya durum da sorulabilir. Bağımsız olaylar sırf cevap uzasın diye tek soruya doldurulmaz.','',
 `T.O.5.6: ${questionCount} aday; ${records.flatMap(t=>t.records.flatMap(r=>r.drafts)).filter(d=>d.questionDirection==='context-to-event').length} yer/zaman verilip açık olayın sorulduğu aday. Parçalı sorular birleştiğinden aday sayısındaki azalma sorulabilir bilginin azaldığı anlamına gelmez.`, '',
 'T.O.5.1 ve T.O.5.3 kayıtlarında kaynak seçiminin işlevi, erişim koşulunun gerekçesi, gereken okuma kapsamının metindeki dayanağı ve dönem seçiminin gerekçesi denetlendi. Hedef görüş veya seçimse kısa gerekçe istenir; soru gerçek okuma performansına veya yeni ürün hazırlamaya dönüştürülmez.','',
 'Tek tanımın kavram adı gibi doğal olarak kısa cevaplanan sorular korunur. Kelime/cümle sayısı alt sınırı yoktur. Aynı olayın farklı yönlerden sorulması farklı sınav seçenekleri sunar; bu sorular otomatik olarak bağımsız öğrenme kanıtları sayılmaz. Öğretmen onayı ve sınıf uygulaması yapılmış sayılmaz.','',
 ...demandReview.flatMap(r=>[`## ${r.title}`,'',r.note,'',...r.changes.map(c=>`- ${c.taskId}: ${c.question}`),''])
].join('\n')+'\n');
console.log({texts:records.length,evaluations:records.length*blueprints.length,questions:questionCount,...counts});
