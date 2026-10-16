// Editorial decisions, not automatic rewriting rules. Source bodies are bound
// exactly so personal edits and titles never get overwritten by these patches.
const fs=require('node:fs'),assert=require('node:assert/strict'),ts=require('typescript');
require.extensions['.ts']=(m,f)=>m._compile(ts.transpileModule(fs.readFileSync(f,'utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,esModuleInterop:true}}).outputText,f);
const {preparedReadingTexts:bank}=require('../app/sinavlar/prepared-reading-texts.ts');
const changes={};
const set=(id,text,reason)=>changes[id]={text,reason};
const revise=(id,from,to,reason)=>{const text=bank.find(t=>t.id===id);assert.ok(text&&text.text.includes(from),id);set(id,text.text.replace(from,to),reason);};
revise('maarif-local-text-v1-B002',' Hem beslenirken hem de çevresini izlerken aynı göz yapısından yararlanır.','','Son cümlede önceki açıklama yineleniyordu; kapanış, otlarken göz bebeklerinin duruşunu korumasına bırakıldı.');
revise('maarif-local-text-v1-B005','Kuşların besinleri ve karşılaştıkları engeller değiştikçe işe yarayan gaga biçimi de değişir.','Kısa ve güçlü gaga sert kabukları kırmaya elverişliyken uzun ve ince gaga, çiçeğin içindeki besine uzanmayı kolaylaştırır.','Bireyin gagası besine göre hemen değişiyormuş izlenimi veren kapanış, metinde açıklanan iki gaga biçiminin işlevlerine bağlandı.');
set('maarif-local-text-v1-B008',`Cahit Arf, 1910–1997 yılları arasında yaşamış bir matematikçidir. Özgün araştırmaları farklı ülkelerde de tanınmış, bazı matematik kavramları onun adıyla anılmıştır. Bir yandan araştırmalarını sürdürmüş, bir yandan da öğrenci yetiştirmiştir.

Yükseköğrenimini Fransa’da tamamladıktan sonra Türkiye’ye dönüp matematik öğretmenliği yaptı. İstanbul Üniversitesinde çalışırken araştırmalarına devam etti. Ardından Almanya’da doktorasını tamamladı ve yeniden Türkiye’ye döndü.

Arf, bilim kurumlarında da görev aldı. TÜBİTAK’ın ilk Bilim Kurulu Başkanı oldu; daha sonra Orta Doğu Teknik Üniversitesinde çalıştı. Emekli olduğunda da matematiği bırakmadı, araştırmalarıyla ilgilenmeyi sürdürdü.`, 'Kesik görev listesi gibi ilerleyen cümleler yaşam sırasına bağlandı; yeni başarı veya tarih eklenmedi.');
set('maarif-local-text-v1-O006',`Bir zamanlar annesiyle yaşayan küçük bir kız vardı. Evlerinde yiyecek kalmayınca kız ormana gitti. Orada karşılaştığı yaşlı bir kadın ona küçük bir tencere verdi. Tencere, kadının öğrettiği sözlerle pişirmeye başlıyordu. İçinde tatlı bir yiyecek hazırlanıyor, durmasını söyleyen sözler duyulunca pişirme sona eriyordu. Kız tencereyi eve götürdü; artık annesiyle birlikte aç kalmıyorlardı.

Bir gün kız evden ayrıldığında annesi tencereyi çalıştırdı. Yiyecek hazırlandı ve anne karnını doyurdu. Ancak tencereyi durduracak sözleri bilmiyordu. Tencere pişirmeyi sürdürdü. Yiyecek önce kenarından taştı, ardından mutfağı ve evi doldurdu. Taşan yiyecek sokağa ulaşınca çevrede yaşayanlar da ne yapacaklarını şaşırdı.

Sonunda kız eve döndü. Tencerenin yanına koşup onu durduran sözleri söyledi. Pişirme durdu, ama sokaklar çoktan tatlı yiyecekle dolmuştu. Kasabaya dönmek isteyenler, kendilerine yol açmak için önlerine çıkan yiyeceği yemek zorunda kaldı.`, 'Üst üste gelen “söyleyen sözleri söyledi” anlatımı düzeltildi; taşmanın durmasıyla sokaklarda kalan yiyecek arasındaki bağlantı korundu.');
revise('maarif-local-text-v1-B013','Kale 1361’de Kıbrıs Krallığı’nın eline geçmiştir. Tarihî kayıtlarla yazıt, denizdeki bu yapının geçmişine ilişkin bilgi verir.','Tarihî kayıtlara göre kale, 1361’de Kıbrıs Krallığı’nın eline geçmiştir.','Kaynakların bilgi verdiğini tekrar eden genel son cümle çıkarıldı; kapanış kalenin tarihindeki somut değişimle tamamlandı.');
revise('maarif-local-text-v1-B014','Göksu Deltası, uluslararası öneme sahip sulak alanların yer aldığı Ramsar listesine alınmıştır. Bu liste, deltanın uluslararası düzeyde de önem taşıdığını belirtir.','Bu yaşam alanlarıyla Göksu Deltası, uluslararası öneme sahip sulak alanları kapsayan Ramsar listesinde yer alır.','Ramsar bilgisini yineleyen son iki cümle, kuşların yaşam alanlarıyla bağlanan tek cümleye dönüştürüldü.');
revise('maarif-local-turkish-v1-O013','Çocuk, meydandaki boğayla karşılaşınca cesaretini göstermiş.','Çocuk, meydandaki boğayla mücadele edip onu yenerek cesaretini göstermiş.','Adın verilmesine yol açan başarı belirsiz bırakılmıştı; MEB kaynak parçasındaki boğayla mücadele bağlantısı somutlaştırıldı.');
set('maarif-local-turkish-v1-O015',`Bir baba, yedi çocuğuna kendisini ne kadar sevdiklerini sormuş. Kimi bal, kimi şeker ve pekmez kadar sevdiğini söylemiş. En küçük iki çocuk “Tuz kadar.” demiş. Baba bu cevabı değersiz bulup onları ormana bırakmış.

Kardeşler eve dönüş yolunu bulamayınca ormanda yürümüş. Erkek çocuk, su dolu bir izden içince geyiğe dönüşmüş. Kız kardeşi bir çeşmenin yanındaki kavak ağacına çıkmış. Atlarını sulamaya getiren bir adam, sudaki gölgesini görüp kızı fark etmiş. Kız aşağı inmeyince köylüler ağacı kesmeye çalışmış. Gece gelen geyik kardeşi, kesilen yeri yalayarak ağacı yeniden bütünleştirmiş. Sonunda yaşlı bir kadının sözüyle ağaç eğilmiş; kız aşağı inmiş.

Kız, onu bulan adamla evlenmiş. Bir gün babası çocuklarını ararken bu eve konuk olmuş. Kızıyla karşılaşınca birbirlerine sarılmışlar. Kızın varlıklı kayınpederi, yoksul babaya bir çift öküz vermiş. Baba evine dönünce çocuklarına, “Tuz kadar seven kardeşiniz sayesinde artık çift sürebileceğim.” demiş.`, 'Havza varyantı yeniden okundu. Kızın bulunması, evliliği ve babanın tuz cevabına dönüşü arasındaki atlanan bağlantılar geri getirildi; başka varyantlardaki tuzsuz yemek sahnesi eklenmedi.');
revise('maarif-local-literature-v2-N002','Ayakkabıcı ise bundan sonra da geçimini sağlayabildi; işleri iyi gitmeyi sürdürdü.','Ayakkabıcı ise bundan sonra da işlerini sürdürdü, kazandığı parayla geçimini sağlayabildi.','Aynı sonucu yineleyen son cümle, işin sürmesiyle geçimin sağlanması arasındaki bağa dönüştürüldü.');
revise('turkish-myth-uygur-tree-v1','Daha sonra ülkenin hükümdarı olmuş; ağacın içinden çıkan beş çocuktan biri, halkın başına geçmiş.','Daha sonra ülkenin hükümdarı olmuş.','Buğu Han’ın hükümdar olmasını ikinci kez anlatan kapanış kısaltıldı.');
const vocabulary=require('./vocabulary-group-meanings.cjs');
const key=t=>t.id.startsWith('maarif-local-history-')?'H'+t.id.slice(-3):t.id.startsWith('maarif-local-folktale-')?'F'+t.id.slice(-3):t.id.startsWith('maarif-')?t.id.split('-').at(-1):t.id;
const output='app/sinavlar/bank-flow-revisions.json';
if(fs.existsSync(output))throw Error('İnceleme zaten kaydedilmiş; bu tek seferlik kaydı yeniden çalıştırmayın.');
const records=Object.entries(changes).map(([id,c])=>{
 const old=bank.find(t=>t.id===id);assert.ok(old);assert.notEqual(old.text,c.text);
 const words=vocabulary[key(old)];assert.ok(words);
 const retained=words.filter(w=>!(id==='maarif-local-text-v1-B005'&&w.word==='engel'));
 const vocabularyEvidence=retained.map(w=>({word:w.word,form:id==='maarif-local-text-v1-B014'&&w.word==='sulak alan'?'sulak alanları':id==='maarif-local-text-v1-B013'&&w.word==='kayıt'?'kayıtlara':id==='maarif-local-text-v1-B008'&&w.word==='araştırma'?'araştırmalarını':w.surface}));
 for(const w of vocabularyEvidence)assert.ok(c.text.toLocaleLowerCase('tr').includes(w.form.toLocaleLowerCase('tr')),old.title+': '+w.form);
 const notes={...old.preparationNotes,vocabulary:retained.map(w=>w.word),wordCount:c.text.trim().split(/\s+/u).length,candidates:old.preparationNotes.candidates.filter(p=>c.text.includes(p.evidence)),readiness:'Konu/olay bütünlüğü ve doğal kapanış incelendi. Metin değiştiği için önceki soru kayıtları güncel sürüm için yeniden incelenmelidir.',teacherApproved:false};
 return {id,previousText:old.text,text:c.text,preparationNotes:notes,vocabularyEvidence,reason:c.reason};
});
fs.writeFileSync(output,JSON.stringify(records,null,2)+'\n');
console.log(records.map(r=>[r.id,r.preparationNotes.wordCount]));
