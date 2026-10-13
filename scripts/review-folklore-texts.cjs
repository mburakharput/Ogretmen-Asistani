const fs=require('node:fs');
const path=require('node:path');
const root=path.join(__dirname,'../app/sinavlar');
const read=name=>JSON.parse(fs.readFileSync(path.join(root,name),'utf8'));
const write=(name,data)=>fs.writeFileSync(path.join(root,name),JSON.stringify(data,null,2)+'\n');
const files=['regional-legend-texts.json','turkish-myth-texts.json','prepared-reading-text-data.json'];
const reviews={
 'regional-legend-kizkalesi-v1':[['biricik','kale','adacık','solmak','yerleştirmek','saklanmak'],'Kral, kızı ve falcı; kıyı, adacık ve kale; yılanın üzüm sepetiyle kaleye ulaşması.','Kralın kızını korumak için kale yaptırması ile yılanın sepetin içinde gelmesi arasındaki ilişki.','Falcının haberi → kalenin yapılması → üzüm sepetinin gelişi → prensesin ölümü.','biricik sözcüğü kızla, adacık denizle, yüzü solmak kötü haberle birlikte kullanılır.','Kale, yılan ve üzüm sepeti olayın dönüm noktalarını temsil eder.'],
 'regional-legend-sahmeran-tarsus-v1':[['mağara','genişletmek','koşul','sır','vezir','çare'],'Cemşab, arkadaşları, Şahmeran, padişah ve vezir; mağara, bahçe ve saray.','Arkadaşların Cemşab’ı bırakması onu bahçeye götürür; sırrını açıklamaya zorlanması Şahmeran’ın yakalanmasına yol açar.','Mağarada bırakılma → bahçeye geçiş → koşullu ayrılış → sırrın açığa çıkması → Şahmeran’ın ölümü ve padişahın iyileşmesi.','koşul ayrılma izniyle, sır saklama davranışıyla, çare hastanın iyileşmesiyle ilişkilendirilir.','Mağara, sır ve Şahmeran sözcükleri olayın temel bağlantılarını gösterir.'],
 'regional-legend-lokman-misis-v1':[['diyar','yerleşmek','çınar','not','koparmak','dolaşmak'],'Lokman Hekim, insanlar ve konuşan bitki; Çukurova, Misis, çınarın altı ve köprü.','İnsanların isteği arayışı başlatır; köprüde bitki ile defterin kaybı bulunan çarenin kullanılamamasına yol açar.','Misis’e yerleşme → çare arama → bitkinin sesini duyma → not alma → köprüde kayıp.','diyar gezmekle, çınar altında dinlenmekle, not deftere yazmakla birlikte verilir.','Bitki, defter ve köprü sözcükleri arayış, buluş ve kayıp aşamalarını karşılar.'],
 'maarif-local-turkish-v1-O011':[['vadi','otlak','sürü','geçit','körük','harlamak'],'Kıyan, Negüz, aileleri ve demirci; dağlarla çevrili Ergenekon; yıllar süren çoğalma.','Nüfus ve sürülerin büyümesi çıkış arayışını doğurur; demircinin önerisiyle dağda yol açılır.','Vadiye sığınma → çoğalma → geçit arama → demiri eritme → vadiden çıkış.','otlak sürülerle, geçit çıkış arayışıyla, körük ateşi harlamakla ilişkilidir.','Vadi, demirci ve geçit sözcükleri metnin başlıca aşamalarına bağlanabilir.'],
 'turkish-myth-oguz-kurt-v1':[['etek','yele','ordu','sal','kıyı','buluş'],'Oğuz Kağan, kurt, askerler ve Uluğ Ordu Bey; Buz Dağı ve İtil Irmağı.','Kurt yol gösterir; Uluğ Ordu Bey’in salı askerlerin ırmağı geçmesini sağlar.','Konaklama → kurdun görünmesi → kurdu izleme → ırmakta sal yapma → karşıya geçme.','etek dağla, yele kurtla, sal ağaçlar ve ırmağı geçme işiyle kullanılır.','Kurt, yolculuk ve sal sözcüklerinin olayla bağlantıları açıklanabilir.'],
 'turkish-myth-uygur-tree-v1':[['gövde','şişkinlik','hükümdar','yurt','yetişkin','belirmek'],'Halk, beş çocuk ve Buğu Han; Hulin Dağı çevresi ile iki ırmak arasındaki ağaç.','Ağaçtan çıkan çocukları halk büyütür; en küçük çocuğun hükümdarlığı başlangıçtaki olağanüstü olayla ilişkilendirilir.','Işığın gelişi → gövdenin değişmesi → beş çocuğun çıkması → büyümeleri → Buğu Han’ın hükümdarlığı.','gövde ağaçla, şişkinlik gövdedeki değişimle, hükümdar ülkenin başına geçmekle açıklanabilir.','Işık, ağaç ve Buğu Han sözcüklerinin anlatıdaki rolleri gösterilebilir.'],
 'maarif-local-turkish-v1-O016':[['kovuk','samanlık','uğultu','irkilmek','oyuk','fışkırmak'],'Sarıkız, annesi ve görünmeyen ses; kaya kovukları, samanlık ve mağara; gece ile gündüz.','Gece duyulan ses korkuyu ve gündüz arayışını doğurur; kızın çağrısını sıcak suların çıkışı izler.','İneğe bakma → sesi duyma → annesine anlatma → gündüz arama → sese cevap verme → sıcak suyun çıkışı.','kovuk ve oyuk kayalarla; samanlık ineğin yemiyle; irkilmek beklenmedik sesle; fışkırmak suyun aniden çıkışıyla kullanılır.','Uğultu, samanlık ve sıcak su sözcükleri olayın başlangıcı, yeri ve sonucuyla ilişkilendirilebilir.']
};
const sarikiz='Kütahya’da, kayaların arasındaki bir mağarada yaşlı bir kadınla sarı saçlı kızı yaşarmış. Sarıkız’ın çok sevdiği sarı bir ineği varmış. Sabah akşam onun yemini, suyunu kendi eliyle verirmiş. Bir gece ineğine saman götürmek için samanlığa girmiş. Tam o sırada kayaların derinliklerinden bir uğultu gelmiş.\n\nSarıkız durup kulak vermiş. Sesin kendisine seslendiğini anlayınca irkilmiş, annesinin yanına koşmuş. Annesi onu sakinleştirmiş; ardından kız duyduklarını anlatmış. İkisi de sesin nereden geldiğini bir türlü çözememiş. Sabah olunca kaya kovuklarını, köşeyi bucağı aramışlar. Hiçbir şey bulamamışlar.\n\nErtesi gece Sarıkız samanlığa gidince aynı sesi yine duymuş. Annesi yanına geldiğinde ses kesilmiş. Üçüncü gece, sesin sahibini görmek için ona cevap vermeye karar vermişler. Sarıkız karanlıkta bekleyip kulak vermiş. Uğultu yeniden yükselince, korka korka sesin sahibini gelmeye çağırmış.\n\nBirden kayaların oyuklarından sıcak sular fışkırmış. Sular mağaraya dolup Sarıkız’ı içine almış. O mağara da Ilıca’daki Boyalık Hamamı olmuş.';
const patches=read('folklore-editorial-patches.json');
for(const file of files){
 const data=read(file);
 for(const t of data){
  if(['Destansı hikâye','Destansı hikaye','Destan uyarlaması'].includes(t.subtype))t.subtype='Destan';
  const r=reviews[t.id];if(!r)continue;
  const previous=t.text;
  if(t.id==='maarif-local-turkish-v1-O016')t.text=sarikiz;
  const [vocabulary,elements,relations,sequence,words,keywords]=r;
  t.preparationNotes={...t.preparationNotes,vocabulary,wordCount:t.text.trim().split(/\s+/u).length,teacherApproved:false,
   candidates:[
    {component:'T.O.5.5/a',evidence:words},
    {component:'T.O.5.5/b',evidence:'Bu bağlam ipuçlarından hareketle seçilen sözcüğün anlamı tahmin edilebilir; yalnız sözlük tanımını ezberden istemek bu bileşeni ölçmez.'},
    {component:'T.O.5.6/b',evidence:'Metinde açıkça verilen kişi, yer ve eylemler doğrudan bilgi sorularına uygundur: '+elements},
    {component:'T.O.5.13/a',evidence:elements},
    {component:'T.O.5.13/b',evidence:relations},
    {component:'T.O.5.15/a',evidence:keywords},
    {component:'T.O.5.15/b',evidence:'Seçilen anahtar sözcüklerin metindeki olaylara hangi bağlantıyla karşılık geldiği açıklatılabilir: '+keywords},
    {component:'T.O.5.16/a',evidence:'Başlangıç, olayın ilerleyişi ve sonuç bölümleri belirlenebilir: '+sequence},
    {component:'T.O.5.16/b',evidence:'Bu bölümlerin birbirini nasıl hazırladığı açıklanabilir: '+relations},
    {component:'T.O.5.21/a',evidence:'Özet öncesinde ana olaylar ve sıraları incelenebilir: '+sequence},
    {component:'T.O.5.21/c',evidence:'Öğrenci bu olay zincirini kendi cümleleriyle, sırasını koruyarak özetleyebilir: '+sequence}
   ],readiness:'Metne dayalı soru hazırlama adayları incelendi; öğretmen onayı bekleniyor. Aynı yanıt farklı çıktılar için ayrı başarı kanıtı sayılmamalıdır.'};
  if(t.id==='maarif-local-turkish-v1-O016')t.preparationNotes.treatment='Kaynak efsanenin ilk anlatısı doğal efsane diliyle yeniden anlatıldı. Sarıkız’ın sıcak suların içinde kalması ve Boyalık Hamamı sonucu korundu; ikinci hamam anlatısı eklenmedi. Birebir alıntı değildir.';
  const entry={id:t.id,previousText:previous,text:t.text,subtype:t.subtype,preparationNotes:t.preparationNotes};
  const index=patches.findIndex(p=>p.id===t.id&&p.previousText===previous);if(index>=0)patches[index]=entry;else patches.push(entry);
  // Already revised saved copies receive the same notes without overwriting edited narratives.
  if(previous!==t.text){const current={...entry,previousText:t.text};const i=patches.findIndex(p=>p.id===t.id&&p.previousText===t.text);if(i>=0)patches[i]=current;else patches.push(current);}
 }
 write(file,data);
}
// Migrate only recorded original versions; teacher edits are never matched.
const knownVersions=[...read('regional-legend-previous-texts.json'),...read('turkish-myth-previous-texts.json'),...read('narrative-text-corrections.json').flatMap(p=>[{id:p.id,text:p.previousText},{id:p.id,text:p.text}]),...read('reading-review-patches.json').flatMap(p=>[{id:p.id,text:p.previousText},{id:p.id,text:p.text}])];
for(const old of knownVersions){
 if(!reviews[old.id])continue;
 const target=files.flatMap(read).find(t=>t.id===old.id);
 const entry={id:old.id,previousText:old.text,text:target.text,subtype:target.subtype,preparationNotes:target.preparationNotes};
 const i=patches.findIndex(p=>p.id===old.id&&p.previousText===old.text);
 if(i>=0)patches[i]=entry;else patches.push(entry);
}
write('folklore-editorial-patches.json',patches);
