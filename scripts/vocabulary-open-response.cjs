// Source-bound editorial pairs. A missing expression never creates a question.
// No model, option list, or generated sentence is used in student prompts.
const synonyms={koşul:'şart',net:'açık ve seçik',giysi:'kıyafet',elverişli:'uygun',biçim:'şekil',engel:'mani',sürdürmek:'devam ettirmek',özen:'itina',teklif:'öneri'};
// Only genuine synonym prompts are routed to the relation family.
const synonymWords=new Set(['koşul','net','giysi','elverişli','biçim','engel','sürdürmek','özen','teklif']);
const expressions=[
 ['aklına yatmış','aklına yatmak','Söyleneni uygun veya inandırıcı bulmak.','deyim',4],
 ['sözünü tutmuş','sözünü tutmak','Verdiği sözü yerine getirmek.','deyim',4],
 ['hayatını kaybetmiş','hayatını kaybetmek','Ölmek.','deyim',4],
 ['hayatını kaybetti','hayatını kaybetmek','Ölmek.','deyim',4],
 ['kendine geldi','kendine gelmek','Baygınlığı geçip yeniden bilincine kavuşmak.','deyim',4],
 ['Başın sağ olsun','başın sağ olsun','Bir yakınını kaybeden kişiye üzüntüyü ve iyi dilekleri bildiren söz.','kalıp söz',4],
 ['Parayı veren düdüğü çalar','Parayı veren düdüğü çalar','Bir şeyin bedelini ödeyen kişi ondan yararlanır.','atasözü',4],
 ['birer birer','birer birer','Her biri ayrı olarak, sırayla.','ikileme',5],
 ['tek tek','tek tek','Her biri ayrı ayrı.','ikileme',5],
 ['ayrı ayrı','ayrı ayrı','Birlikte olmadan, her biri kendi başına.','ikileme',5],
 ['yan yana','yan yana','Birbirinin yanında.','ikileme',5],
 ['yavaş yavaş','yavaş yavaş','Acele olmadan, ağır ağır.','ikileme',5],
 ['gürül gürül','gürül gürül','Güçlü ve sürekli bir ses çıkararak.','ikileme',5],
 ['diyar diyar','diyar diyar','Bir yerden başka bir yere, birçok yeri dolaşarak.','ikileme',5],
 ['sımsıkı','sımsıkı','Çok sıkı biçimde.','pekiştirme',5],
 ['enli enli','enli enli','Geniş geniş.','ikileme',5],
];
module.exports=function openResponse({t,hash,groups}){
 const science=require('./science-question-plans.cjs');
 const task=n=>'reviewed-reading:T.O.5.20:b:'+n;
 const caseId=hash(t.id+'|vocabulary-open-response').slice(0,20);
 const records=[1,2,3,4,5].map(n=>({taskId:task(n),component:'T.O.5.20/b',status:'pending',reason:'Bu metinde bu soru biçimi için inceleme henüz tamamlanmadı. Metinde olmadığına ilişkin karar verilmedi.',drafts:[]}));
 const add=(n,unit,question,answer,evidence,alternatives=[])=>{
  const row=records[n-1];
  row.drafts.push({id:hash(t.id+'|'+task(n)+'|'+question).slice(0,24),caseId,question,answer,evidence,criteria:[{criterion:'Metindeki anlamı koruyan doğru karşılığı yazma: '+answer,points:10}],acceptedAlternatives:['Anlamı koruyan kendi sözleriyle açıklamalar.',...alternatives],wrongExamples:['Metindeki anlamla uyuşmayan karşılık.'],note:'Hazır seçenek verilmez. Cevap metindeki kullanıma dayanır; öğretmen kontrolü bekler.',maxPoints:10, vocabularyWords:[unit]});
 };
 // All previously reviewed vocabulary definitions stay usable as open writing
 // tasks and optional puzzles, under meaning analysis rather than guessing.
 records[0].drafts=groups.records.flatMap(r=>r.drafts);
 // Extra contextual uses supplement the metadata list, without changing it.
 const contextual=[
  ['maarif-local-text-v1-O004','ağzı dar ve boynu uzun bir kabın','ağzı','ağız','Kabın açık olan üst bölümü.','yan'],
  ['maarif-local-text-v1-O004','ağzı dar ve boynu uzun bir kabın','boynu','boyun','Kabın ağzının altındaki uzun ve dar bölüm.','yan'],
  ['maarif-local-text-v1-B006','Yine de hevesim kırılmadı','hevesim kırılmadı','hevesi kırılmamak','Bir işi yapma isteğini kaybetmemek.','mecaz'],
  ['maarif-local-text-v1-O010','hevesi iyice kaçtı','hevesi iyice kaçtı','hevesi kaçmak','Bir işi yapma isteğini kaybetmek.','mecaz'],
 ];
 for(const [id,context,surface,word,meaning,kind]of contextual){
  if(t.id!==id||!t.text.includes(context))continue;
  const evidence=t.text.split('\n\n').find(p=>p.includes(context));
  const unit={word,surface,meaning,meaningKind:kind};
  add(1,unit,'“'+meaning+'” anlamını karşılayan sözü metinden bulup yazınız.',word,[evidence],[surface]);
  add(1,unit,'Metinde geçen “'+surface+'” sözü hangi anlamda kullanılmıştır?',meaning,[evidence]);
 }
 for(const w of groups.words){
  if(!synonymWords.has(w.word))continue;
  add(2,w,'“'+synonyms[w.word]+'” sözüyle aynı anlamda kullanılan sözcüğü metinden bulup yazınız.',w.word,[w.evidence],[w.surface]);
 }
 const text=t.text.toLocaleLowerCase('tr');
 for(const [surface,word,meaning,kind,n]of expressions){
  const escaped=surface.toLocaleLowerCase('tr').replace(/[.*+?^${}()|[\]\\]/g,'\\$&');
  if(!new RegExp('(?<![\\p{L}\\p{N}])'+escaped+'(?![\\p{L}\\p{N}])','u').test(text))continue;
  const evidence=t.text.split('\n\n').find(p=>p.toLocaleLowerCase('tr').includes(surface.toLocaleLowerCase('tr')));
  const unit={word,surface,meaning};
  const noun=kind==='deyim'?'deyimi':kind==='atasözü'?'atasözünü':kind==='kalıp söz'?'kalıp sözü':'sözü';
  add(n,unit,'“'+meaning+'” anlamını karşılayan '+noun+' metinden bulup yazınız.',word,[evidence],[surface]);
  add(n,unit,'Metinde geçen “'+surface+'” sözünün anlamını kendi sözlerinizle yazınız.',meaning,[evidence]);
 }
 // Both words must occur in the same curated source context. Do not invent
 // another sense, turn negation into opposition, or infer homonymy by spelling.
 const contrasts=[['uzun','kısa'],['dar','geniş'],['önce','sonra']];
 const tokens=text.match(/[\p{L}]+/gu)||[];
 for(const [a,b]of contrasts){
  if(!tokens.includes(a)||!tokens.includes(b))continue;
  // Explicit adjective pairs only; these are contextual antonyms, not
  // character/situation inferences. Sentence evidence is retained for review.
  for(const [clue,answer]of [[a,b],[b,a]]){
   const evidence=t.text.split('\n\n').filter(p=>new RegExp('(?<![\\p{L}])(?:'+a+'|'+b+')(?![\\p{L}])','iu').test(p));
   add(2,{word:answer,surface:answer,meaning:'“'+clue+'” sözcüğünün karşıt anlamlısı.'},'“'+clue+'” sözcüğünün karşıt anlamlısını metinden bulup yazınız.',answer,evidence);
  }
 }
 // Two actual uses of the same word, not a second invented example.
 if(t.id==='maarif-local-turkish-v1-O011'){
  const quotes=['Dar bir yoldan geçerek yüksek dağların arasında gizli bir vadiye ulaşmışlar.','Sonunda vadi herkese dar gelmeye başlamış.'];
  if(quotes.every(q=>t.text.includes(q)))add(3,{word:'dar',surface:'dar',meaning:'Eni az olan / herkese yetmeyen.'},'Metindeki “dar bir yol” ve “vadi herkese dar gelmeye başlamış” ifadelerinde “dar” sözcüğü hangi anlamlarda kullanılmıştır? Ayrı ayrı yazınız.','Dar bir yol: Eni az olan yol. Vadinin dar gelmesi: İnsanların ve sürülerin çoğalmasıyla vadinin onlara yetmemesi.',quotes);
 }
 for(const [question,word,surface,evidence]of science.relations[t.id]||[])add(2,{word,surface,meaning:word},question,word,[evidence],[surface]);
 if(science.themes[t.id]){
  for(let n=1;n<=5;n++){
   const taskId='reviewed-reading:T.O.5.20:a:'+n,spec=science.themes[t.id][n-1];
   const row={taskId,component:'T.O.5.20/a',status:'unsupported',reason:n===4?'Bu metinde temayla ilgili gerçek deyim veya atasözü yok.':'Bu metinde temayla ilgili iletişim kalıp sözü yok.',drafts:[]};
   if(spec){
    const [question,words,evidence]=spec;
    row.drafts.push({id:hash(t.id+'|'+taskId+'|'+question).slice(0,24),caseId,question,answer:'Örnek karşılıklar: '+words.join(', ')+'.',evidence,criteria:words.map((w,i)=>({criterion:'Temayla ilgili '+(i+1)+'. uygun sözcük veya söz grubunu metinden belirleme; örnek: '+w,points:Math.floor(10/words.length)+(i<10%words.length?1:0)})),acceptedAlternatives:['Metindeki çekimli biçimler ve aynı sözün sözlük biçimi.','Soruda belirtilen konu ve söz alanına uyan başka gerçek metin sözcükleri. Örnek liste tek doğru cevap değildir.'],wrongExamples:['Metinde bulunmayan sözcükler.','Metinde bulunmasına rağmen sorulan konuyla veya söz alanıyla ilgisi olmayan sözcükler.'],note:'Temayla ilgili söz varlığı seçilir; dil bilgisi türü veya ek çözümlemesi istenmez. Öğretmen kontrolü bekler.',maxPoints:10});
   }
   records.push(row);
  }
  const reasons={3:'Bu metinde aynı biçimin farklı anlamlarda iki kullanımına dayalı soru seçilmedi. Yeni bir örnek cümle eklenmez.',4:'Metinde sorulabilir gerçek deyim, atasözü veya iletişim kalıp sözü bulunmuyor.',5:'Metinde bu kurgu için incelenmiş ikileme veya pekiştirme kullanımı bulunmuyor.'};
  for(const n of [2,3,4,5])if(!records[n-1].drafts.length){records[n-1].status='unsupported';records[n-1].reason=reasons[n]||'Bu metinde bu biçime uygun, bağlamı doğrulanmış anlam ilişkisi seçilmedi.';}
 }
 for(const r of records)if(r.drafts.length){r.status='ready-draft';r.reason='Metinde geçen sözlerle seçenek verilmeden yazılı cevap hazırlanır. Birden fazla aday varsa ayrı ayrı açılır; öğretmen kontrolü bekler.';}
 return {cases:[{id:caseId,context:'',materials:[],visibleText:t.text,teacherScenario:false}],records};
};
