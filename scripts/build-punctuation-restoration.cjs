const fs=require('node:fs');
const {excerpt,marks}=require('./punctuation-excerpts.cjs');
// Run after the source-locked conventions builder. Keep its spelling tasks.
const path='app/sinavlar/reviewed-writing-conventions-data.json';
const data=JSON.parse(fs.readFileSync(path,'utf8'));
let questions=0;const signs=new Set();
for(const entry of data.entries){
 const record=entry.records.find(r=>r.taskId.endsWith('/K01'));
 const original=entry.sourceGenre==='poem'?undefined:excerpt(entry.sourceText);
 if(!original){Object.assign(record,{status:'unsupported',reason:'Şiirin özgün noktalama ve söyleyişine müdahale etmeden uygun bir düzyazı bölümü bulunamadı.',candidates:[]});continue;}
 const start=entry.sourceText.indexOf(original),holes=[...original.matchAll(marks)].map(m=>({offset:m.index,mark:m[0]}));
 if(holes.length<2)throw Error('Insufficient punctuation: '+entry.textId);
 holes.forEach(h=>signs.add(h.mark));
 const evidence=[{quote:original,start,end:start+original.length}];
 record.status='ready';record.reason='Kaynağın bir bölümü iki soru biçimiyle hazırlandı. Özgün bölüm öğrenci kâğıdında ayrıca gösterilmez. Anlamı koruyan farklı noktalama tercihleri öğretmen tarafından değerlendirilir.';
 record.candidates=['rewrite','fill'].map(mode=>{
  const masked=original.replace(marks,mode==='fill'?'(   )':'');
  const packet={textId:entry.textId,sourceText:entry.sourceText,start,end:start+original.length,original,masked,mode,holes};
  questions++;
  return {id:'punctuation-'+mode,repeatGroup:'punctuation-excerpt',assessmentGroup:'punctuation-excerpt',
   question:(mode==='rewrite'?'Aşağıdaki bölümü uygun noktalama işaretleriyle yeniden yazınız.':'Aşağıdaki bölümde parantezle gösterilen boşluklara uygun noktalama işaretlerini koyunuz.')+'\n\n'+masked,
   answer:'Noktalaması tamamlanmış bölüm:\n'+original+'\n\nBu bir cevap örneğidir. Anlamı ve cümle yapısını koruyan başka doğru noktalama tercihleri de kabul edilir.',
   criteria:['Cümlelerin sonuna anlamına uygun noktalama işaretlerini koyması.','Bölüm içindeki diğer işaretleri görevlerine uygun yerlerde kullanması. Anlamı koruyan farklı doğru tercihler kabul edilir; metinde gerekmeyen bir işaretin kullanılması beklenmez.'],
   evidence,punctuationTarget:packet,writingTargets:{kind:'punctuation-restoration',mode,rules:[...new Set(holes.map(h=>h.mark))]}};
 });
}
data.version='reviewed-writing-conventions-v2-2026-10-18';
fs.writeFileSync(path,JSON.stringify(data,null,2)+'\n');
fs.writeFileSync('docs/TY516-noktalama-tamamlama-2026-10-18.md',['# Metin bölümünde noktalama','',`${questions} soru; ${questions/2} düzyazı kaynağı. Her bölüm için yeniden yazma ve boşluk doldurma seçenekleri vardır. Şiirlerin noktalamasına müdahale edilmedi. Yazım soruları korundu.`, '', 'Nokta, virgül, iki nokta, noktalı virgül, kesme, ünlem ve soru işareti yalnız kaynak bölümde bulunduğu yerlerde kaldırılır. Tırnak ve konuşma çizgileri bu görevde korunur. Kaynak sürümü ve alıntı sınırları doğrulanır. Aynı kaynağı gösteren başka sorularla birlikte kullanılamaz. Taslaklar öğretmen onayı bekler.','',...data.entries.flatMap(e=>e.records[0].candidates.flatMap(c=>[c.question,'',c.answer,'']))].join('\n'));
fs.copyFileSync('docs/TY516-noktalama-tamamlama-2026-10-18.md','docs/TY516-yazim-noktalama-soru-cevap-2026-10-18.md');
console.log(JSON.stringify({sources:questions/2,questions,marks:[...signs]}));
