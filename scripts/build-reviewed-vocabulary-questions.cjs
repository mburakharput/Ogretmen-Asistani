const fs=require('fs');
const sources=[require('../app/sinavlar/direct-information-pilot.json'),...require('../app/sinavlar/direct-information-reviews.json').analyses];
// Individually selected semantic fields. Indices refer only to this locked corpus;
// emitted records retain the full id and source, never a positional runtime match.
const plans=[
 ['bitkiler','yapraklar|ağaçların|klorofil|dalından'],
 ['görme','göz bebeklerinin|ışığın|yansımaların|görebilir'],
 ['arıların beslenmesi','Besin|bal özü|çiçekler|yiyecek'],
 ['yakalanma ve kurtulma','pençesine|iplerle|çırpınmış|kemirmeye'],
 ['susuzluğu giderme','susamış|testi|su|yudum'],
 ['hava ve sıcaklık','Rüzgâr|Güneş|esmiş|ısıtmaya|sıcaktan'],
 ['yemek ve sofra','Çorbayı|tabağa|sofradan|kabın|lokma'],
 ['birlikte ya da ayrı olma','demet|bağını|birer birer|Birlikte|Ayrılırsanız'],
 ['yemek hazırlama','tencere|pişirmeye|yiyecek|mutfağı'],
 ['kimyasal değişim','oksijenle|kimyasal tepkimeler|enzim|proteindir|asitli'],
 ['kuşların beslenmesi','gagaları|besinlere|Tohum|kabukları|çiçeğin'],
 ['yarış','yarışalım|bitiş|koşup|ilerlemiş'],
 ['bitkiler','meşe|kökünden|sazlara|gövdeleri'],
 ['mutfak eşyaları','kazan|tencere'],
 ['boyama işi','boya kovası|fırçayla|çiti|fırça darbesinden|düzeltmeler'],
 ['bilimsel araştırma','gözlemlerinden|incelerken|keşif|bulguyu|araştırmaya'],
 ['yeryüzü şekilleri','yanardağların|tepeleri|dağları|vadiye|Kıyıdan'],
 ['eğitim ve bilim','matematikçidir|araştırmaları|öğrenci|Yükseköğrenimini|doktorasını'],
 ['kitap paylaşma etkinliği','kütüphanesinde|kitap değişim|tanıtım kartı|yazarı|paylaşım sırası'],
 ['gözlem yapma ve kaydetme','gözlem defteri|kayıtlar|inceleyin|kaydedin|sonuç paragrafı'],
 ['kütüphaneyi kullanma','kütüphanenizi|Kitapların|katalogda|arama|katalog kartları'],
 ['okuma ve araştırma','kitap|araştırıyor|bilgileri|tahminlerini|ayrıntıyı'],
 ['doğa','kar|Tozar|balaban|Yaylâ çiçeği'],
 ['doğadaki yerler','ormana|Kaf Dağından|göle|çöle'],
 ['yerleşme ve geçiş','sığınmışlar|vadiye|otlak|geçit|yol'],
 ['toplantı ve topluluk','kurultay|toplantı|Bozoklar|Üçoklar|Boylar'],
 ['cesaret ve başarı','mücadele|cesaretini|yiğitliğini|erdemini'],
 ['at yetiştirme','seyis|tay|beslemiş|eğitmiş|at binmeyi'],
 ['besinler','bal|şeker|pekmez|Tuz'],
 ['ses ve dinleme','uğultu|kulak vermiş|seslendiğini|duyduklarını'],
 ['avlanma','avcı|yakalamak|tuzak'],
 ['ayakkabı yapımı','deri|kesip|dikmek|Dikişleri|ustalıkla'],
 ['dokumacılık ve giyim','dokumacı|kumaşı|iplik|tezgâhlarda|giysiyi'],
 ['demiryolu ulaşımı','demiryolunun|rayların|Tren|makinisti|Lokomotif|vagona|istasyona'],
 ['ibadet','abdest|namazımı|dua|Seccadeyi|Kur’an'],
 ['yoğurt yapımı','yoğurt mayasıyla|Kaşığı|maya çalıyorum|maya tutar'],
 ['yoğun duygular','yana yana|Aşk|divane|çağlarım'],
 ['yol ve yön bulma','harita|işaretleri|ağacın|palmiye|kayalıklara'],
 ['fotoğraf ve haber paylaşımı','fotoğraf makinesiyle|fotoğraf çektikçe|basında|sosyal medyada'],
 ['müzik ve halk sanatları','sazıyla|ozan|Telleri|çalmaya|ustalığını'],
 ['tarihî yapılar ve kayıtlar','deniz kalesidir|Antik Kenti|kalıntıları|yazıttan|Tarihî kayıtlara'],
 ['sulak alanlarda yaşam','Irmağı|Deltası|sazlıklar|kuşlar|yuva|yavrularını'],
 ['dış görünüş','Kaşları|gözleri|enli enli|Yanağının|benli'],
 ['çiçekler','çiçekler|menevşe|Gül'],
 ['sevgi ve özlem','Aşkın|seni|yanarım'],
 ['yolculuk ve karşılama','yola çıktı|otomobille|Yol|yolculuk|karşılamak'],
 ['askerlik','Alay’ın|komutanıydı|cephelere|üniformasını|tüfek|İstiklal Madalyası'],
 ['cephane taşıma','cephanenin|kağnısı|top mermileri|Yükünü|kışlaya'],
 ['üretim ve saklama yerleri','değirmenine|çuvalına|ambarına'],
 ['alışveriş','pazarına|parayı|düdük alır'],
 ['konuk ağırlama','şölene|sofraya|buyur eden|Baş köşeye|yemekleri'],
 ['su ve yüzme','ırmağın|karşıya geçmenin|boğulurum|Yüzme|yüzmeye'],
 ['korunma ve gizlenme','korkarmış|uzak tutabileceği|kale|saklanan'],
 ['gizlilik','yerini kimseye söylememesi|sırrı|saklandığı'],
 ['bitkilerle tedavi','bitkilerden|ilaç|Hastalanan|çaresini|çınarın'],
 ['yolculuk','yolculuğa|çadırlar|yol göstereceğini|yola koyulmuş|sal|kıyısına'],
 ['toplum ve yönetim','Uygurların|yurdunda|Halk|Buğu Han|hükümdarı'],
 ['uçuş','kanat|tüylerinin|kanat çırpmasını|hava akımları'],
 ['küçük canlıları inceleme','Tardigrad|milimetreden|örneği|mikroskopla'],
 ['suyun ağaçta ilerlemesi','köklerinden|gövdeden|dallara|yapraklara|algılayıcılar|ölçümler'],
 ['canlının yapısı ve renk değişimi','renk keseleri|kaslar|hücrelerde|pigment|kas lifleri'],
];
if(plans.length!==sources.length)throw Error('Corpus mismatch');
const taskId='reviewed-reading:approved-2026-10-17:T.O.5.20/a/K01';
const entries=sources.map((a,i)=>{
 const [field,terms]=plans[i];
 const evidence=terms.split('|').map(quote=>{const start=a.sourceText.indexOf(quote);if(start<0)throw Error(i+': '+quote);return {quote,start,end:start+quote.length};});
 return {textId:a.textId,sourceText:a.sourceText,records:[{taskId,status:'ready',reason:'Metindeki tema alanı ve kaynak ifadeler içerik açısından incelendi. Öğretmen kontrolü bekler.',candidates:[{id:'theme-1',repeatGroup:'theme-1',question:`Metinden ${field} ile ilgili sözcük ve söz gruplarını yazınız.`,answer:`Örnek cevap: ${terms.split('|').join(', ')}. Aynı alanla ilgili, metinde geçen başka uygun ifadeler de kabul edilir.`,criteria:[`${field} alanına giren ifadeleri ayırma; yalnız sözcüğün anlamını açıklamak yeterli değildir.`,`Seçilen ifadelerin metinde bulunması. Ekli veya yalın biçimler ve listedekilerin dışında kalan diğer uygun kaynak ifadeleri kabul edilir; aynı sözcüğün tekrarları ayrı başarı sayılmaz.`],evidence}]}]};
});
// Additional independent word fields found in the same text are retained.
for(const [i,field,terms] of [
 [0,'renkler','sarı|turuncu|kırmızı|yeşildir'],
 [0,'mevsimler','Sonbaharda|İlkbahar|yaz'],
 [2,'haberleşme','bildirir|bilgi|ipucu'],
 [9,'meyveler','elmanın|Armut|muzda'],
 [19,'bitki yetiştirme','Tohumun|saksının|ekim|Sulama'],
 [58,'su ayısının yaşam ortamı','yosunlarda|yaprakların|su tabakası|Ortam'],
]){
 const entry=entries[i],record=entry.records[0],template=record.candidates[0];
 const id='theme-'+(record.candidates.length+1);
 record.candidates.push({...template,id,repeatGroup:id,question:`Metinden ${field} ile ilgili sözcük ve söz gruplarını yazınız.`,answer:`Örnek cevap: ${terms.split('|').join(', ')}. Aynı alanla ilgili, metinde geçen başka uygun ifadeler de kabul edilir.`,criteria:[`${field} alanına giren ifadeleri ayırma; yalnız sözcüğün anlamını açıklamak yeterli değildir.`,template.criteria[1]],evidence:terms.split('|').map(quote=>{const start=entry.sourceText.indexOf(quote);if(start<0)throw Error(i+': '+quote);return {quote,start,end:start+quote.length};})});
}
// Each relation below was checked in its actual use; absent relation types are
// not manufactured to fill a fixed question count.
const relation=(i,key,question,answer,quotes,criteria,repeatGroup)=>{
 const a=sources[i],entry=entries[i],id=`reviewed-reading:approved-2026-10-17:T.O.5.20/b/${key}`;
 let record=entry.records.find(r=>r.taskId===id);
 if(!record){record={taskId:id,status:'ready',reason:'Sözlerin kaynakta birlikte kullanımı ve bağlamdaki anlam ilişkisi incelendi. Öğretmen kontrolü bekler.',candidates:[]};entry.records.push(record);}
 const candidateId='relation-'+(record.candidates.length+1);
 record.candidates.push({id:candidateId,repeatGroup:repeatGroup||candidateId,question,answer,criteria,evidence:quotes.map(quote=>{const start=a.sourceText.indexOf(quote);if(start<0)throw Error(i+': '+quote);return {quote,start,end:start+quote.length};})});
};
relation(2,'K01','Metindeki “yakındaki” ve “uzaktaki” sözleri arasındaki anlam ilişkisi nedir? Bu sözler arının hangi hareketlerini ayırmaktadır?','Karşıt anlam ilişkisi vardır. Yakındaki besin için daire çizme, daha uzaktaki besin için kuyruk sallama dansı yapma anlatılır.',['Yakındaki bir kaynak için daireler çizer.','Daha uzaktaki bir kaynak için kuyruk sallama dansı yapar.'],['Yakın ve uzak arasındaki karşıtlığı belirtme.','İki sözü metindeki farklı dans hareketleriyle doğru ilişkilendirme.']);
relation(6,'K01','Metinde kaplar için kullanılan “geniş” ve “dar” sözleri nasıl bir anlam ilişkisi kurmaktadır? Bu fark yemek yemeyi nasıl etkilemektedir?','Geniş ve dar karşıt anlamlıdır. Geniş, sığ tabaktan turna yiyemezken tilki yer; ağzı dar kaptan turna yerken tilki yiyemez.',['geniş, sığ bir tabağa','ağzı dar ve boynu uzun bir kabın'],['Geniş ve dar arasındaki karşıtlığı açıklama.','Kapların farklı karakterlerin yemek yiyebilmesine etkisini doğru açıklama.']);
relation(7,'K01','Babanın sözlerindeki “birlikte durmak” ve “ayrılmak” nasıl bir karşıtlık oluşturmaktadır? Dal örneği üzerinden açıklayınız.','Birlikte durmak bir arada ve dayanışma içinde olmayı, ayrılmak birbirinden kopmayı anlatır. Bağlı demet kırılmazken tek dalların kırılması bu karşıtlığı gösterir.',['Birlikte durursanız bu demet gibi güçlü olursunuz.','Ayrılırsanız tek dal gibi kolayca kırılırsınız.'],['Bir arada olma ile birbirinden kopma karşıtlığını belirtme.','Demetin ve tek dalın dayanıklılığıyla bağ kurma.']);
relation(9,'K01','Metindeki “hızlandıran” ve “yavaşlatmanın” sözleri hangi karşıtlığı anlatmaktadır? Elmadaki değişimle ilişkilendirerek açıklayınız.','Hızlandırmak sürecin daha çabuk, yavaşlatmak daha geç ilerlemesini anlatır. Enzim tepkimeleri hızlandırır; havayla teması azaltma ve limon suyu kararmayı yavaşlatmaya yöneliktir.',['Enzim, kimyasal tepkimeleri hızlandıran bir proteindir.','Kararmayı yavaşlatmanın yollarından biri, kesilen yüzeyin havayla temasını azaltmaktır.'],['Hızlanma ve yavaşlama karşıtlığını doğru açıklama.','Enzimin görevi ile kararmayı yavaşlatma yöntemlerini karıştırmama.']);
relation(10,'K01','Metinde gagalar için kullanılan “kısa” ve “uzun” sözleri nasıl bir anlam ilişkisi kurmaktadır? Bu sözlerle anlatılan gagaların ne işe yaradığını da açıklayınız.','Kısa ve uzun karşıt anlamlıdır. Kısa ve güçlü gagalar sert kabukları kırmaya, uzun ve ince gagalar çiçeğin içindeki besine ulaşmaya uygundur.',['kısa ve güçlü gagaları','uzun ve ince gagaları'],['Kısa ve uzun arasındaki karşıtlığı belirtme.','Her gaga biçimini metindeki beslenme işleviyle doğru ilişkilendirme.']);
relation(11,'K01','Metindeki “yavaş” ve “hızla” sözleri hangi karşıtlığı göstermektedir? Hangi karakterlerin hareketlerini anlatmaktadır?','Hareketin yavaşlığı ile hızlılığı karşıttır. Yavaş sözü kaplumbağanın yürüyüşünü, hızla sözü tavşanın koşmasını anlatır.',['Kaplumbağa’nın yavaş yürüyüşüne','Tavşan hızla koşup öne geçmiş.'],['Yavaşlık ve hızlılık karşıtlığını belirtme.','Sözleri doğru karakter ve hareketle ilişkilendirme.']);
relation(12,'K01','Sazların sözlerindeki “eğilmek” ve “doğrulmak” hangi karşıt hareketleri anlatmaktadır? Bu hareketler ne zaman gerçekleşmektedir?','Eğilmek dik duruştan yana yatmak, doğrulmak yeniden dik duruma gelmektir. Sazlar rüzgâr geldiğinde eğilir, rüzgâr geçince doğrulur.',['Biz rüzgâr geldiğinde eğiliriz. Geçince yine doğruluruz.'],['Eğilme ve doğrulma arasındaki ters yönlü hareket ilişkisini açıklama.','Hareketleri rüzgârın gelişi ve geçişiyle doğru bağlama.']);
relation(27,'K01','Tayı anlatan “cılız” ve “güçlü” sözleri arasında nasıl bir anlam ilişkisi vardır? Bu sözler tayın hangi değişimini anlatmaktadır?','Bu bağlamda güçsüzlük ve güçlülük karşıtlığı kurulur. Başta zayıf ve güçsüz görünen tay, bakım ve eğitimle güçlenerek hızlı koşan ve yükseğe sıçrayan bir at olur.',['cılız bir tay','Yıllar geçtikçe tay güçlenmiş; hızlı koşan, yükseğe sıçrayan bir at olmuş.'],['Cılızın bu bağlamda zayıf ve güçsüz anlamını belirtme.','Güçlüyle kurulan karşıtlığı tayın zaman içindeki değişimine bağlama.']);
relation(28,'K01','Metindeki “varlıklı” ve “yoksul” sözleri nasıl bir anlam ilişkisi kurmaktadır? Bu sözlerle kimler anlatılmaktadır?','Varlıklı ve yoksul karşıt anlamlıdır. Varlıklı sözü kızın kayınpederini, yoksul sözü kendi babasını anlatır.',['Kızın varlıklı kayınpederi, yoksul babaya bir çift öküz vermiş.'],['Zenginlik ve yoksulluk karşıtlığını belirtme.','İki sözü doğru kişilerle ilişkilendirme.']);
relation(58,'K01','Metindeki “hareketli” ve “kıpırtısız” sözleri hangi karşıtlığı anlatmaktadır? Su ayısının yaşadığı durumlarla açıklayınız.','Hareket etme ve hareket etmeme karşıtlığı vardır. Uygun nemde su ayısı hareketlidir; kuraklıkta bazı su ayıları faaliyetlerini çok yavaşlatıp kıpırtısız bekler. Koşullar yeniden uygun olduğunda hareketlenebilir.',['Hareketli kalabilmeleri için','az önce kıpırtısız duran bu küçük canlıların bacaklarını oynatıp yürümeye başladığını'],['Hareketlilik ile hareketsizlik karşıtlığını açıklama.','Kuraklık ve yeniden uygunlaşan koşullarla ilişki kurma; bütün bireyler için kesin genelleme yapmama.']);
relation(59,'K01','Metindeki “nemli” ve “kuru” sözleri nasıl bir anlam ilişkisi kurmaktadır? Bu sözler ormandaki hangi farklı durumları anlatmaktadır?','Nemli ve kuru karşıt anlamlıdır. Hava çoğu zaman nemliyken toprak kuru kalabilir. Böylece havanın nemli olmasıyla toprağın yeterince su içermesinin aynı şey olmadığı anlatılır.',['hava çoğu zaman nemlidir.','Buna rağmen toprak kuru kalabilir.'],['Nemli ve kuru arasındaki karşıtlığı belirtme.','Havanın durumu ile toprağın durumunu doğru ayırma.']);
relation(0,'K01','Metindeki “ağaç”, “dal” ve “yaprak” sözleri arasında nasıl bir ilişki vardır? Bu ilişkiyi açıklayınız.','Bütün ve parça ilişkisi vardır. Ağaç bütünü oluşturur; dal ağacın, yaprak da dalda bulunan bitkinin bir bölümüdür. Metinde yaprakların dallardan ayrılıp ağacın altında birikmesi anlatılır.',['birçok yaprak dalından ayrılır.','aynı renkler ağacın altında birikir.'],['Ağaç, dal ve yaprağı aynı anlamlı sözcükler olarak göstermeden bütün ve parça ilişkisini belirtme.','Yaprakların daldan ayrılmasıyla kaynak bağını doğru kurma.']);
relation(1,'K01','“Göz” ve “göz bebeği” sözleri aynı şeyi mi anlatmaktadır? Metindeki kullanımlarından hareketle açıklayınız.','Aynı şeyi anlatmaz. Göz bütündür; göz bebeği gözün bir bölümüdür. Metinde yatay dikdörtgene benzeyen bölüm göz bebeğidir, gözün tamamı değildir.',['Bir keçinin gözlerine yakından bakarsanız göz bebeklerinin yatay bir dikdörtgene benzediğini görürsünüz.'],['Bütün ile bölümünü ayırma.','Yatay dikdörtgen biçimini göz bebeğiyle ilişkilendirme; bütün gözün bu biçimde olduğunu söylememe.']);
relation(7,'K01','Metindeki “birer birer” ve “tek tek” sözleri arasında nasıl bir anlam ilişkisi vardır? Dalların kırılmasıyla ilgili ne anlatmaktadır?','Bu kullanımda aynı anlamı karşılar: dalların demet hâlinde değil, ayrı ayrı ele alınıp kırılmasını anlatır.',['Bu kez dalları birer birer verdi.','Oğullar, az önce kıramadıkları dalları tek tek kolayca kırdı.'],['İki sözün bu bağlamda aynı anlamı karşıladığını belirtme.','Dalların ayrı ayrı verilmesi ve kırılmasıyla ilişkilendirme.']);
relation(8,'K01','Metinde pişirme için kullanılan “başlamak” ve “sona ermek” sözleri nasıl bir anlam ilişkisi kurmaktadır? Bu iki durum nasıl gerçekleşmektedir?','Başlamak ile sona ermek karşıt yönlü durumlardır. Tencere öğretilen sözlerle pişirmeye başlar; durduran sözler söylenince pişirme biter.',['Tencere, kadının öğrettiği sözlerle pişirmeye başlıyordu.','durmasını söyleyen sözler duyulunca pişirme sona eriyordu.'],['Başlama ve bitme karşıtlığını açıklama.','Her iki durumu metindeki sözlere bağlama; kaynakta verilmeyen sihirli sözleri uydurmama.']);
relation(10,'K01','Metindeki “uygun” ve “elverişli” sözleri nasıl bir anlam ilişkisi kurmaktadır? Gaganın beslenmedeki görevinden hareketle açıklayınız.','Bu bağlamda yakın/eş anlamlı kullanılır; bir işi yapmaya yarayan, o iş için yeterli özellikte olmayı anlatır. Kısa ve güçlü gaganın sert kabukları kırabilmesi bu anlamı gösterir.',['sert kabukları kırmaya uygundur.','Kısa ve güçlü gaga sert kabukları kırmaya elverişliyken'],['Bu kullanımda uygun ve elverişlinin anlamca birbirini karşıladığını belirtme; eş veya yakın anlam adlandırmasını kabul etme.','Anlamı gaganın sert kabuğu kırma işlevine bağlama.']);
relation(15,'K01','Metindeki “bulgu” ve “keşif” sözleri aynı anlama mı gelmektedir? Anlatıcının yaşadıklarından yararlanarak açıklayınız.','Tam olarak aynı anlama gelmez. Bulgu incelemeyle elde edilen bilgidir; keşif daha önce bilinmeyen bir şeyi ortaya çıkarmayı anlatır. Anlatıcının gördüğü tüpler kendisi için yeni bir bulgudur, ancak daha önce bilindiği için yeni bir keşif değildir.',['Bu olayın daha önce bilindiğini öğrenince şaşırdım.','Bundan sonra bir bulguyu keşif diye duyurmadan önce araştırmaya karar verdim.'],['Bulgu ile keşfin her durumda birbirinin yerine geçemeyeceğini açıklama.','Anlatıcının gördüğünün önceden bilindiği bilgisini kullanma.']);
relation(24,'K01','Metindeki “dar bir yol” ve “vadi herkese dar gelmeye başlamış” sözlerinde “dar” aynı anlamda mı kullanılmıştır? Açıklayınız.','İlkinde yolun genişliğinin az olması anlatılır. İkincisinde nüfus ve sürüler büyüdüğü için vadinin herkese yetmemesi anlatılır. Vadi fiziksel olarak küçülmüş değildir. Sözcük iki kullanımda da sınırlılık bildirir, ancak farklı durumları karşılar.',['Dar bir yoldan geçerek','Sonunda vadi herkese dar gelmeye başlamış.','Yıllar geçmiş; aileler çoğalmış, sürüler büyümüş.'],['Yolun genişliği ile vadinin ihtiyaçlara yetmemesi anlamlarını ayırma.','İkinci kullanımı ailelerin ve sürülerin büyümesine bağlama; vadinin küçüldüğü sonucunu çıkarmama.']);
relation(25,'K01','Kurultayın anlatıldığı metinde “ak” sözünün karşıt anlamlısı hangisidir? Bu iki sözle neler anlatılmaktadır?','Karşıtı karadır. Ak sağ direğin dibine bağlanan koyunun beyaz rengini, kara sol direğin dibindeki koyunun siyah rengini anlatır.',['dibine ak bir koyun bağlatmış.','dibinde kara bir koyun varmış.'],['Akın karşıtı olarak karayı bulma.','İki sözü koyunların renkleri ve doğru konumlarıyla ilişkilendirme.']);
relation(25,'K01','Metindeki “sağ” ve “sol” sözleri hangi anlam ilişkisini kurmaktadır? Bu sözler kurultaydaki düzeni nasıl anlatmaktadır?','Karşıt yönleri belirtir. Bozoklar sağda, Üçoklar soldadır; direk ve hayvanların yerleri de bu iki yana göre düzenlenmiştir.',['Bozoklar sağ yana, Üçoklar sol yana oturmuş.','toplantı yerinin sağına ve soluna yüksek direkler diktirmiş.'],['Sağ ve solu karşıt yönler olarak belirtme.','Bozok ve Üçokların yerlerini doğru ilişkilendirme.']);
relation(26,'K01','Metindeki “cesaret” ve “yiğitlik” sözleri nasıl bir anlam ilişkisi kurmaktadır? İkisi de çocuğun hangi davranışını anlatmaktadır?','Yakın anlamlıdır; korkuya rağmen yürekli davranma ve tehlikeyle mücadele etme özelliklerini anlatır. İkisi de çocuğun boğayla mücadele edip onu yenmesine bağlanır.',['boğayla mücadele edip onu yenerek cesaretini göstermiş.','Onun yiğitliğini gören beyler'],['Cesaret ve yiğitliğin yakın anlamını açıklama; eş anlamlı adlandırmasını da bağlama uygun açıklamayla kabul etme.','Sözleri boğayla mücadeleye bağlama.']);
relation(35,'K01','Metindeki “maya çalmak” sözünde “çalmak” hangi anlamda kullanılmıştır? Hoca’nın ne yaptığına göre açıklayınız.','Burada çalmak, bir şeyi gizlice almak veya bir çalgı çalmak değil, maya katmak anlamındadır. Hoca yoğurt mayasını gölün suyuna döker; bu, gölün gerçekten yoğurt olduğu anlamına gelmez.',['Kaşığı mayaya daldırıp gölün suyuna dökmeye başlamış.','Göle maya çalıyorum.'],['Çalmak sözünün bu kullanımda maya katmak anlamını ayırma.','Hoca’nın yaptığı işleme bağlama; gölün yoğurda dönüştüğünü ileri sürmeme.']);
relation(36,'K01','“Âkil”, akıllı demektir. Şiirde bu sözün karşıtı hangisidir? “Ne âkilem ne divane” dizesini bu ilişkiye göre açıklayınız.','Karşıtı divanedir; aklını yitirmiş veya kendinden geçmiş anlamındadır. Söyleyen, aşkın etkisiyle kendisini ne akıllı ne de divane olarak gördüğünü, karmaşık duygular yaşadığını anlatır.',['Ne âkilem ne divane','Gel gör beni aşk neyledi'],['Divaneyi âkilin karşıtı olarak bulma.','Dizeyi aşkın etkisiyle yaşanan karmaşık ruh hâline bağlama; gerçek bir hastalık tanısı koymama.']);
relation(44,'K01','Şiirde “dün” sözü gece anlamındadır. “Dünü günü” sözleri birlikte kullanıldığında ne anlatılmaktadır?','Gece ve gündüz karşıtlığı bir araya getirilerek bu duygunun sürekli, her zaman yaşandığı anlatılır.',['Ben yanarım dünü günü'],['Gece ve gündüzün karşıt zamanlar olduğunu belirtme.','İki zamanın birlikte kullanılmasını duygunun sürekliliğine bağlama.']);
relation(59,'K01','Metindeki “yukarıdan” ve “aşağıya” sözleri hangi karşıtlığı anlatmaktadır? Suyun alışılmış yolundan farklı olan nedir?','Karşıt yönler anlatılır. Alışılmış yolda su kökten gövdeye, dallara ve yapraklara ilerler; ölçülen durumda yapraklardan dallara ve gövdeye, yani yukarıdan aşağıya ilerler.',['Su, gövdeden geçip dallara ve yapraklara doğru ilerler.','bu kez su yukarıdan aşağıya ilerliyordu.'],['Yukarı ve aşağı arasındaki yön karşıtlığını belirtme.','Yapraklardan gövdeye ilerlemeyi köklerden başlayan alışılmış yoldan ayırma.']);
require('./review-vocabulary-relations-rest.cjs')(
 (i,...args)=>relation(i,'K01',...args),
 (i,reason)=>{
  const taskId='reviewed-reading:approved-2026-10-17:T.O.5.20/b/K01';
  if(entries[i].records.some(r=>r.taskId===taskId))throw Error('Conflicting K01 review '+i);
  entries[i].records.push({taskId,status:'unsupported',reason,candidates:[]});
 }
);
// Idioms have both directions; all rely on actual source phrases.
const idiom=(i,phrase,meaning,event)=>{
 relation(i,'K03',`Metindeki “${phrase}” sözü ne anlama gelmektedir? Olayla ilişkilendirerek açıklayınız.`,`${meaning} ${event}`,[phrase],[`${phrase} sözünün kalıplaşmış anlamını açıklama.`,`Açıklamayı kaynak olayla ilişkilendirme; sözcüklerin düz anlamıyla yetinmeme.`],'idiom-'+phrase);
 relation(i,'K03',`Metinde “${meaning.replace(/\.$/,'')}” anlamında kullanılan sözü bulunuz. Bu sözün hangi olay için kullanıldığını yazınız.`,`${phrase}. ${event}`,[phrase],[`Anlamı karşılayan kaynak sözü bulma: ${phrase}.`,`Sözün kaynakta kullanıldığı olayı doğru belirtme.`],'idiom-'+phrase);
};
idiom(14,'hevesi iyice kaçtı','Bir işi yapma isteğini kaybetmek.','Tom, arkadaşları oyun oynarken uzun çiti boyamak zorunda kalınca boyama isteğini kaybeder.');
idiom(15,'hevesim kırılmadı','Bir işi sürdürme isteğini kaybetmemek.','Anlatıcı gördüğünün önceden bilindiğini öğrense de araştırma isteğini korur.');
idiom(29,'kulak vermiş','Dikkatle dinlemek.','Sarıkız, kayalardan gelen sesin ne olduğunu anlamak için dinler.');
idiom(49,'yolunu gözlemeye','Birinin gelmesini beklemek.','Çocuklar, düdüklerini getirmesini bekledikleri Hoca’nın dönüşünü bekler.');
idiom(14,'alay etti','Birini veya yaptığı işi küçümseyerek onunla eğlenmek.','Ben, çiti boyamak zorunda olan Tom’un çalışmasını küçümseyip onunla eğlenir.');
idiom(27,'alay ettiğini','Birini veya yaptığı işi küçümseyerek onunla eğlenmek.','Bolu Beyi cılız tayı görünce Yusuf’un kendisiyle eğlendiğini sanır; bu, Yusuf’un gerçekten böyle davrandığı anlamına gelmez.');
idiom(33,'kendine geldi','Baygınlıktan kurtulup yeniden bilincine kavuşmak.','Heyecandan bayılan Roberta, tren istasyona dönerken yeniden bilincine kavuşur.');
idiom(46,'hayatını kaybetti','Ölmek.','Nezahet, madalyasını alamadan 1993 yılında ölür; madalya daha sonra torunlarına verilir.');
idiom(49,'hep bir ağızdan','Hep birlikte, aynı anda konuşmak.','Çocuklar Hoca’ya düdüklerinin nerede olduğunu aynı anda sorar.');
idiom(51,'aklına yatmış','Bir düşünceyi uygun ve inandırıcı bulmak.','Kurbağa, akrebin sokarsa kendisinin de boğulacağı sözünü inandırıcı bulup onu taşımayı kabul eder.');
idiom(52,'aklından çıkaramamış','Bir şeyi unutamamak, sürekli düşünmek.','Kral, kızını yılan sokacağı sözünü unutamaz ve onu korumak için denizin ortasına kale yaptırır.');
idiom(52,'hayatını kaybetmiş','Ölmek.','Prenses, üzümlerin arasındaki yılanın sokması sonucu ölür.');
idiom(53,'sözünü tutmuş','Verdiği söze uygun davranmak.','Cemşab, Şahmeran’ın yerini kimseye söylemeyeceğine ilişkin sözünü uzun süre yerine getirir; daha sonra zorlanınca yeri gösterir.');
idiom(54,'yollara düşmüş','Bir amaçla yolculuğa çıkmak.','Lokman Hekim, insanların isteği üzerine ölümün çaresini aramak için yola çıkar.');
idiom(13,'Başın sağ olsun','Bir yakını ölen kişiye başsağlığı dilemek.','Hoca, kazanın öldüğünü söylediği için komşusuna bu sözü söyler. Olayda gerçekten ölen bir insan yoktur; söz, kazanın öldüğü iddiasına bağlı mizah oluşturur.');
idiom(46,'gündeme getirdi','Bir konuyu konuşulması veya ele alınması için ortaya koymak.','Tarihçi, madalyanın verilmesindeki gecikmeyi Meclis kayıtlarını incelerken yeniden ele alınan bir konu hâline getirir.');
idiom(47,'yola koyuldu','Yola çıkmak, yolculuğa başlamak.','Şerife Bacı, yükünü Kastamonu’daki kışlaya götürmek için yolculuğa başlar.');
idiom(55,'yola koyulmuş','Yola çıkmak, yolculuğa başlamak.','Oğuz Kağan, çadırları toplatıp askerleriyle kurdun ardından yolculuğa başlar.');
idiom(0,'rol oynar','Bir işin gerçekleşmesinde etkili olmak.','Farklı renk maddeleri yaprakta kırmızı tonların oluşmasında etkilidir; bir sahnede rol yapmaları anlatılmaz.');
idiom(9,'görev alır','Bir işin gerçekleşmesinde bir işlev üstlenmek.','Enzim elmanın kararmasıyla ilgili tepkimelerde işlev görür; bir insan gibi göreve atanması anlatılmaz.');
idiom(30,'canı yanınca','Acı duymak.','Karınca ayağını sokunca avcı acı duyar ve elindeki dalları düşürür; olayda ateşle yanma yoktur.');
idiom(40,'eline geçmiştir','Birinin yönetimine veya denetimine girmek.','Kalenin 1361’de Kıbrıs Krallığı’nın yönetimine geçmesi anlatılır; birinin kaleyi eliyle tutması değildir.');
idiom(41,'yer alır','Bir bütüne veya listeye dâhil olmak.','Göksu Deltası’nın Ramsar listesine dâhil olduğu anlatılır; listede fiziksel bir arazi kaplaması değildir.');
idiom(48,'peşine düşmüş','Birini izlemeye veya kovalamaya başlamak.','Ese, sütüne su kattığını gören Keloğlan’ı kepçesini alıp kovalamaya başlar.');
idiom(50,'Baş köşeye oturtup','Birini en değerli ve saygın yere oturtmak.','Hoca güzel giysileriyle dönünce ona saygın konuk gibi davranılıp en değerli yer verilir.');
idiom(54,'Yolu Çukurova’ya düşünce','Bir yere gitmiş veya oradan geçiyor olmak.','Diyar diyar gezen Lokman Hekim Çukurova’ya gelince bitkileri görüp Misis’e yerleşir; yolun yere düşmesi anlatılmaz.');
idiom(60,'görev alır','Bir işin gerçekleşmesinde bir işlev üstlenmek.','Mürekkep balığının renk değiştirmesinde keselerin çevresindeki kasların işlevi anlatılır; kaslara insan gibi görev verilmesi değildir.');
idiom(2,'baştan sona','Bir bütünün hiçbir bölümünü dışarıda bırakmadan tamamı.','Arıların yiyecek bulmak için çevrenin her yerini yeniden aramasının gerekmediği anlatılır; yalnız başlangıç ve bitiş noktaları kastedilmez.');
idiom(7,'bir türlü uzlaştıramamıştı','Ne yaparsa yapsın anlaşmalarını sağlayamamak.','Baba oğullarıyla konuşsa da onların tartışmasını bitirip anlaşmalarını sağlayamaz; bir çeşit uzlaşma yöntemi sayılmıyor.');
idiom(21,'hoşuna gider','Beğenmek, bir şeyden zevk almak.','Ece okuduğu kitabı Deniz’in de beğenebileceğini söyler; kitabın fiziksel olarak bir yere gitmesi anlatılmaz.');
idiom(44,'aldı beni benden','Bir duygu veya olayın kişiyi çok etkileyip kendinden geçirmesi.','Söyleyen, aşkın kendisini derinden etkilediğini anlatır; bir kişinin kendisinden fiziksel olarak alınması değildir.');
idiom(49,'Parayı veren düdüğü çalar!','Bir malı satın alabilmek için bedelini ödemek gerekir.','Hoca, düdüğü parasını veren çocuğa getirir. Söz bu alışveriş olayıyla açıklanır; parasız insanların hiçbir haktan yararlanamayacağı gibi bir sonuç çıkarılmaz.');
idiom(50,'Ye kürküm ye!','İnsanın kendisinden çok dış görünüşüne değer verilmesini eleştirmek.','Hoca, güzel giysileriyle dönünce gördüğü ilgiyi kürkünün gördüğünü anlatır. Kürkün gerçekten yemek yiyebileceğini söylemez.');
// Negative decisions are individual content reviews, not the default for an
// absent record. They concern K03 only, not the text's entire vocabulary scope.
for(const [i,reason] of [
 [1,'Görme, yatay duruş ve ışıkla ilgili kullanımlar incelendi. Sözcükleri düz anlamından ayrılan bir bütün olarak çözümlemeyi gerektiren kalıplaşmış söz doğrulanmadı.'],
 [3,'Aslanın pençesini açması ve ayağa kalkması bu olayda gerçek hareketlerdir. Bunlara bırakmak veya isyan etmek gibi dışarıdan deyim anlamı yüklenmez.'],
 [4,'Suya yetişmek, gagasını uzatmak ve testinin başında bulunmak olayın gerçek hareket ve konumlarıdır. Bu kurguya uygun kalıplaşmış dolaylı anlam doğrulanmadı.'],
 [5,'Yolcunun pelerine sarılması ve onu gevşetmesi gerçek giysi hareketleridir. Bir düşünceye sarılmak gibi metinde bulunmayan deyim anlamı istenmez.'],
 [6,'Sofradan aç kalkmak ve bir lokma yiyememek bu olayda gerçekten yemek yiyememeyi anlatır. Bunlar başka bir beklentinin karşılanmaması anlamına taşınmaz.'],
 [8,'Yiyeceğin taşması ve kendilerine yol açmaları gerçek olaylardır. Yol açmak burada bir olaya sebep olmak anlamında değildir; pişirmeyi durduran sihirli sözler de kaynakta verilmez.'],
 [10,'Gagaların kabuk kırma ve çiçeğe uzanma işlevleri gerçek kullanımlardır. Uygun/elverişli ilişkisi K01de sorulur; bu kurgu için dolaylı kalıplaşmış anlam doğrulanmadı.'],
 [19,'Gözlem, tahmin ve kayıt yönergeleri incelendi. Tahmini gözlemle karıştırmamak, anlamı çözümlenecek bağımsız bir deyim diye sunulmadı; tek sözcüğün farklı anlamı bu kurguya zorlanmaz.'],
 [56,'Işığın ağaca inmesi ve gövdeden çocukların çıkması anlatının olağanüstü olaylarıdır. Bunlar kendiliğinden deyim sayılmaz; Buğu Han adıyla anılmak da gerçek adlandırmadır.'],
 [57,'Kanat çırpmak ve avına sesini duyurmadan yaklaşmak gerçek uçuş ve işitme olaylarıdır. Sesini duyurmak burada görüşünü topluma kabul ettirmek anlamında kullanılmaz.'],
 [58,'Kriptobiyoz ve yeniden hareketlenme bilimsel süreçtir. Bir duruma geçmek veya bekleyişin sona ermesi, bu kaynakta deyimsel dolaylı anlam hedefi olarak doğrulanmadı.'],
 [59,'Suyun yolculuğu anlatımında yolculuk sözcüğü aktarılmış anlam taşır; bu tek sözcük bağımsız bir deyim sayılmaz. Kaynakta K03 için uygun kalıplaşmış dolaylı anlam doğrulanmadı.'],
 [11,'Gözlerini açmak uykudan uyanmayı, yerinden fırlamak yarışa yetişmek için hızla kalkmayı anlatır. Anlamak veya farkına varmak gibi deyimsel anlamlar bu gerçek hareketlere yüklenmez.'],
 [12,'Meşenin devrilmesi ve sazların ayakta kalıp eğilmesi gerçek bitki duruşlarıdır. Bunlar yenilgiye uğramak veya güçlükleri aşmak anlamındaki deyimler gibi sorulmaz; fablın çıkarılacak dersi ayrı işlemdir.'],
 [16,'Çıplak ada ve canlı bitkilerdeki anlamlar tek sözcüklerin bağlam kullanımlarıdır. Geçen yer ve gözlem ifadelerinde bu kurguya uygun bağımsız kalıplaşmış dolaylı anlam doğrulanmadı.'],
 [17,'Bilim kurumlarında görev almak, bir başkanlık veya kurum görevini gerçekten üstlenmektir. Öğrenci yetiştirmek de mesleki eğitim çalışmasıdır; insan dışı yapılara işlev aktarılan kaynaklarla aynı deyim sorusuna çevrilmedi.'],
 [18,'Tanıtım kartı, kişisel bilgi ve paylaşım sırası etkinliğin doğrudan terimleridir. Seçilen metinde parçalarının düz anlamından ayrılan bağımsız bir kalıplaşmış söz doğrulanmadı.'],
 [20,'Sayın, teşekkür ederiz ve saygılarımızla yazışma kalıplarıdır; burada açık hitap ve nezaket işlevleri vardır. Parçalarının düz anlamından ayrılan dolaylı anlamı çözümleme hedefi doğrulanmadı; yazışma işlevi ayrı bileşende değerlendirilmeli.'],
 [22,'Deli gönül ve balaban bakışlı gibi şiirsel nitelemeler ile benzetmeler incelendi. Bu kısa kaynakta anlamı kalıplaşmış bir bütün olarak çözümlenecek bağımsız söz doğrulanmadı; uğru nakışlı için dışarıdan kesin nesne anlamı eklenmez.'],
 [23,'Yolu şaşırmak burada gerçek güzergâhı kaybetmeyi; göle ve çöle gitmek olağanüstü yolculuğu anlatır. Doğru davranıştan sapmak gibi metinde bulunmayan deyim anlamı yüklenmez.'],
 [24,'Dar gelmek bağlama göre kullanım ilişkisi olarak K01de işlendi. Yol açmak ise dağda gerçek geçit açmaktır. K03 için bundan ayrı, kalıplaşmış dolaylı anlam hedefi doğrulanmadı.'],
 [25,'Bir araya gelmek burada boyların aynı kurultayda gerçekten toplanmasını anlatır. Oturma yönleri, renkler ve topluluk adları doğrudan kullanılır; bu kurgu için ayrı bir dolaylı kalıp anlamı doğrulanmadı.'],
 [26,'Ad vermek ve beylik vermek anlatının gerçek adlandırma ve yetki verme işlemleridir. Cesaret ve yiğitlik ilişkisi K01de sorulabilir; K03 için ayrı bir kalıplaşmış dolaylı anlam doğrulanmadı.'],
 [28,'Tuz kadar sevmek olay içinde kurulmuş bir benzetmedir. Geyiğe dönüşmek ve ağacın bütünleşmesi masalın olağanüstü olaylarıdır; bunlar kalıplaşmış deyim diye sunulmaz.'],
 [31,'Elinde deri kalması gerçek malzeme durumunu, geçimini sağlamak da çalışıp yaşam ihtiyaçlarını karşılamayı anlatır. Bu kurgu için sözcüklerin düz anlamından ayrılan ayrı bir kalıp anlamı doğrulanmadı.'],
 [32,'Halkın önüne çıkmak kralın gerçekten görünmesini anlatır. Giysilere düşkün olmakta çözümlenecek anlam düşkün sözcüğündedir; sahtekârların iddiaları bağımsız deyim anlamı diye sunulmaz.'],
 [34,'Saç okşama, abdest, namaz, kitap okuma ve yeniden yatağa yatırma gerçek hatıra olaylarıdır. Bu kurgu için kalıplaşmış dolaylı anlam doğrulanmadı.'],
 [35,'Maya çalmakta çalmak sözcüğünün kullanım anlamı K01de işlendi. Mayanın tutması sorusu olayın gerçek beklentisine ilişkindir; aynı sözcük anlamı ayrıca deyim hedefi sayılarak çoğaltılmadı.'],
 [36,'Yeller, yollar ve sellerle benzetmeler; aşkın kana boyaması şiirsel imgeler olarak incelendi. Kana boyamak sözünün şiddet ve kan dökme kalıp anlamı bu şiire taşınamaz. Bu kaynak için güvenle anahtarlanabilecek bağımsız kalıplaşmış anlam hedefi doğrulanmadı.'],
 [37,'Haritanın peşinden koşmak ve işaretleri izlemek gerçek arama hareketleridir. Hazine beklentisi ile dondurma sürprizi olayın sonucudur; kalıplaşmış dolaylı söz anlamı değildir.'],
 [38,'Tanık olmak burada balıkçı ile leyleğin buluşmasını bizzat görmeyi anlatır. Fotoğraf çekmek ve paylaşmak gerçek işlemlerdir; K03 için parçalarının düz anlamından ayrılan bir kalıp anlamı doğrulanmadı.'],
 [39,'Saza keklik kondurmak bu efsanede gerçekten gerçekleşen olağanüstü olaydır. Bunu kaynakta olmayan bir deyim anlamı olarak sormak veya ustalık ölçütüne yeni olay eklemek uygun görülmedi.'],
 [42,'Erik gözler benzetme, enli enli ikileme, kara ve benli görünüş nitelemeleridir. Bu kısa ninnide bağımsız bir kalıplaşmış dolaylı söz anlamı doğrulanmadı; diğer söz varlığı/söz sanatı hedefleri bununla reddedilmez.'],
 [43,'Çiçeklerin selam durması, menekşenin boyun eğmesi ve gülün utanması kişileştirme bağlamındadır. Boyun eğmek sözü isteği zorla kabul etmek diye anahtarlanmaz; bağımsız deyim sorusu yerine söz sanatı incelemesinde ele alınmalı.'],
 [45,'Yola çıkmak ve karşılamak gerçek yolculuk ile karşılama işlemleridir. İlk karargâh olmak tarihsel işlevdir; bu kurgu için ayrı kalıplaşmış dolaylı anlam doğrulanmadı.'],
]){
 const taskId='reviewed-reading:approved-2026-10-17:T.O.5.20/b/K03';
 if(entries[i].records.some(r=>r.taskId===taskId))throw Error('Conflicting review '+i);
 entries[i].records.push({taskId,status:'unsupported',reason,candidates:[]});
}
if(entries.some(e=>!e.records.some(r=>r.taskId.endsWith('T.O.5.20/b/K03'))))throw Error('Missing K03 review');
if(entries.some(e=>!e.records.some(r=>r.taskId.endsWith('T.O.5.20/b/K01'))))throw Error('Missing K01 review');
fs.writeFileSync('app/sinavlar/reviewed-literacy-question-data.json',JSON.stringify({version:'reviewed-literacy-v4-2026-10-17',catalogueVersion:sources[0].catalogueVersion,entries},null,2)+'\n');
console.log(entries.length+' reviewed thematic vocabulary records');
