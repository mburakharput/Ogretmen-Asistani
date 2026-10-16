const plans=require('./reading-vocabulary-plans.cjs');
module.exports=function buildVocabulary({t,key,blueprints,hash,assert}){
 const targets=plans[key];assert.ok(Array.isArray(targets),t.title+' söz varlığı incelemesi');
 const cases=[],records=blueprints.records.filter(b=>b.outcomeCode==='T.O.5.5').map(b=>({taskId:b.id,component:b.componentId,status:'unsupported',reason:'Bu kaynakta bu kurgunun gerektirdiği anlam ipucu yeterince belirgin değil. Sözcük listesi, bu kurguya otomatik uygunluk sayılmaz.',drafts:[]}));
 const packetId=hash(t.id+'|vocabulary|full-source').slice(0,20);
 cases.push({id:packetId,context:'',materials:[],visibleText:t.text,teacherScenario:false});
 const add=(suffix,w,question,answer,criteria)=>{
  const row=records.find(r=>r.taskId==='reviewed-reading:T.O.5.5:'+suffix);assert.ok(row);assert.ok(question.length<=240,question);
  row.drafts.push({id:hash(t.id+'|'+row.taskId+'|'+w.term).slice(0,24),caseId:packetId,question,answer,evidence:w.clues,criteria:criteria.map((criterion,i)=>({criterion,points:Math.floor(10/criteria.length)+(i<10%criteria.length?1:0)})),acceptedAlternatives:suffix.startsWith('a:')?['Aynı anlam ipucunu uygun başka bir gündelik bilgiyle ilişkilendiren açıklama.']:['Anlamı koruyan kendi sözleriyle karşılık.',...w.alternatives],wrongExamples:[w.wrong,...(suffix.startsWith('a:')?['İpucunu yalnız kopyalayıp bildiği durumla bağlantısını açıklamamak.']:[])],note:'Yanıtlar bağlama özgü editoryal örneklerdir; sözlükten alıntı değildir. Sözcüğü önceden bilen öğrencide anlam bilgisinin gösterilmesi, bilinmeyen sözcükten tahmin sürecinin gerçekleştiğini tek başına kanıtlamaz. '+w.note,maxPoints:10});
  row.status='ready-draft';row.reason='Bu kaynak sürümünde hedef sözcük ve anlam ipucu birlikte incelendi. Uygun karşılıklar kabul edilir; öğretmen kontrolü bekler.';
 };
 const routes={near:['a:1','b:1'],contrast:['a:2','b:2'],examples:['a:3','b:3'],demeanor:['a:4','b:4'],change:['a:5'],idiom:['b:5']};
 for(const w of targets){
  const escaped=w.term.toLocaleLowerCase('tr').replace(/[.*+?^${}()|[\]\\]/g,'\\$&');
  assert.ok(new RegExp('(?<![\\p{L}\\p{N}])'+escaped+'(?![\\p{L}\\p{N}])','u').test(t.text.toLocaleLowerCase('tr')),t.title+' hedef sözcük '+w.term);
  assert.ok(w.clues.length&&w.clues.every(c=>t.text.includes(c)),t.title+' anlam ipucu '+w.term);
  if(w.excluded)continue;
  const unit='“'+w.term+'”',quoted=w.clues.map(c=>'“'+c+'”').join(' ');
  for(const mechanism of w.mechanisms){assert.ok(routes[mechanism],mechanism);if(mechanism==='contrast'||mechanism==='examples')assert.ok(w.clues.length>=2||mechanism==='examples',t.title+' karşıt ipuçları');
   for(const suffix of routes[mechanism]){
    if(suffix.startsWith('b:')){add(suffix,w,`Metinde geçen ${unit} sözü hangi anlamda kullanılmıştır?`,w.meaning,[`Bu bağlama uygun anlamı belirtme: ${w.meaning}`]);continue;}
    const questions={
     'a:1':`${unit} sözünü anlamanıza hangi bilgi yardımcı oluyor? Bu bilgiyi bildiğiniz bir durumla ilişkilendirerek açıklayınız.`,
     'a:2':`${unit} sözünü anlamanıza yardımcı olan karşıt durumlar nelerdir? Bunları bildiğiniz bir durumla ilişkilendirerek açıklayınız.`,
     'a:3':`${unit} sözünü anlamanıza hangi örnekler yardımcı oluyor? Bu örnekleri kullanımları hakkında bildiklerinizle ilişkilendirerek açıklayınız.`,
     'a:4':`${unit} sözünü anlamanıza hangi davranış yardımcı oluyor? Bu davranışı insanların tutumları hakkında bildiklerinizle ilişkilendirerek açıklayınız.`,
     'a:5':`${unit} sözünün geçtiği olayda önce ve sonra ne değişiyor? Bu değişimi bu tür işlerle ilgili bildiklerinizle açıklayınız.`
    };
    add(suffix,w,questions[suffix],`Örnek ipucu: ${quoted} Bağlantı: ${w.knowledge}`,[`Hedef söze ilişkin ${mechanism==='contrast'?'karşıt durumları':mechanism==='examples'?'ilgili örnekleri':mechanism==='change'?'önce–sonra değişimini':'uygun bağlam ipucunu'} belirleme.`,`Bu ipucunu anlamlı ön bilgiyle ilişkilendirme: ${w.knowledge}`]);
   }
  }
 }
 for(const row of records.filter(r=>r.component==='T.O.5.5/c')){
  row.status='needs-material';
  const n=Number(row.taskId.split(':').at(-1));
  row.reason=n===5?'Öğrencinin ilk tahmini, gerçekten erişilebilir öğretmen/yardımcı ve alınan açıklamanın kısa kaydı gerekir. Kurgusal öğretmen cevabı gerçek yardım alma sayılmaz.':n===2?'Çok anlamlı hedefin bu bağlamdaki anlamını ayıran doğrulanmış kaynak maddesi ve öğrencinin ilk tahmin kaydı birlikte gerekli. Bunlar olmadan yalnız anlam seçimi kontrol davranışı sayılmaz.':n===4?'İlgili gerçek deyimler kaynağı ve öğrencinin kontrol öncesi tahmini gerekir. Hazır anlam anahtarı kaynakla doğrulama yerine geçmez.':'Öğrencinin kontrol öncesi kendi tahmini ve erişilebilir, doğrulanmış başvuru kaynağı gerekir. Editoryal cevap anahtarı sözlük kaynağı gibi sunulmaz.';
  if(n===4&&!targets.some(w=>!w.excluded&&w.mechanisms.includes('idiom'))){row.status='unsupported';row.reason='Bu incelemede bu kurguya uygun, bağlamla sınırlandırılmış deyim seçilmedi. Deyim olmayan sözcüğe deyimler kaynağı görevi zorlanmaz.';}
 }
 return {cases,records,targets};
};
