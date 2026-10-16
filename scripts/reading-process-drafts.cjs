// Editorial reading goals for the 57 reviewed source versions. No second text
// or invented document is attached merely to make a blueprint look applicable.
const purposeEvidence=require('./reading-purpose-evidence.cjs');
const wordNeeds=require('./reading-word-needs.cjs');
const goals={
 B001:['klorofilin ne işe yaradığını','yapraklardaki diğer renklerin nasıl ortaya çıktığını'],
 B002:['keçinin göz bebeğinin nasıl olduğunu','keçinin göz yapısının ne işe yaradığını'],
 B003:['arıların nasıl haberleştiğini','arıların uzaklığı danslarıyla nasıl bildirdiğini'],
 O001:['farenin aslandan nasıl kurtulduğunu','farenin aslana nasıl yardım ettiğini'],
 O002:['karganın suya neden ulaşamadığını','karganın suya nasıl ulaştığını'],
 O003:['Rüzgâr ile Güneş’in neden yarıştığını','Rüzgâr’ın yolcunun pelerinini nasıl çıkarmaya çalıştığını'],
 O004:['Turna’nın Tilki’nin sofrasında neler yaşadığını','Tilki’nin Turna’nın sofrasında neler yaşadığını'],
 O005:['babanın oğullarından ne istediğini','dalların tek tek nasıl kırıldığını'],
 O006:['kızın tencereyi nasıl edindiğini','annenin tencereyi neden durduramadığını'],
 B004:['elmanın kesilince neden renk değiştirdiğini','enzimin elmadaki renk değişiminde nasıl bir rol oynadığını'],
 B005:['kuşların gagalarını nasıl kullandığını','gaga biçimlerinin beslenmeye nasıl yardımcı olduğunu'],
 O007:['Tavşan ile Kaplumbağa’nın yarışa nasıl başladığını','Tavşan uyurken Kaplumbağa’nın ne yaptığını'],
 O008:['Meşe’nin sazlara ne sorduğunu','sazların rüzgârda ne yaptığını'],
 O009:['Hoca’nın kazanla birlikte ne verdiğini','komşunun kazanını geri istediğinde ne olduğunu'],
 O010:['Tom’un çit boyamaya nasıl başladığını','Tom’un Ben’e çit boyama işini nasıl anlattığını'],
 B006:['anlatıcının Henslow ile neler yaptığını','anlatıcının çiçek tozlarında ne gördüğünü'],
 B007:['Porto Praya’nın denizden nasıl göründüğünü','adada nasıl bir doğa olduğunu'],
 B008:['Cahit Arf’ın nasıl bir bilim insanı olduğunu','Cahit Arf’ın eğitimini ve ilk görevlerini'],
 B009:['kitap değişim etkinliğine nasıl katılabileceğinizi','getirilecek kitap için nasıl bir tanıtım kartı hazırlayacağınızı'],
 B010:['gözlem defterini nasıl hazırlayacağınızı','günlük gözlemleri nasıl kaydedeceğinizi'],
 B011:['öğrencilerin kütüphaneden ne istediğini','e-postanın kime yazıldığını'],
 B012:['mektubun kime yazıldığını','Ece’nin önerdiği kitabın konusunu'],
 S001:['şiirde kar yağışının nasıl anlatıldığını','Elif’in nasıl betimlendiğini'],
 S002:['çocuğun eriğini hangi hayvanın aldığını','çocuğun akdoğanla nereye gittiğini'],
 O011:['ailelerin Ergenekon’a nasıl sığındığını','Ergenekon’daki insanların neden çıkış aradığını'],
 O012:['kurultay alanının nasıl hazırlandığını','Bozoklar ile Üçokların nereye oturduğunu'],
 O013:['Dirse Han’ın oğlunun yiğitliğini nasıl gösterdiğini','Dede Korkut’un çocuğa nasıl ad verdiğini'],
 O014:['Yusuf’un nasıl bir tay satın aldığını','Bolu Beyi’nin Yusuf’u neden cezalandırdığını'],
 O015:['babanın çocuklarına ne sorduğunu','ormana bırakılan kardeşlerin neler yaşadığını'],
 O016:['Sarıkız’ın ilk sesi nerede duyduğunu','Sarıkız ile annesinin sesin kaynağını nasıl aradığını'],
 N001:['Güvercin’in Karınca’ya nasıl yardım ettiğini','Karınca’nın avcıya ne yaptığını'],
 N002:['ayakkabıların geceleri nasıl hazırlandığını','ayakkabıcı ile karısının yardımcıları nasıl gördüğünü'],
 N003:['sahtekârların kumaş hakkında ne söylediğini','görevliler ile kralın kumaşa bakınca nasıl davrandığını'],
 N004:['çocukların raylardaki engeli nasıl fark ettiğini','çocukların treni nasıl durdurduğunu'],
 N005:['annenin çocuğunu nasıl uyandırdığını','çocuğun ilk sabah namazında neler yaşadığını'],
 N006:['Hoca’nın göle ne yaptığını','Hoca’nın kendisine soru soran kişiye ne cevap verdiğini'],
 N007:['şiirde aşkın nasıl anlatıldığını','şiirde hangi benzetmelerin kullanıldığını'],
 N008:['çocukların haritayı nasıl bulduğunu','çocukların haritayı izlerken neler yaşadığını'],
 N009:['Alper Tüydeş’in fotoğrafa ilgisinin nasıl başladığını','Adem Amca’nın leylekle nasıl buluştuğunu'],
 O017:['oba beyinin ozandan ne istediğini','ozanın keklikleri nasıl topladığını'],
 B013:['Kızkalesi’nin nerede bulunduğunu','Kızkalesi’nin tarihini'],
 B014:['Göksu Deltası’nın nasıl oluştuğunu','kuşların deltayı nasıl kullandığını'],
 S003:['şiirde kaşların ve gözlerin nasıl betimlendiğini','şiirde anne ve baba hakkında neler söylendiğini'],
 S004:['şiirde bahçeye girişin nasıl anlatıldığını','çiçeklerin nasıl selam verdiğini'],
 S005:['şiirde kişinin aşktan nasıl etkilendiğini','şiirde seslenilen kişiye nasıl bir ihtiyaç duyulduğunu'],
 H001:['heyetin Ankara’ya nasıl yolculuk ettiğini','heyetin Ankara’da nasıl karşılandığını'],
 H002:['Nezahet’in çocukluğunu ve cephe hayatını','Nezahet’e madalya verilme sürecini'],
 H003:['cephane taşımak için nasıl yola çıkıldığını','kar ve tipide yolculuğun nasıl geçtiğini'],
 F001:['Keloğlan’ın sütçü Ese ile nasıl karşılaştığını','Keloğlan’ın değirmene neden sığındığını'],
 F002:['çocukların Hoca’dan ne istediğini','çocukların Hoca’nın dönüşünde neler yaşadığını'],
 F003:['Hoca’nın günlük giysileriyle şölene gittiğinde neler yaşadığını','Hoca’nın kürküyle şölene döndüğünde neler yaşadığını'],
 'prepared-fable-scorpion-frog-v1':['akrebin kurbağadan ne istediğini','akrebin kurbağayı ne zaman soktuğunu'],
 'regional-legend-kizkalesi-v1':['kralın falcıdan ne duyduğunu','kralın kızını korumak için ne yaptığını'],
 'regional-legend-sahmeran-tarsus-v1':['Cemşab’ın mağarada nasıl bırakıldığını','Cemşab’ın Şahmeran’ın bahçesine nasıl ulaştığını'],
 'regional-legend-lokman-misis-v1':['Lokman Hekim’in Misis’te neler yaptığını','Lokman Hekim’in aradığı bitkiyi nasıl bulduğunu'],
 'turkish-myth-oguz-kurt-v1':['ordunun Buz Dağı’nda nerede konakladığını','kurdun Oğuz Kağan’a nasıl yol gösterdiğini'],
 'turkish-myth-uygur-tree-v1':['ağaca inen ışığı gören insanların ne yaptığını','ağaçtan çıkan çocukların nasıl büyütüldüğünü']
};
// Only periods actually stated by the source are used. Undated texts do not
// get fabricated school notices or a made-up year just to fill two slots.
const periods={
 B007:[['1832 yılındaki Porto Praya yolculuğunu','1832']],
 B008:[['Cahit Arf’ın yaşadığı dönemi','1910–1997']],
 B009:[['18 Kasım’daki kitap değişim etkinliğini','18 Kasım']],
 B013:[['Kızkalesi’nin yapıldığı dönemi','1199'],['kalenin Kıbrıs Krallığı’nın eline geçtiği dönemi','1361']],
 H001:[['1919 yılındaki Ankara yolculuğunu','1919'],['heyetin 27 Aralık’taki Ankara’ya gelişini','27 Aralık']],
 H002:[['1921 yılındaki madalya kararını','1921'],['2013 yılındaki madalya törenini','2013']],
 H003:[['1921 kışında cephane taşınmasını','1921']]
};
module.exports=function build({t,key,blueprints,sentences,hash,assert}){
 const aims=goals[key];assert.ok(aims,t.title);
 let units=t.text.split('\n\n').filter(Boolean);if(units.length<2)units=t.genre==='poem'?t.text.split('\n').filter(Boolean):sentences(t.text);
 const cases=[],records=blueprints.records.filter(b=>['T.O.5.1','T.O.5.3'].includes(b.outcomeCode)).map(b=>({taskId:b.id,component:b.componentId,status:'needs-material',reason:'Bu kurgu için gereken görev koşulu veya kaynak bilgisi bu metinde yok; soru zorlanmadı.',drafts:[]}));
 const packet=(name,context='',visibleText=t.text)=>{const id=hash(t.id+'|'+name).slice(0,20);cases.push({id,context,materials:[],visibleText,teacherScenario:!!context});return id;};
 const add=(task,caseId,question,answer,criteria,evidence,accepted,wrong,note='')=>{
  const row=records.find(r=>r.taskId==='reviewed-reading:'+task);assert.ok(row);
  const quotes=Array.isArray(evidence)?evidence:[evidence];assert.ok(quotes.every(q=>t.text.includes(q)),t.title+' kaynak');
  question=question[0].toLocaleUpperCase('tr')+question.slice(1);assert.ok(question.length<=240,question);
  row.drafts.push({id:hash(t.id+'|'+row.taskId+'|'+caseId+'|'+question).slice(0,24),caseId,question,answer,evidence:quotes,criteria:criteria.map((criterion,i)=>({criterion,points:Math.floor(10/criteria.length)+(i<10%criteria.length?1:0)})),acceptedAlternatives:accepted,wrongExamples:wrong,note,maxPoints:10});
  row.status='ready-draft';row.reason='Tek metinden kısa ve açık soru hazırlandı; öğretmen kontrolü bekler.';
 };
 for(let i=0;i<2;i++){
  const goal=aims[i],selected=purposeEvidence[key]?.[i];assert.ok(selected,t.title+' amaç dayanağı');
  const quote=Array.isArray(selected)?selected:[selected];
  assert.ok(quote.every(q=>t.text.includes(q)),t.title+' amaç dayanağı kaynakta olmalı');
  const positions=[...new Set(quote.map(q=>units.findIndex(unit=>unit.includes(q))+1))].sort((a,b)=>a-b);assert.ok(positions.every(n=>n>0),t.title+' gerçek bölüm');
  const numbers=positions.map(n=>n+'.').join(' ve '),partToRead=numbers+(positions.length>1?' bölümleri':' bölümü'),partLocation=numbers+(positions.length>1?' bölümlerde':' bölümde');
  const example=quote.map(q=>`“${q}”`).join(' '),content=packet('purpose-'+i);
  add('T.O.5.1:a:1',content,`${goal} öğrenmek isteyen biri için bu metin uygun mudur? Neden?`,`Uygundur. Metinde bu konuda bilgi var: ${example}`,['Metnin verilen amaca uygun olduğunu belirtme.','Görüşünü metindeki ilgili bilgiyle açıklama.'],quote,['Metindeki ilgili bilgiyi kendi sözleriyle açıklayan kısa cevap.'],['Metindeki bilgiyle ilişki kurmadan yalnız evet demek.']);
  add('T.O.5.1:b:1',content,`${goal} öğrenmek için bu metni seçer misiniz? Neden?`,`Seçerim. Aradığım bilgi metinde var: ${example}`,['Metni seçme kararını belirtme.','Seçimini metindeki ilgili bilgiyle açıklama.'],quote,['Metnin amaca uygun içeriğini belirterek seçmek.'],['Seçimini yalnız metnin güzel olmasına bağlamak.']);
  const limited=packet('time-'+i,`${goal[0].toLocaleUpperCase('tr')+goal.slice(1)} öğrenmek için üç dakikanız var.`);
  add('T.O.5.1:a:4',limited,'Bu metin, verilen sürede amacınıza ulaşmak için uygun mudur? Neden?',`Gereken bilgileri bu sürede okuyabiliyorsam uygundur. Aradığım bilgi ${partLocation} yer alır.`,['Metnin uzunluğunu veya ilgili bölümün bulunabilirliğini verilen süreyle ilişkilendirme.','Bu ilişkiye dayanan tutarlı bir uygunluk görüşü belirtme.'],quote,['İlgili bölümü sürede bulabileceğini açıklayan evet cevabı.','Kendi okuma hızını ve metnin uzunluğunu gerekçe gösteren hayır cevabı.'],['Herkesin mutlaka aynı sürede okuyacağını ileri sürmek.'],'Okuma hızı ölçülmez; gerekçeli evet ve hayır cevapları kabul edilir.');
  add('T.O.5.1:b:4',limited,'Bu sürede okumak için bu metni seçer misiniz? Neden?',`${partToRead} zamanında okuyabileceğim için seçebilirim.`,['Verilen sürede okumak için seçim kararını belirtme.','Kararını metnin uzunluğu veya ilgili bölümün bulunabilirliğiyle açıklama.'],quote,['Metni sürede okuyamayacağını gerekçelendirerek seçmemek.'],['Yalnız bir yöntem adı söyleyip metni seçip seçmediğini belirtmemek.']);
  if(i===0){
  const access=packet('home-'+i,`${goal[0].toLocaleUpperCase('tr')+goal.slice(1)} öğrenmek için bu metni evde okumak istiyorsunuz. Evde internetiniz yok.`);
  add('T.O.5.1:a:5',access,'Metni evde okuyabilmek için neye ihtiyaç duyarsınız? Bu ihtiyacın nedeni nedir?','Metnin basılı bir kopyasına veya internetsiz açabileceğim bir dosyasına ihtiyaç duyarım. Evde internet olmadığı için yalnız çevrim içi kopyaya güvenemem.',['Evde internetsiz erişilebilen bir kopya gerektiğini belirtme.','İhtiyacı evdeki internet koşuluyla açıklama.'],quote,['Basılı kopya gerekir; evde internet yok.','İnternetsiz açılan dosya gerekir; çevrim içi kopyayı açamam.'],['Yalnız internette açılabilen bir kopyanın yeterli olduğunu söylemek.']);
  add('T.O.5.1:b:5',access,'Evde okumak için metnin hangi kopyasını seçersiniz? Neden?','Basılı kopyasını seçerim; internet olmadan okuyabilirim.',['İnternetsiz kullanılabilen bir kopyayı seçme.','Seçimini evdeki internet koşuluyla açıklama.'],quote,['İnternetsiz açabileceğim dosyayı seçerim.'],['İnternet gerektiren kopyayı başka çözüm sunmadan seçmek.']);
  }
  add('T.O.5.3:a:1',content,`${goal} öğrenmek için metnin hangi ${positions.length>1?'bölümlerini':'bölümünü'} okumanız gerekir? Neden?`,`${partToRead} okumam gerekir. Aradığım bilgi burada yer alır: ${example}`,['Gerekli bilgiye yer veren bölümü belirtme.','Bu bölümdeki ilgili bilgiyi okuma amacıyla ilişkilendirme.'],quote,['Bölüm numarası yerine içeriğini belirterek cevap vermek.','İlgili bölüme ağırlık vererek metnin tümünü okumayı gerekçelendirmek.'],['Yalnız bir bölüm numarası yazıp amaca uygun bilgisini belirtmemek.','Yalnız bir okuma yönteminin adını söylemek.']);
  add('T.O.5.3:b:1',content,`${goal} kısa sürede öğrenmek için metni nasıl okursunuz? Neden?`,'Önce metne göz gezdirir, gereken bölümü bulunca dikkatle okurum. Böylece aradığım bilgiye ağırlık verip zamanımı bu bölüm için kullanabilirim.',['Amaca uygun bir okuma yolu seçme.','Bu yolun aranan bilgiye ulaşmayı nasıl kolaylaştırdığını açıklama.'],quote,['Kısa metnin tamamını okuyup ilgili bölüme ağırlık vermek ve nedenini açıklamak.','İlgili sözcükleri tarayarak gereken bölümü bulmak ve bu yolun yararını açıklamak.'],['Yalnız cevabın yer aldığı bölüm numarasını yazmak.']);
  add('T.O.5.3:a:4',limited,`Önce hangi ${positions.length>1?'bölümleri':'bölümü'} okumalısınız? Neden?`,`Önce ${partToRead} okurum; amacım için gereken bilgi buradadır.`,['Okuma amacına uygun bölüme öncelik verme.','Önceliğini sınırlı sürede gereken bilgiye ulaşmayla açıklama.'],quote,['Metin kısa olduğu için tümünü sürede okuyabileceğini gerekçelendirmek.'],['Yalnız sevdiği bölümü, verilen amacı dikkate almadan seçmek.']);
  // Changing only the topic would repeat the same access / note-taking
  // decision. One candidate is enough for these conditions in each source.
  if(i===0){
  const tomorrow=packet('tomorrow-'+i,`Yarın ${goal} anlatacaksınız. Metin yanınızda olmayacak.`);
  add('T.O.5.3:b:3',tomorrow,'Bugün metni nasıl okursunuz? Neden?','Kısa notlar alarak okurum. Yarın anlatırken notlarımdan yararlanabilirim.',['Bilgiyi sonradan kullanmaya uygun okuma yolu seçme.','Seçimini metnin yarın yanında olmamasıyla açıklama.'],quote,['Kendi sözleriyle özet çıkararak okumak.','Yanına alabileceği bilgi kartları hazırlamak.'],['Yanında olmayacak metnin yalnız altını çizmeyi yeterli görmek.']);
  const revisit=packet('revisit-'+i,`${goal[0].toLocaleUpperCase('tr')+goal.slice(1)} anlatan bölüme daha sonra yeniden bakacaksınız.`);
  add('T.O.5.3:b:4',revisit,'Okurken nasıl bir yol izlersiniz? Neden?','İlgili bölümü işaretlerim veya yanına kısa bir not yazarım. Böylece daha sonra kolayca bulabilirim.',['Metne yeniden dönmeyi kolaylaştıran bir okuma yolu seçme.','Yolun ilgili bölümü tekrar bulmaya katkısını açıklama.'],quote,['Sayfanın veya bölümün yerini kısa bir notla kaydetmek.','Metin çok kısaysa bölümü yeniden okuyarak bulabileceğini açıklamak.'],['Bilgiye yeniden ulaşmayla ilişkisi olmayan bir yöntem söylemek.']);
  }
 }
 const selected=wordNeeds[key];assert.ok(selected,t.title+' dil ihtiyacı incelemesi');
 for(const [i,[word,impact]] of selected.entries()){
  assert.ok(t.text.includes(word),t.title+' dil birimi');
  const languageUnit=`“${word}” ${word.includes(' ')?'ifadesini':'sözcüğünü'}`;
  const wordContext=sentences(t.text).find(s=>s.includes(word))||units.find(s=>s.includes(word));assert.ok(wordContext);
  const p=packet('word-'+i);
  add('T.O.5.1:a:2',p,`Metindeki ${languageUnit} bilmiyorsanız metni anlamak için yardıma ihtiyaç duyar mısınız? Neden?`,`Metinden anlamını çıkaramazsam ${impact} anlamakta zorlanabilirim. Bu durumda sözlükten ya da öğretmenden yardım alabilirim.`,['Metnin diliyle kendi anlama ihtiyacı arasında ilişki kurma.','Destek ihtiyacına ilişkin görüşünü sözcüğün geçtiği bağlamla açıklama.'],wordContext,['Bağlamdaki gerçek ipucunu göstererek ek yardıma gerek olmadığını açıklamak.'],['Her metin için mutlaka sözlük gerektiğini söylemek.']);
  add('T.O.5.1:b:2',p,`Metindeki ${languageUnit} anlamak için hangi kaynağı seçersiniz ve bu kaynak size nasıl yardımcı olur?`,`Türkçe sözlüğü seçerim; ${impact} daha iyi anlayabilmek için bu dil biriminin anlamını öğrenirim.`,['Verilen anlama ihtiyacına uygun yardımcı kaynağı seçme.','Kaynağın metindeki ilgili bilgiyi anlamaya nasıl yardım edeceğini açıklama.'],wordContext,['Öğretmene sorarım; açıklamasını sözcüğün kullanıldığı cümleyle ilişkilendiririm.'],['Yalnız sözlük yazmak işlevini açıklama puanını karşılamaz.','Sözcüğü anlamaya yardımcı olmayacak bir kaynak seçmek.'],'Sözcüğün gerçek anlamını doğru yazmak bu kaynak seçimi sorusunun puan koşulu değildir.');
  add('T.O.5.3:a:3',p,`Metindeki ${languageUnit} bilmemek hangi bilgiyi anlamanızı güçleştirebilir? ${/\s/u.test(word)?'İfadenin':'Sözcüğün'} geçtiği cümleyle ilişkilendirerek açıklayınız.`,`Bu dil birimini bilmezsem ${impact} anlamakta zorlanabilirim. Cümledeki diğer bilgilerden anlamını çıkarabiliyorsam okumayı sürdürebilirim.`,['Anlamı bilinmeyen dil biriminin metindeki hangi bilgiyi anlamayı etkileyebileceğini belirtme.','Bu etkiyi dil biriminin kullanıldığı cümleyle ilişkilendirerek açıklama.'],wordContext,['Metindeki gerçek ipuçlarından anlamı çıkarabildiğini açıklayarak güçlük yaşamayacağını belirtmek.'],['Yalnız anlamamı zorlaştırır yazıp metindeki bilgiyi belirtmemek.','Tek bir sözcüğü bilmeyenin metindeki hiçbir şeyi anlayamayacağını söylemek.'],'Gerçek sözcük anlamını yazmak veya dış bilgi üretmek gerekmez; amaç ön bilginin okumaya etkisini değerlendirmektir.');
 }
 for(const [i,[goal,anchor]] of (periods[key]||[]).entries()){
  assert.ok(t.text.includes(anchor),t.title+' dönem '+anchor);
  const p=packet('period-'+i);
  const periodEvidence=sentences(t.text).find(s=>s.includes(anchor))||units.find(s=>s.includes(anchor));
  add('T.O.5.1:a:3',p,`${goal} öğrenmek için bu metin uygun mudur? Neden?`,`Uygundur. ${periodEvidence}`,['Metnin gereken döneme uygunluğunu belirtme.','Görüşünü metindeki ilgili olay veya zaman bilgisiyle açıklama.'],periodEvidence,['Metindeki tarih veya zaman bilgisini kullanarak görüşünü açıklamak.'],['Daha yeni yazılmış her metnin bu amaç için daha uygun olduğunu söylemek.']);
  add('T.O.5.1:b:3',p,`${goal} öğrenmek için bu metni seçer misiniz? Neden?`,`Seçerim. Aradığım dönemle ilgili şu bilgi vardır: “${periodEvidence}”`,['Gereken döneme ilişkin bilgi sunan metni seçme.','Seçimini metindeki ilgili olay veya zaman bilgisiyle açıklama.'],periodEvidence,['Metindeki ilgili dönem bilgisini belirterek seçim yapmak.'],['Yalnız evet veya seçerim demek gerekçe puanını karşılamaz.','İlgisiz bir dönemi gerekçe göstermek.']);
 }
 for(const r of records.filter(r=>!r.drafts.length&&r.taskId.startsWith('reviewed-reading:T.O.5.1:')&&r.taskId.endsWith(':3')))r.reason='Bu metinde, belirli bir döneme uygun kaynak seçimini soracak yeterli dönem bilgisi yok. Uydurma duyuru eklenmedi.';
 const missing=records.find(r=>r.taskId==='reviewed-reading:T.O.5.3:a:5');missing.reason='Bu metinde okunması gereken gerçek bir ek açıklama veya bağlantı yok. Erişim engelini sormak için yapay çalışma sayfası eklenmedi.';
 if(['B008','H002'].includes(key))for(let i=0;i<2;i++){
  const goal=key==='B008'?(i===0?'Cahit Arf’ın eğitimini':'Cahit Arf’ın bilim kurumlarındaki görevlerini'):aims[i];
  const p=packet('chronology-'+i),quote=key==='B008'?(i===0?purposeEvidence.B008[1]:['TÜBİTAK’ın ilk Bilim Kurulu Başkanı oldu; daha sonra Orta Doğu Teknik Üniversitesinde çalıştı.']):purposeEvidence[key][i];
  add('T.O.5.3:a:2',p,`${goal} sırasıyla anlatmak için okurken nelere dikkat edersiniz? Neden?`,'Olaylar arasındaki önce–sonra ilişkilerine dikkat ederim. Böylece gerçekleşme sırasını izleyebilirim.',['Olaylarla zaman bilgileri arasındaki ilişkiye dikkat edilmesi gerektiğini belirtme.','Bu ilişkiyi olayların sırasını izleme amacıyla açıklama.'],quote,['Tarih verilmişse tarihleri, verilmemişse önce–sonra bağlantılarını izlemek.'],['Metinde verilmeyen tarihleri uydurmak.']);
  add('T.O.5.3:b:2',p,`${goal} sırasıyla anlatabilmek için metni nasıl okursunuz? Neden?`,'Olayları metindeki sırayla not alarak okurum. Böylece önce ve sonra olanları takip edebilirim.',['Zaman sırasını izlemeye uygun bir okuma yolu seçme.','Yolun olayları sıralı izlemeye katkısını açıklama.'],quote,['Metinde bulunan zaman bilgileriyle bir çizelge kullanarak okumak.','Önce–sonra bağlantılarını işaretleyerek okumak.'],['Yalnız bir olayın adını yazmak.']);
 }
 else for(const r of records.filter(r=>!r.drafts.length&&r.taskId.startsWith('reviewed-reading:T.O.5.3:')&&r.taskId.endsWith(':2'))){r.status='unsupported';r.reason='Bu metin, yaşam öyküsünü zaman sırasıyla izleme kurgusuna uygun yaşam olayları sunmuyor.';}
 const story=records.find(r=>r.taskId==='reviewed-reading:T.O.5.3:b:5');
 if(t.genre==='story'||key==='S002'){
  const parts=t.text.split('\n\n');let prefixes=[parts[0]];
  if(parts.length>2)prefixes.push(parts.slice(0,2).join('\n\n'));
  else{const segments=[...new Intl.Segmenter('tr',{granularity:'sentence'}).segment(parts[0])];if(segments.length>=3)prefixes.push(parts[0].slice(0,segments[Math.max(1,Math.floor(segments.length/2))].index).trim());}
  for(const [i,prefix] of [...new Set(prefixes)].filter(p=>p.length<t.text.length).entries()){
   const p=packet('story-'+i,'Hikâyenin yalnız başlangıç bölümü verilmiştir.',prefix);
   add('T.O.5.3:b:5',p,'Hikâyedeki olayları takip etmek için nasıl okursunuz? Neden?','Olayları kısa notlar alarak izlerim. Böylece hikâyenin nasıl geliştiğini takip edebilirim.',['Hikâyenin gelişimini izlemeye uygun bir okuma yolu seçme.','Bu yolun olayları takip etmeye katkısını açıklama.'],sentences(prefix)[0],['Devamını düşünerek ve sonraki bölümle karşılaştırarak okumak.','Kendine olaylarla ilgili sorular sorarak okumak.'],['Devamını doğru tahmin etmeyi zorunlu görmek.'],'Sınavda yalnız bu bölüm gösterilir; tam metni veren başka bir soruyla birlikte kullanılmamalı.');
  }
 }else{story.status='unsupported';story.reason='Bu metin hikâyenin gelişimini izleme kurgusuna uygun olay anlatısı sunmuyor.';}
 return {textId:t.id,title:t.title,grade:t.grade,sourceText:t.text,sourceImage:t.image||null,sourceHash:hash(t.text),teacherApproved:false,cases,records};
};

Object.assign(goals,require('./science-question-plans.cjs').goals);
