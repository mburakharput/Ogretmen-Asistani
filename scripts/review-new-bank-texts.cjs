const fs=require('node:fs');const path=require('node:path');
const root=path.join(__dirname,'../app/sinavlar');
const read=n=>JSON.parse(fs.readFileSync(path.join(root,n),'utf8'));
const write=(n,d)=>fs.writeFileSync(path.join(root,n),JSON.stringify(d,null,2)+'\n');
const data=read('prepared-reading-text-data.json'),patches=read('folklore-editorial-patches.json');
const revisions={
 'maarif-local-history-v1-O001':{
  subtype:'Öykü',genre:'story',
  text:'Mustafa Kemal Paşa ve Temsil Heyeti, 18 Aralık 1919’da Sivas’tan Ankara’ya gitmek üzere yola çıktı. Üç otomobille yol alıyorlardı. Araçlar eskiydi; yol ve hava koşulları da yolculuğu güçleştiriyordu. Ankara’ya ulaşmaları dokuz gün sürdü.\n\n27 Aralık günü Ankara’ya yaklaştıklarında, onları karşılamaya çıkan insanlarla karşılaştılar. Ankaralıların bir bölümü Beynam ormanlarına kadar gelmişti. Dikmen sırtlarına uzanan yol boyunca atlı Seymenler sıralanmıştı. Ankara’nın yöresel kıyafetlerini giyen bu topluluk, şehre gelen heyeti karşılamak için toplanmıştı.\n\nUzun yolculuğun sonunda Mustafa Kemal Paşa ve arkadaşları Ankara’ya ulaştı. Seymenler ve halk onları karşıladı. Heyet, Ankara’daki Ziraat Mektebine yerleşti; burası Millî Mücadele çalışmalarının yürütüldüğü ilk karargâh oldu.',
  words:['heyet','koşul','yöresel','Seymen','karargâh','mektep'],
  structure:'Sivas’tan hareket → araç ve yol koşullarının yolculuğu uzatması → yol boyunca karşılama → Ankara’ya varış ve karargâha yerleşme.',
  relation:'Eski araçlar ile yol ve hava koşullarının yolculuğu uzatması; karşılama için insanların yol üzerinde toplanması.',
  limits:'Kaynağa dayalı tarihî olay anlatısı Öykü grubunda gösterilir; kurmaca veya birinci kişi anısı değildir. Yeni konuşma, iç düşünce ve kişisel tanıklık uydurulmadı. Önceki yorumlu kapanış çıkarıldı. Belirli saat ve “son büyük alay” nitelemesi bu sürümde kullanılmadı.',
  extraSource:'https://ataturkansiklopedisi.gov.tr/detay/1262/Ankara-Ziraat-Mektebi; https://ankara.ktb.gov.tr/TR-396002/segmenler--segmenlik-gelenegi.html'
 },
 'maarif-local-history-v1-O002':{
  subtype:'Biyografi',genre:'information',
  text:'Nezahet Baysel, küçük yaşta annesini kaybetti. Babası Hafız Halit Paşa, 70. Alay’ın komutanıydı. Millî Mücadele başlayınca babasıyla birlikte cephelere gitti. Askerlerin yanında büyüyen Nezahet, Geyve’de ilk üniformasını giydi. Ancak o dönemde kullanılan tüfekler ona ağır geliyordu. Akhisar’da kendisine taşıyabileceği bir tüfek verildi.\n\nNezahet’in cephedeki hizmetleri Mecliste de konuşuldu. 30 Ocak 1921’de ona İstiklal Madalyası verilmesi kararlaştırıldı. Savaşın yoğunluğu içinde karar uygulanamadı. Yıllar geçti; Nezahet madalyasına kavuşamadan 1993’te hayatını kaybetti.\n\n2013 yılında bir tarihçi, Meclis tutanakları ve arşiv belgeleri üzerinde çalışırken bu gecikmeyi gündeme getirdi. Bunun üzerine madalya işlemleri tamamlandı. Ankara’daki törende İstiklal Madalyası ve beratı Nezahet’in torunlarına verildi.',
  words:['üniforma','cephe','alay','madalya','berat','arşiv','tutanak'],
  structure:'Çocukluk ve babasının yanında cepheye gidiş → üniforma ve tüfek → madalya kararı ve gecikme → arşiv çalışması ve torunlara teslim.',
  relation:'Ağır tüfek nedeniyle farklı tüfek verilmesi; arşiv çalışmasının gecikmiş madalya işlemlerinin gündeme gelmesini sağlaması.',
  limits:'Bir kişinin yaşamından kaynakla doğrulanan dönemleri anlattığı için Biyografi olarak sınıflandırıldı. Birinci kişi anısı veya kurmaca diyalog değildir. Kaynaktaki tutarsız yaş ayrıntıları tekrarlanmadı; tarihsel bir çocuğun cephede bulunması günümüz için örnek davranış yönergesi değildir. Öğrenciden metin dışı askerî bilgi istenmez.'
 },
 'maarif-local-history-v1-O003':{
  subtype:'Öykü',genre:'story',
  text:'1921 yılının kışında, İnebolu’ya getirilen cephanenin Kastamonu’ya taşınması gerekiyordu. Öküzü ve kağnısı olan insanlar bu iş için yola çıkıyordu. Şerife Bacı da onlara katıldı. İnebolu’da kağnısına top mermileri yüklendi. Yükünü Kastamonu’daki kışlaya götürmek üzere yola koyuldu.\n\nYolculuk günler sürdü. Kar ve tipi, cephane taşıyanların ilerlemesini güçleştiriyordu. Anlatıldığına göre Şerife Bacı’nın yanında kundaktaki bebeği de vardı. Mermilerin ıslanmasını önlemek için atkısını yükün üzerine örtmüştü.\n\nKarlı bir gecede kışlanın önüne kadar geldi. Ancak soğuğa dayanamadı; nöbetçi asker onu kağnısının yanında donmuş hâlde buldu. Aynı anlatıda bebeğin sağ bulunduğu ve bir aileye verildiği aktarılır.',
  words:['cephane','kağnı','kışla','tipi','kundak','nöbetçi','atkı'],
  structure:'Taşıma ihtiyacı → yükün alınması → kış koşullarında yolculuk → kışla önünde bulunma; bebek ve atkı ayrıntıları rivayet olarak ayrılır.',
  relation:'Kar ve tipinin yolculuğu güçleştirmesi; anlatıda mermilerin ıslanmaması için atkıyla örtülmesi.',
  limits:'Kaynağa dayalı tarihî anlatı Öykü altında gösterilir; anı veya kurmaca diyalog değildir. Bebek ve örtü ayrıntıları kaynakta rivayettir. Metindeki “Anlatıldığına göre” ve “aynı anlatıda” kayıtları korunur; bunlar kesin tanıklık gibi sorulmaz. Hazır ders cümlesi eklenmedi.'
 },
 'maarif-local-folktale-v1-O001':{
  subtype:'Masal',genre:'story',
  text:'Keloğlan iş bulmak için sütçü Ese’ye gitmiş. Ese, müşterilere satacağı süte su katıyormuş. Keloğlan seslenince korkup kovayı devirmiş, sonra da kepçesini kapıp onun peşine düşmüş.\n\nKeloğlan kaçarken Köse’nin değirmenine sığınmış. Köse de müşterilerin çuvallarından kendi çuvalına un aktarıyormuş. Keloğlan’ı görünce değneğini alıp kovalamaya başlamış. İki adamdan kurtulmak isteyen Keloğlan, köy meydanındaki kalabalığa karışmış.\n\nMeğer panayırda masal yarışması varmış. Meydana giren üçünü yarışmacı sanmışlar. Ödülü duyunca Ese ile Köse kovalamayı unutmuş. Ese, ineğinden evlere süt hattı çektiğini; Köse, bir çekirgeyle orduya un taşıdığını anlatmış.\n\nKeloğlan da Ese’nin su katılmış sütüyle kuruyan gölü doldurduklarını söylemiş. Ese öfkeyle üzerine yürüyünce Subaşı ondan kuşkulanmış. Keloğlan, taşan suyu Köse’nin çuvalıyla taşımaya çalıştıklarını, ama çuvaldaki delikten unun Köse’nin ambarına aktığını anlatmış. Köse de öfkelenince Subaşı onun da hesabını sormaya karar vermiş.\n\nKeloğlan masalını, karıncaların fındık kabuklarıyla su taşıyıp tarlaları kurtarmasıyla bitirmiş. Subaşı iki adamı sorgulamaya götürmüş. Yarışmayı kazanan Keloğlan’a bir eşek vermişler. Eşeğe Karakaçan adını vermiş; onunla pazara odun taşımış.',
  words:['değirmen','kepçe','panayır','ambar','kuşkulanmak','sorgulamak','ödül'],
  structure:'İş arama → iki hileyi görme → kovalamaca → yarışmaya karışma → masallarla hileleri ima etme → tepkilerin kuşku uyandırması → soruşturma ve ödül.',
  relation:'Saklanmak için değirmene girme; kalabalığa sığınmanın yarışmaya katılmaya dönüşmesi; ödülün kovalamacayı durdurması; adamların tepkilerinin Subaşı’yı kuşkulandırması.',
  limits:'Bu çevrimiçi çocuk anlatısının yeniden anlatımıdır; belirli bir yöreden doğrulanmış sözlü derleme diye sunulmaz. Göl ve çekirge olayları kişilerin anlattığı masalların içindedir; köyde gerçekten olmuş olaylarla karıştırılmaz. Kahkahalar tek başına hilelerin ispatı değildir; Subaşı tepkiler üzerine sorgulamaya götürür.'
 },
 'maarif-local-folktale-v1-O002':{
  subtype:'Fıkra',genre:'story',
  text:'Nasreddin Hoca bir gün Akşehir pazarına gitmek üzere yola çıkmış. Mahallenin çocukları çevresini sarmış:\n— Hoca, bize de düdük alır mısın?\nHoca onların isteğini kabul etmiş. Çocuklardan yalnız biri elindeki parayı uzatmış. Hoca parayı cebine koyup yoluna devam etmiş.\n\nAkşamüstü çocuklar Hoca’nın yolunu gözlemeye başlamış. Eşeğini uzaktan görünce yanına koşup hep bir ağızdan sormuşlar:\n— Bizim düdüklerimiz nerede?\n\nHoca cebinden bir düdük çıkarıp parasını aldığı çocuğa vermiş. Ötekiler de düdük bekleyince onlara dönmüş:\n— Parayı veren düdüğü çalar!',
  words:['pazar','düdük','cep','uzatmak','yolunu gözlemek','hep bir ağızdan'],
  structure:'Çocukların isteği → bir çocuğun para vermesi → pazara gidiş → dönüşte düdüklerin sorulması → tek düdük ve son söz.',
  relation:'Para veren çocuğun düdük alması ile diğer çocukların yalnız istekte bulunmuş olması arasındaki bağlantı.',
  limits:'Son söz fıkranın kişisinin sözüdür; anlatıcıdan hazır ana fikir açıklaması eklenmedi. Nükte ve ödeme gibi eski listede olup yeni öğrenci metninde geçmeyen sözcükler çıkarıldı. Fıkra tarihî tanıklık sayılmaz; bağlamdan anlamı zayıf sözcüklerde dış sözlük desteği ayrı belirtilmelidir.'
 },
 'maarif-local-folktale-v1-O003':{
  subtype:'Fıkra',genre:'story',
  text:'Nasreddin Hoca’yı bir gün şölene çağırmışlar. Hoca günlük giysileriyle gidince kimse onunla ilgilenmemiş. Ne yer gösteren olmuş ne de sofraya buyur eden.\n\nHoca buna içerlemiş. Eve dönüp bayramlıklarını giymiş, kürkünü de üzerine almış. Şölen evine yeniden gittiğinde onu kapıda karşılamışlar. Baş köşeye oturtup önüne en güzel yemekleri koymuşlar.\n\nHoca, tabağına yemek geldikçe kürkünün eteğini yemeğe uzatmış:\n— Ye kürküm ye!\nSofradakiler şaşırıp sormuşlar:\n— Hoca, ne yapıyorsun?\nHoca kürkünü göstererek cevap vermiş:\n— Bu ilgi bana değil, kürküme. Yemek de onun hakkı olsun!',
  words:['şölen','içerlemek','bayramlık','kürk','buyur etmek','baş köşe','ikram'],
  structure:'İlk gelişte önemsenmeme → eve dönüp giysi değiştirme → ikinci gelişte ağırlanma → kürke yemek verme ve son konuşma.',
  relation:'Giysinin değişmesinin davetlilerin davranışını değiştirmesi; Hoca’nın gördüğü farklı ilgiye kürke yemek vererek karşılık vermesi.',
  limits:'Fıkra anonim anlatıdır; tarihî anı değildir. Son konuşma korunur; ardından nükteyi açıklayan öğretmen paragrafı eklenmez.'
 },
 'maarif-local-text-v1-O017':{
  subtype:'Halk hikâyesi',genre:'story',
  text:'Bir gün Silifke yakınlarındaki Yörük obasına, omzunda sazıyla bir ozan gelmiş. Oba beyinin çadırına konuk olmuş. Bir süre sohbet ettikten sonra bey ondan ustalığını göstermesini istemiş:\n— Ozan dediğin sazına keklik kondurur. Çal da görelim!\nBaşaramazsa obadan ayrılmasını söylemiş.\n\nOzan sazını eline alıp bir ardıç ağacına yaslanmış. Telleri çalmaya başlamış; çalarken keklik gibi ötüyormuş. Sesi duyan keklikler çevresine toplanmış. Kimi sazına, kimi omzuna konmuş.\n\nBey, sazın başına toplanan keklikleri görünce ozanın ustalığını kabul etmiş. Ona mal ve davar armağan etmiş.',
  words:['oba','ozan','ardıç','davar','ustalık','armağan'],
  structure:'Obaya konuk olma → beyin sınaması → sazla keklik sesini taklit etme → kekliklerin gelişi → ustalığın kabulü ve armağan.',
  relation:'Keklik sesini taklit etmenin kuşları çekmesi; kuşların gelişi üzerine beyin ustalığı kabul etmesi.',
  limits:'Yerel sözlü kültür anlatısıdır; tarihî olay veya kuş davranışlarına ilişkin bilimsel genelleme sayılmaz. Kaynakta olmayan “yıllarca anlattılar” kapanışı çıkarıldı.'
 },
 'maarif-local-text-v1-B013':{
  subtype:'Makale',genre:'information',
  text:'Mersin’in Erdemli kıyısından denize bakıldığında, küçük bir adacık üzerindeki Kızkalesi görülür. Kale kıyıdan yaklaşık 600 metre uzaktadır. Karşısında, Korykos Antik Kenti’nin karadaki kalıntıları bulunur. Denizdeki bu yapı, kentin deniz kalesidir.\n\nKalenin ne zaman yapıldığını anlamamıza bir yazıt yardımcı olur. Yazıtta yer alan bilgiye göre yapı, 1199’da I. Leon tarafından yaptırılmıştır. 1361’de ise Kıbrıs Krallığı’nın eline geçmiştir. Böylece kalenin geçmişi hakkında yalnız anlatılardan değil, yazıtlardan ve tarihî kayıtlardan da bilgi edinilir.',
  words:['adacık','kalıntı','yazıt','yaptırmak','kayıt','bilgi edinmek'],
  structure:'Kıyıdan konum tanıtımı → karadaki yerleşimle ilişki → yazıtın verdiği tarih → yönetim değişikliği.',
  relation:'Yazıtın yapım tarihi hakkında bilgi sağlaması; deniz kalesinin karadaki Korykos yerleşimiyle birlikte tanıtılması.',
  limits:'Kısa bilgi yazısı Makale grubuna yerleştirildi; gezi deneyimi veya kişisel anı değildir. Kızkalesi Efsanesi’yle karıştırılmaz. Roma dönemindeki kullanım ile 1199 yapım tarihini aynı yapının kesintisiz öyküsü gibi birleştiren ifade çıkarıldı.'
 },
 'maarif-local-text-v1-B014':{
  subtype:'Makale',genre:'information',
  text:'Göksu Irmağı, Silifke ile Taşucu arasında Akdeniz’e ulaşır. Irmağın kıyıya taşıdığı kum ve toprak burada birikir. Zamanla oluşan kıyı ovasına Göksu Deltası denir. Deltada suyla kaplı bölümler, sazlıklar ve kıyı alanları yan yana bulunur.\n\nBu farklı alanlar, kuşların bölgeyi farklı zamanlarda kullanmasına olanak verir. Göç eden kuşlar burada beslenip dinlenir. Bazı kuşlar kışı deltada geçirir; bazıları da yuva yapıp yavrularını büyütür. Böylece delta, kuşlar için yalnız yolculuk sırasında uğranan bir yer değildir.\n\nGöksu Deltası, uluslararası öneme sahip sulak alanların yer aldığı Ramsar listesine alınmıştır. Bu statü, alanın uluslararası düzeyde tanınan önemini belirtir.',
  words:['ırmak','delta','birikmek','sazlık','göç','sulak alan'],
  structure:'Irmağın taşıdığı malzeme ve delta oluşumu → yaşam alanlarının çeşitliliği → göç, kışlama ve üreme için kullanım → Ramsar statüsü.',
  relation:'Taşınan malzemenin birikmesiyle delta oluşması; yaşam alanlarının kuşların beslenme, dinlenme ve üreme işlevleriyle ilişkisi.',
  limits:'Kısa bilgi yazısı Makale grubunda gösterilir. Tür sayısı gibi değişebilen istatistikler eklenmedi. Ramsar yalnız statü adıdır; tek başına bütün koruma uygulamalarını açıklamaz. Metne yeni hayvan davranışı veya gözlem yapan kişi eklenmedi.'
 }
};
const poemWords={
 'maarif-local-turkish-v1-S003':['enli','benli','Yörük','kara','erik','köylü'],
 'maarif-local-turkish-v1-S004':['salınmak','menevşe','hicap','selam durmak','boyun eğmek','kızarmak'],
 'maarif-local-turkish-v1-S005':['aşk','gerek','yanmak','dün','gün']
};
const aliases={'Halk fıkrası':'Fıkra','Halk masalı varyantı':'Masal','Tarihî anekdot anlatısı':'Öykü','Halk ninnisi':'Şiir','Halk şiirinden seçme dörtlük':'Şiir','Bilgilendirici metin':'Makale'};
for(const t of data){
 const old=t.text,r=revisions[t.id];
 if(r){
  t.text=r.text;t.subtype=r.subtype;t.genre=r.genre;
  const n={...t.preparationNotes,vocabulary:r.words.filter(w=>w!=='ikram'),structure:r.structure,limits:r.limits,wordCount:t.text.split(/\s+/u).length,teacherApproved:false};
  n.treatment='Kaynak olay ve bilgiler korunarak doğal Türkçe yeniden anlatıldı; gereksiz yorumlu kapanışlar çıkarıldı, olaylar arasındaki geçişler kaynakla tamamlandı. Birebir alıntı değildir.';
  n.sourceInspection='Kaynak bu incelemede yeniden kontrol edildi; yeni anlatımda kullanılan olay ve bilgi sırası gözden geçirildi. Önceki öğrenci metnine eklenen açıklayıcı yorumlar çıkarıldı.';
  if(t.id==='maarif-local-history-v1-O001')n.sourceInspection='Atatürk Ansiklopedisi’nin ana maddesi JavaScript nedeniyle tam okunamadı; Beynam karşılama bilgisi arama kaydıyla, dokuz günlük yolculuk ve karargâh bilgisi Ankara Ziraat Mektebi maddesiyle, Seymenlerin karşılaması Ankara İl Kültür ve Turizm Müdürlüğü sayfasıyla karşılaştırıldı.';
  if(r.extraSource)n.sourceInspection+=' Ek kaynaklar: '+r.extraSource;
  n.readiness='Olay ve bilgi bağlantıları, söz varlığı ve çıktı adayları yeniden incelendi; öğretmen onayı bekleniyor. Aynı yanıt ayrı çıktılar için tekrar başarı kanıtı sayılmamalıdır.';
  n.candidates=n.candidates.filter(c=>!['T.O.5.13/a','T.O.5.13/b','T.O.5.14/a'].includes(c.component)||t.genre==='story');
  n.candidates=n.candidates.map(c=>({...c,evidence:c.component==='T.O.5.16/a'?'Bölümler şu ilerleyişte ayırt edilebilir: '+r.structure:c.component==='T.O.5.21/a'?'Özet için olay veya bilgiler arasındaki bağlantılar incelenebilir: '+r.structure:c.component==='T.O.5.21/c'?'Bu sıralama ve bağlantılar kendi cümleleriyle özetlenebilir: '+r.structure:c.evidence}));
  // Replace old literal facts (such as time of day) with evidence from the revised passage.
  n.candidates=n.candidates.filter(c=>c.component!=='T.O.5.6/a');
  if(t.genre==='story')n.candidates.push({component:'T.O.5.6/a',evidence:'Metindeki kişi, yer ve zaman ifadeleri bağlam ipuçları olarak incelenebilir; kesin tarih bulunmayan anlatıda tarih uydurulmaz.'});
  const add=(component,evidence)=>{const i=n.candidates.findIndex(c=>c.component===component);if(i>=0)n.candidates[i]={component,evidence};else n.candidates.push({component,evidence});};
  add('T.O.5.6/b','Metinde açıkça verilen eylem ve bilgiler belirlenebilir. Sonradan çıkarılan ders açık bilgi sayılmaz. İncelenecek içerik: '+r.structure);
  const wordEvidence={
   'maarif-local-history-v1-O001':'Heyetin birlikte yolculuk eden kişiler olması, koşulların araç/yol/hava ile verilmesi ve karargâhın çalışmaların yürütüldüğü yer olarak açıklanması anlam için ipuçlarıdır.',
   'maarif-local-history-v1-O002':'Üniforma giyilmesi; tutanak ve arşiv belgelerinin tarihçinin çalışmasında kullanılması anlam için ipuçları verir. Beratın anlamı yalnız madalyayla birlikte verilmesinden tam belirlenemez; sözlük desteği gerekir.',
   'maarif-local-history-v1-O003':'Cephane top mermileriyle; kağnı yük ve öküzlerle; tipi kar ve ilerleme güçlüğüyle; nöbetçi kışla ve askerle ilişkilendirilir.',
   'maarif-local-folktale-v1-O001':'Değirmen unla; kepçe süt ve kovayla; panayır kalabalık ve yarışmayla; kuşkulanmak adamların öfkeli tepkisiyle ilişkilendirilir.',
   'maarif-local-folktale-v1-O002':'Yolunu gözlemek, çocukların akşamüstü Hoca’nın dönüşünü beklemesiyle; hep bir ağızdan, birlikte soru sormalarıyla ilişkilendirilebilir.',
   'maarif-local-folktale-v1-O003':'İçerlemek ilk gelişte gösterilen ilgisizlik ve eve dönüşle; buyur etmek sofraya çağırmayla; baş köşe ikinci gelişte verilen değerle ilişkilendirilebilir.',
   'maarif-local-text-v1-O017':'Ozan sazıyla; ustalık keklik sesini çıkarıp kuşları toplamayla; armağan beyin sonucu kabul ettikten sonra verdikleriyle ilişkilendirilebilir. Davar için ipucu sınırlıdır.',
   'maarif-local-text-v1-B013':'Yazıt kalenin yapım tarihini veren bilgiyle; adacık deniz ve kıyıdan uzaklıkla; bilgi edinmek tarihî kayıtların kullanımıyla ilişkilidir.',
   'maarif-local-text-v1-B014':'Delta kıyıda oluşan ova olarak tanımlanır; birikmek taşınan kum ve toprakla; göç kuşların yolculuğu ve dinlenmesiyle ilişkilendirilir.'
  }[t.id];
  add('T.O.5.5/a',wordEvidence);
  add('T.O.5.5/b','İpucu bulunan seçili sözcüklerin anlamı yakın bağlamından tahmin edilebilir. Listedeki her sözcüğün anlamı kendiliğinden çıkarılabilir kabul edilmez. '+wordEvidence);
  if(t.id==='maarif-local-text-v1-B014'){
   add('T.O.5.18/a','Kıyıda oluşan ovanın delta olarak tanımlanması tanımlamadır; göç, kışlama ve yuva yapma davranışları kuşların alanı kullanma biçimlerini örneklendirir.');
   add('T.O.5.18/b','Delta tanımı alanın nasıl oluştuğunu anlamayı; kuşların kullanım örnekleri buranın yalnız göç sırasında uğranan bir yer olmadığını açıklamayı destekler.');
  }
  if(t.genre==='story'){
   add('T.O.5.13/a','Kişi/varlık kadrosu, metinde verilen mekân ve olay örgüsü belirlenebilir. '+r.structure);
   add('T.O.5.13/b','Hikâye unsurları arasındaki somut ilişki: '+r.relation);
  }
  if(t.id.includes('folktale'))add('T.O.5.9/b','Anlatı bütünü üzerinden söz ve davranışlar yorumlanabilir; tek bir zorunlu ders istenmez. '+r.relation);
  n.vocabulary.length>=5||(()=>{throw Error(t.id+' için yetersiz söz varlığı');})();
  t.preparationNotes=n;
 }else if(poemWords[t.id]){
  const note=' Kısa şiir seçkisi özgün dizeleriyle korundu; söz varlığı adayları dış sözlük veya öğretmen desteğiyle incelenebilir, hepsinin anlamı bağlamdan çıkarılabilir diye değerlendirilmez.';
  t.subtype='Şiir';t.preparationNotes={...t.preparationNotes,vocabulary:poemWords[t.id],teacherApproved:false,limits:t.preparationNotes.limits.split(note).join('')+note};
 }else if(aliases[t.subtype])t.subtype=aliases[t.subtype];
 if(!r&&!poemWords[t.id])continue;
 for(const previousText of new Set([old,t.text,old.replace(/\\n/g,'\n')])){
  const p={id:t.id,previousText,text:t.text,subtype:t.subtype,genre:t.genre,preparationNotes:t.preparationNotes};
  const i=patches.findIndex(p=>p.id===t.id&&p.previousText===previousText);if(i>=0)patches[i]=p;else patches.push(p);
 }
}
// All recorded original versions must point to the latest editorial notes as well.
for(const patch of patches){
 if(!revisions[patch.id]&&!poemWords[patch.id])continue;
 const target=data.find(t=>t.id===patch.id);
 Object.assign(patch,{text:target.text,subtype:target.subtype,genre:target.genre,preparationNotes:target.preparationNotes});
}
write('prepared-reading-text-data.json',data);write('folklore-editorial-patches.json',patches);
console.log(Object.keys(revisions).length+' düzyazı ve '+Object.keys(poemWords).length+' şiir kaydı incelendi.');
