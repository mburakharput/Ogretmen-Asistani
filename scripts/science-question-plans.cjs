// Four individually reviewed sources. These are editorial decisions, not a
// classifier for arbitrary science texts. Regeneration checks exact source hashes.
const texts=require('../app/sinavlar/science-reading-texts.json');
const id=name=>'science-reading-2026-10-16-'+name;
const para=(name,n)=>texts.find(t=>t.id===id(name)).text.split('\n\n')[n-1];
const goals={
 [id('owl')]:['baykuşun uçarken neden az ses çıkardığını','baykuşun kanat ve tüylerinin özelliklerini'],
 [id('tardigrade')]:['su ayısının nerelerde yaşadığını','su ayısının kuraklıkta nasıl korunduğunu'],
 [id('cloud-forest')]:['ağaçların yapraklarından nasıl su aldığını','araştırmacıların suyun hareketini nasıl izlediğini'],
 [id('colour')]:['mürekkep balığının derisindeki renklerin nasıl değiştiğini','renk değiştiren canlıların hangi yolları kullandığını']
};
const purpose={
 [id('owl')]:[para('owl',3),para('owl',2)],
 [id('tardigrade')]:[para('tardigrade',2),para('tardigrade',2)],
 [id('cloud-forest')]:[para('cloud-forest',2),para('cloud-forest',3)],
 [id('colour')]:[para('colour',2),para('colour',3)]
};
const wordNeeds={
 [id('owl')]:[['kadifemsi','kanadın üstündeki tüylerin nasıl olduğunu'],['akımları','kanatların çevresinde nasıl hava hareketleri oluştuğunu']],
 [id('tardigrade')]:[['kriptobiyoz','su ayısının kuraklıkta geçtiği durumu'],['faaliyetleri','su ayısının kuraklıkta nelerinin yavaşladığını']],
 [id('cloud-forest')]:[['algılayıcılar','araştırmacıların suyun hareketini hangi araçlarla izlediğini'],['nemlidir','bulut ormanlarındaki havanın nasıl olduğunu']],
 [id('colour')]:[['pigment','deride renk veren maddelerin ne olduğunu'],['lifleri','renk keselerinin çevresindeki yapıyı']]
};
const vocabulary={};
const words=(name,line)=>vocabulary[id(name)]=line.split('|').map(s=>{const [word,surface,meaning]=s.split('~');return {word,surface,meaning};});
words('owl','av~avına~Bir hayvanın yakalamaya yöneldiği canlı.|esnek~esnek~Kolayca bükülüp biçim değiştirebilen.|aralıklı~aralıklıdır~Aralarında boşluk bulunan.|kadifemsi~kadifemsi~Kadife gibi yumuşak bir dokusu olan.|akım~akımları~Havanın belirli bir yöndeki hareketi.|dağılmak~dağılmasına~Bir yerde toplanmışken farklı yönlere yayılmak.');
words('tardigrade','yosun~yosun~Nemli yerlerde yetişen küçük, çiçeksiz bitki.|pençe~pençeli~Bacağın ucundaki tutunmaya yarayan tırnaklı bölüm.|nemli~nemli~Az miktarda su veya ıslaklık taşıyan.|faaliyet~faaliyetleri~Canlının yaşamını sürdürmesini sağlayan işler ve süreçler.|kriptobiyoz~kriptobiyoz~Elverişsiz koşullarda yaşamsal faaliyetlerin çok yavaşladığı korunma durumu.|mikroskop~mikroskopla~Çok küçük canlıları ve yapıları büyüterek incelemeye yarayan araç.');
words('cloud-forest','gövde~gövdeden~Ağacın köklerle dallar arasında kalan ana bölümü.|sis~sisli~Yere yakın havada asılı duran küçük su damlacıkları.|nemli~nemlidir~Havada su buharının fazla bulunduğu.|yüzey~yüzeyi~Yaprağın dışa dönük üst bölümü.|algılayıcı~algılayıcılar~Suyun hareketini belirlemek için kullanılan ölçüm aracı.|ölçüm~ölçümler~Bir özelliğin durumunu veya miktarını araçla belirleme işi.');
words('colour','hücre~hücrelerde~Canlıların yapısını oluşturan küçük birim.|pigment~pigment~Renk veren madde.|kese~keselerin~İçinde renk maddesi bulunan küçük, torba biçimindeki yapı.|lif~lifleri~Kası oluşturan ince, ipliksi yapı.|yansıtılmak~yansıtılma~Işığın bir yüzeye çarpıp başka yöne gönderilmesi.|işleyiş~işleyiş~Renk değişimini sağlayan yapıların çalışma biçimi.');
const inference={};
function infer(name,term,mechanisms,clues,meaning,knowledge,wrong,note=''){
 (inference[id(name)]??=[]).push({term,mechanisms,clues,meaning,knowledge,wrong,alternatives:[],note});
}
infer('owl','azaltır',['near'],['Baykuşun uçuşunu duymaksa daha zordur.','Baykuşun yumuşak ve aralıklı tüyleri, hava akımlarının dağılmasına yardımcı olarak sesi azaltır.'],'Sesin daha az çıkmasını sağlar.','Daha az ses çıkaran bir hareketi duymak daha güç olabilir.','Sesin daha çok çıkmasını sağlar.');
infer('owl','kadifemsi',['near'],['Arka taraftakiler ise yumuşak, esnek ve aralıklıdır.','Üst yüzeyi kaplayan kadifemsi tüyler de kanadın çevresindeki hava hareketini etkiler.'],'Yumuşak bir dokusu olan.','Bir yüzeyin dokusunu başka bir yumuşak yüzeye benzeterek anlatabiliriz.','Sert ve sivri uçlu.','Kadifeye ilişkin teknik tanım zorunlu değildir; yakın tüy betimlemelerinden yumuşak doku karşılığı kabul edilir.');
infer('tardigrade','hareketlenir',['near'],['Koşullar uygun hâle gelince su ayıları yeniden hareketlenir.','Yosundan alınan bir örneği mikroskopla inceleyen biri, az önce kıpırtısız duran bu küçük canlıların bacaklarını oynatıp yürümeye başladığını görebilir.'],'Yeniden hareket etmeye başlar.','Bacaklarını oynatıp yürüyen bir canlı artık hareketsiz durmuyordur.','Hiç kıpırdamadan kalır.');
infer('tardigrade','kıpırtısız',['contrast'],['Koşullar uygun hâle gelince su ayıları yeniden hareketlenir.','az önce kıpırtısız duran bu küçük canlıların bacaklarını oynatıp yürümeye başladığını görebilir.'],'Hareket etmeden, kıpırdamadan.','Hareketsiz durmak ile bacakları oynatıp yürümek farklı durumlardır.','Hızla yürüyerek.');
infer('cloud-forest','algılayıcılar',['near'],['Araştırmacılar, suyun ağaç içinde hangi yönde ilerlediğini görmek için dallara küçük algılayıcılar yerleştirdi.','Yapraklar ıslakken yaptıkları ölçümler, suyun önce dallara, ardından gövdeye geçtiğini gösterdi.'],'Suyun hareketini belirlemeye yarayan araçlar.','Bir değişimi izlemek için ölçüm yapan araçlardan yararlanılabilir.','Ağaca su taşıyan canlı kökler.','Elektronik çalışma ilkesi ve dış bilgiden araç türü istenmez.');
infer('cloud-forest','nemlidir',['contrast'],['Dağların yüksek kesimlerindeki bulut ormanlarında hava çoğu zaman nemlidir.','Buna rağmen toprak kuru kalabilir. Kökler yeterince su bulamazken yaprakların yüzeyi sisle ıslanır.'],'Havada su buharı vardır; hava kuru değildir.','Sisli, ıslak ortamla kuruluk arasındaki karşıtlık, nemi anlamaya yardımcı olabilir.','Hiç su bulunmayan ve çok kuru.');
infer('colour','işleyiş',['examples'],['Bazı canlılarda renk maddeleri hücrelerin içinde yer değiştirir; bazılarında ışığın yansıtılma biçimi etkili olur.','Mürekkep balığındaysa keselerin çevresindeki kaslar, renk değişiminde görev alır.'],'Yapıların nasıl çalıştığı, renk değişiminin nasıl gerçekleştiği.','Aynı sonuç farklı yapıların farklı biçimde çalışmasıyla ortaya çıkabilir.','Canlının yalnızca büyüklüğü.');
inference[id('owl')].find(w=>w.term==='kadifemsi').excluded='Yakındaki yumuşak sözü başka tüyler için kullanılıyor; üst tüylerin dokusunu bağımsız tahmin ettirecek açık ipucu yok. Anlamı verilen sözcük bulma korunur.';
const prediction={};
function predict(name,cue,knowledge,forecast,end,clue,next){prediction[id(name)]={cue,knowledge,prediction:forecast,stops:[{end,kind:'explanation',clue,knowledge,prediction:next}]};}
predict('owl','Sessiz Kanatlar','Kuşlar kanatlarıyla uçar ve uçarken ses çıkarabilir.','Bir kuşun nasıl daha az ses çıkararak uçtuğu anlatılabilir.','Bu sessizliğin ardında kanatlarının büyüklüğü ve tüylerinin yapısı vardır.','kanatlarının büyüklüğü ve tüylerinin yapısı','Sonraki bölümde kanatların ve tüylerin hangi özelliklerinin sesi azalttığı açıklanabilir.');
predict('tardigrade','Yosunun İçindeki','Nemli ve küçük alanlarda gözle kolayca seçilmeyen canlılar yaşayabilir.','Yosunun içinde yaşayan küçük bir canlı tanıtılabilir.','Boyu bir milimetreden küçük olanlar da bulunur.','pençeli dört çift bacağı vardır','Bu küçük canlının nerede yaşadığı ve yaşamını nasıl sürdürdüğü açıklanabilir.');
predict('cloud-forest','Yapraklara Gelen Su','Bitkiler suya ihtiyaç duyar ve su bitkinin farklı bölümlerine taşınır.','Suyun yapraklara nasıl ulaştığı anlatılabilir.','Ağaç, yapraklarından da su alır.','bu yolculuk ters yönde de gerçekleşir','Yaprakların hangi ortamda ve nasıl su alabildiği açıklanabilir.');
predict('colour','Renk Keseleri','Canlıların derisindeki bazı yapılar görünen rengi etkileyebilir.','Derideki keselerin renklerle ilişkisi anlatılabilir.','derideki küçük renk keseleri ile onları çevreleyen kaslar birlikte çalışır.','renk keseleri ile onları çevreleyen kaslar','Kasların ve renk keselerinin nasıl çalıştığı açıklanabilir.');
const themes={};
themes[id('owl')]=[
 ['Uçuş ve ses konusuyla ilgili üç sözcük veya söz grubunu metinden bulup yazınız.',['kanat','tüy','hava akımı'],[para('owl',2),para('owl',3)]],
 ['Baykuşun uçmasıyla ilgili hareketleri anlatan sözcük veya söz gruplarını metinden bulup yazınız.',['uçmak','kanat çırpmak','yaklaşmak'],[para('owl',1),para('owl',2),para('owl',3)]],
 ['Baykuşun tüylerinin özelliklerini anlatan sözcükleri metinden bulup yazınız.',['yumuşak','esnek','aralıklı','kadifemsi'],[para('owl',2)]]
];
themes[id('tardigrade')]=[
 ['Su ayısının yaşadığı yerlerle ilgili varlık adlarını metinden bulup yazınız.',['yosun','yaprak'],[para('tardigrade',2)]],
 ['Su ayısının yaptığı hareketleri anlatan sözcük veya söz gruplarını metinden bulup yazınız.',['hareketlenmek','bacaklarını oynatmak','yürümek'],[para('tardigrade',3)]],
 ['Su ayısının bulunduğu ortamı veya hareket durumunu anlatan sözcükleri metinden bulup yazınız.',['nemli','kurumuş','kıpırtısız'],[para('tardigrade',2),para('tardigrade',3)]]
];
themes[id('cloud-forest')]=[
 ['Suyun ağaç içindeki yoluyla ilgili bölüm adlarını metinden bulup yazınız.',['kök','gövde','dal','yaprak'],[para('cloud-forest',1),para('cloud-forest',3)]],
 ['Suyun hareketini anlatan sözcük veya söz gruplarını metinden bulup yazınız.',['ilerlemek','su almak','geçmek'],[para('cloud-forest',1),para('cloud-forest',3)]],
 ['Ormandaki havanın ve toprağın durumunu anlatan sözcükleri metinden bulup yazınız.',['sisli','nemli','kuru'],[para('cloud-forest',1),para('cloud-forest',2)]]
];
themes[id('colour')]=[
 ['Renk değişiminde görev alan yapıların adlarını metinden bulup yazınız.',['hücre','kese','kas','lif'],[para('colour',2)]] ,
 ['Renk değişimiyle ilgili hareketleri anlatan sözcük veya söz gruplarını metinden bulup yazınız.',['kasılmak','değişmek','yer değiştirmek'],[para('colour',2),para('colour',3)]],
 ['Renk keselerinin ve kas liflerinin özelliklerini anlatan sözcükleri metinden bulup yazınız.',['küçük','ince'],[para('colour',1),para('colour',2)]]
];
const relations={
 [id('cloud-forest')]:[
  ['“Kuru” sözcüğünün karşıt anlamlısını metinden bulup yazınız.','nemli','nemlidir',para('cloud-forest',2)],
  ['“Nemli” sözcüğünün karşıt anlamlısını metinden bulup yazınız.','kuru','kuru',para('cloud-forest',2)],
  ['“Yukarı” sözcüğünün karşıt anlamlısını metinden bulup yazınız.','aşağı','aşağıya',para('cloud-forest',3)],
  ['“Genellikle” sözüyle aynı anlamda kullanılan sözü metinden bulup yazınız.','çoğu zaman','çoğu zaman',para('cloud-forest',2)]
 ],
 [id('tardigrade')]:[['“Hareketli” sözcüğünün karşıt anlamlısını metinden bulup yazınız.','kıpırtısız','kıpırtısız',para('tardigrade',3)]],
 [id('colour')]:[['“Şekil” sözcüğüyle aynı anlamda kullanılan sözcüğü metinden bulup yazınız.','biçim','biçimi',para('colour',2)]]
};
module.exports={goals,purpose,wordNeeds,vocabulary,inference,prediction,themes,relations};
