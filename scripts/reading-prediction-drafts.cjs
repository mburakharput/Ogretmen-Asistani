const plans=require('./reading-prediction-plans.cjs');
module.exports=function buildPrediction({t,key,blueprints,hash,assert}){
 const plan=plans[key];assert.ok(plan,t.title+' tahmin incelemesi');
 const cases=[],records=blueprints.records.filter(b=>b.outcomeCode==='T.O.5.4').map(b=>({taskId:b.id,component:b.componentId,status:'unsupported',reason:'Bu kaynakta bu kurgunun gerektirdiği, devamı açığa çıkarmayan uygun bir başlangıç noktası bulunmadı. Başka bir kurgu kullanılabilir.',drafts:[]}));
 const note='Cevap bir örnektir; gösterilen ipuçlarıyla bağdaşan farklı cevaplar kabul edilir. Metnin gerçek devamıyla aynı tahmin zorunlu değildir. Tam metni önceden bilen öğrencide tahmin ile hatırlama ayrımını öğretmen değerlendirir. Aynı metnin daha uzun bölümünü gösteren soruyla aynı sınavda kullanılmaz.';
 const packet=(name,visibleText,context,materials=[])=>{const id=hash(t.id+'|prediction|'+name).slice(0,20);cases.push({id,context,materials,visibleText,teacherScenario:!!context});return id;};
 const add=(suffix,caseId,question,answer,criteria,evidence,accepted,wrong)=>{
  const row=records.find(r=>r.taskId==='reviewed-reading:T.O.5.4:'+suffix),p=cases.find(p=>p.id===caseId);
  assert.ok(row&&p);assert.ok(question.length<=240,question);assert.ok(evidence.every(e=>t.text.includes(e)||t.title.includes(e)),t.title+' kaynak');
  row.drafts.push({id:hash(t.id+'|'+row.taskId+'|'+caseId+'|'+question).slice(0,24),caseId,question,answer,evidence,criteria:criteria.map((criterion,i)=>({criterion,points:Math.floor(10/criteria.length)+(i<10%criteria.length?1:0)})),acceptedAlternatives:accepted,wrongExamples:wrong,note,maxPoints:10});
  row.status='ready-draft';row.reason='Başlık veya incelenmiş durak noktasıyla hazır soru var. Öğrenci yalnız bu uyarıcıyı görür; devamı gizli tutulur. Örnek cevap tek doğru sayılmaz.';
 };
 const priorCriteria=['Gösterilen ilgili ipucunu belirleme.','İpucunu bildiği bir durum veya uygulamayla anlamlı biçimde ilişkilendirme.'];
 const forecastCriteria=['Gösterilen ipuçlarıyla bağdaşan, henüz verilmemiş bir içerik veya devam tahmini oluşturma.'];
 const justifyCriteria=['Gösterilen ipuçlarıyla bağdaşan kendi tahminini belirtme.','Kendi tahminini ilgili ipucuyla anlamlı biçimde gerekçelendirme.'];
 const priorAccepted=['İpucuyla bağlantısı açıklanan farklı bir gündelik bilgi veya uygun deneyim. Kişisel deneyim anlatmak şart değildir.'];
 const forecastAccepted=['Örnektekinden ve gerçek devamdan farklı olsa da verilen ipuçlarıyla uyumlu, henüz anlatılmamış bir gelişme.'];
 const justifyAccepted=['Gösterilen ipucuyla bağı açıklanmış başka bir makul tahmin.'];
 const priorWrong=['Yalnız ipucunu kopyalamak; bildiği durumla bağlantısını kurmamak.'];
 const forecastWrong=['Yalnız verilmiş olayı veya başlığı tekrar etmek.','İpuçlarıyla bağdaşmayan bir devam söylemek.'];
 const justifyWrong=['Yalnız tahmin söyleyip dayanağını açıklamamak.','Henüz gösterilmeyen devamı gerekçe olarak kullanmak.'];
 for(const suffix of ['a:2','c:2']){const r=records.find(r=>r.taskId.endsWith(':'+suffix));r.status='needs-material';r.reason='Bu kurgu için ayrıntıları incelenmiş gerçek görsel yok. Başlıktan veya yazılı başlangıçtan görsel uydurulmaz.';}
 if(plan.cue){
  assert.ok(t.title.includes(plan.cue),t.title+' başlık ipucu '+plan.cue);
  const p=packet('title',t.title,'Yalnız metnin başlığı verilmiştir.');
  add('a:1',p,'Başlıkta dikkatinizi çeken bir sözcük veya ifade, bildiğiniz hangi durumu hatırlatıyor? Bağlantısını açıklayınız.',`Örnek: “${plan.cue}” ${plan.knowledge}`,priorCriteria,[plan.cue],priorAccepted,priorWrong);
  add('b:1',p,'Başlığına göre bu metinde neler anlatılıyor olabilir?',`Örnek: ${plan.prediction}`,forecastCriteria,[plan.cue],forecastAccepted,forecastWrong);
  add('c:1',p,'Bu metinde neler anlatılıyor olabilir? Başlıktan yararlanarak neden böyle düşündüğünüzü açıklayınız.',`Örnek: ${plan.prediction} Başlıktaki “${plan.cue}” ifadesi bu konuyu düşündürüyor; ${plan.knowledge[0].toLocaleLowerCase('tr')+plan.knowledge.slice(1)}`,justifyCriteria,[plan.cue],justifyAccepted,justifyWrong);
 }else for(const suffix of ['a:1','b:1','c:1','a:5'])records.find(r=>r.taskId.endsWith(':'+suffix)).reason=plan.titleReason;
 for(const [i,s]of plan.stops.entries()){
  const end=t.text.indexOf(s.end);assert.ok(end>=0,t.title+' durak bulunamadı: '+s.end);
  const visible=t.text.slice(0,end+s.end.length);assert.ok(visible.length<t.text.length,t.title+' devam gizlenmeli');
  assert.ok(visible.includes(s.clue),t.title+' ipucu görünür olmalı: '+s.clue);
  const p=packet('stop-'+i,visible,'Metnin yalnız başlangıç bölümü verilmiştir.'),evidence=[s.clue];
  const priorAnswer=`Örnek: “${s.clue}” ayrıntısı şunu hatırlatıyor: ${s.knowledge}`;
  const forecastAnswer=`Örnek: ${s.prediction}`;
  const justifiedAnswer=`Örnek: ${s.prediction} “${s.clue}” ayrıntısı bu tahmini destekliyor; ${s.knowledge[0].toLocaleLowerCase('tr')+s.knowledge.slice(1)}`;
  if(s.kind==='environment')add('a:3',p,'Başlangıçta anlatılan ortamdan bir ayrıntı seçiniz. Bu ayrıntı, bildiğiniz hangi durumu hatırlatıyor?',priorAnswer,priorCriteria,evidence,priorAccepted,priorWrong);
  if(s.kind==='preparation'){
   add('a:4',p,'Anlatılan hazırlıklardan biri, bildiğiniz hangi etkinliği veya işi hatırlatıyor? Bağlantısını açıklayınız.',priorAnswer,priorCriteria,evidence,priorAccepted,priorWrong);
   add('b:2',p,'Bu hazırlıkların ardından neler yaşanabilir?',forecastAnswer,forecastCriteria,evidence,forecastAccepted,forecastWrong);
   add('c:3',p,'Bundan sonra neler yaşanabilir? Tahmininizi anlatılan hazırlıklardan yararlanarak açıklayınız.',justifiedAnswer,justifyCriteria,evidence,justifyAccepted,justifyWrong);
  }
  if(s.kind==='action')add('b:3',p,'Başlayan olay bundan sonra nasıl devam edebilir?',forecastAnswer,forecastCriteria,evidence,forecastAccepted,forecastWrong);
  if(s.kind==='problem')add('b:4',p,'Bu güçlüğün ardından olaylar nasıl devam edebilir?',forecastAnswer,forecastCriteria,evidence,forecastAccepted,forecastWrong);
  if(s.kind==='change')add('c:4',p,'Değişen durumdan sonra neler yaşanabilir? Tahmininizi bu bölümdeki bir ayrıntıyla açıklayınız.',justifiedAnswer,justifyCriteria,evidence,justifyAccepted,justifyWrong);
  if(s.kind==='explanation'){
   add('b:5',p,'Sonraki bölümde hangi bilgiler anlatılabilir?',forecastAnswer,forecastCriteria,evidence,forecastAccepted,forecastWrong);
   add('c:5',p,'Sonraki bölümde hangi bilgiler anlatılabilir? Bu bölümdeki bir bilgiden yararlanarak tahmininizi açıklayınız.',justifiedAnswer,justifyCriteria,evidence,justifyAccepted,justifyWrong);
  }
  if(plan.cue){const combined=packet('combined-'+i,visible,'Metnin başlığı ve yalnız başlangıç bölümü verilmiştir.',['Başlık: '+t.title]);add('a:5',combined,'Başlık ve başlangıçtaki hangi ipuçları, bildiğiniz bir durumla bağlantı kurmanızı sağlıyor? Bu bağlantıyı açıklayınız.',`Örnek: Başlıktaki “${plan.cue}” ve başlangıçtaki “${s.clue}” birlikte şu durumu hatırlatıyor: ${s.knowledge}`,['Başlıktaki ve başlangıçtaki ilgili ipuçlarını birlikte kullanma.','Bu ipuçlarıyla bildiği durum arasında anlamlı bir bağ kurma.'],[s.clue],['Başlık ve başlangıç birlikte kullanıldığı sürece farklı uygun bilgi bağlantıları.'],['Yalnız başlığa veya yalnız başlangıca dayanmak.','İpuçlarını ilgisiz bir bilgiyle ilişkilendirmek.']);}
 }
 return {cases,records};
};
