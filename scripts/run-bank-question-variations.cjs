const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict'),ts=require('typescript');
require.extensions['.ts']=(m,f)=>m._compile(ts.transpileModule(fs.readFileSync(f,'utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022}}).outputText,f);
const {sourceSentences}=require('../app/sinavlar/reading-evidence-records.ts');
const bank=require('../app/sinavlar/prepared-reading-text-data.json');
const fixtures=[
 {id:'maarif-local-literature-v2-N001',actor:'Güvercin',possessive:'güvercinin',affected:'Karınca',accusative:'karıncayı',action:'Yaprağı karıncanın yakınına bırakması',effect:'Yaprağa çıkarak güvenle kıyıya ulaşması',fullAnswer:'Güvercin bir yaprağı karıncanın yakınına bırakmıştır. Karınca yaprağa çıkarak güvenle kıyıya ulaşmıştır.',effectAnswer:'Karınca yaprağa çıkarak güvenle kıyıya ulaşmıştır.',evidence:['Ağaçtan kopardığı yaprağı karıncanın yakınına bıraktı.','Karınca yaprağın üzerine çıktı ve suyun üzerinde ilerleyerek güvenle kıyıya ulaştı.']},
 {id:'maarif-local-literature-v2-N002',actor:'Küçük yardımcılar',possessive:'küçük yardımcıların',affected:'Ayakkabıcı',accusative:'ayakkabıcıyı',action:'Kesilmiş derileri dikerek ayakkabıları tamamlamaları',effect:'İşlerinin düzelmesi',fullAnswer:'Küçük yardımcılar ayakkabıları dikerek tamamlamıştır. Bu yardım sayesinde ayakkabıcının işleri düzelmiştir.',effectAnswer:'Ayakkabıcının işleri düzelmiştir.',evidence:['Bu yardım sürdükçe işleri düzeldi.','Gece yarısı gelen iki küçük yardımcı, kesilmiş derileri ustalıkla dikerek ayakkabıları tamamladı.']},
 {id:'prepared-fable-scorpion-frog-v1',actor:'Akrep',possessive:'akrebin',affected:'Kurbağa',accusative:'kurbağayı',action:'Kurbağayı sokması',effect:'Gücünün azalması ve artık yüzememesi',fullAnswer:'Akrep kurbağayı sokmuştur. Zehir yayıldıkça kurbağanın gücü azalmış ve artık yüzememiştir.',effectAnswer:'Kurbağanın gücü azalmış ve artık yüzememiştir.',evidence:['Akrep onu sokmuş.','Zehir vücuduna yayılırken kurbağanın gücü azalmış.','Kurbağa artık yüzemiyormuş.']}
];
const output=path.join(__dirname,'../docs/bank-question-variations-pilot.json');
const report={startedAt:new Date().toISOString(),model:'qwen3:4b',taskId:'reviewed-reading:T.O.5.13:b:3',teacherApproved:false,method:'Üç havuz metni, her biri için iki soru biçimi. İlişkiler asistan tarafından metinden sabitlendi. Model yalnız soruyu yazar; cevap ve ölçütler sabittir. İlişki çıkarma başarısı ölçülmez. Aktif havuza eklenmez.',results:[]};
const save=()=>fs.writeFileSync(output,JSON.stringify(report,null,2)+'\n');
async function run(){
 for(const f of fixtures){
  const source=bank.find(t=>t.id===f.id);assert.ok(source);
  const sentences=sourceSentences(source.text);
  const evidence=f.evidence.map(quote=>{const sentence=sentences.find(s=>s.text.includes(quote));assert.ok(sentence,'Kaynak dayanağı bulunamadı: '+quote);return sentence;});
  for(const variation of ['behavior-and-effect','effect-only']){
   const both=variation==='behavior-and-effect';
   const row={textId:f.id,title:source.title,sourceText:source.text,variation,relation:{actor:f.actor,action:f.action,affected:f.affected,effect:f.effect},evidence,teacherApproved:false,
    answer:both?f.fullAnswer:f.effectAnswer,maxPoints:10,
    criteria:both?[{description:f.action,points:5},{description:f.effect,points:5}]:[{description:f.effect+'; davranışı ayrıca yazma şartı yok.',points:10}]};
   const pattern=both?'Metne göre [yapan] ne yapmış ve bu davranışı [etkilenen] nasıl etkilemiştir?':'Metne göre [yapanın] davranışı [etkilenen] nasıl etkilemiştir?';
   const prompt=`5. sınıf için kısa, doğal tek soru yaz. Seçilen biçim: ${both?'Davranış ve etkisi':'Yalnız etkisi'}. ${both?'Öğrenciden davranışı ve etkisini birlikte iste.':'Öğrenciden yalnız etkiyi iste; ne yaptığını ayrıca sorma.'} Kullanılacak yapı: "${pattern}". En fazla 18 sözcük. Olayı özetleme, metin cümlelerini kopyalama, cevabı veya ipucunu verme. Ek açıklama yazma. Soru işaretiyle bitir. Yalnız {"question":"..."} JSON yaz.\nADLAR VE EKLER: ${JSON.stringify({actor:f.actor,actorPossessive:f.possessive,affectedAccusative:f.accusative})}\nSABİT İLİŞKİ: ${JSON.stringify(row.relation)}\nKAYNAK METİN:\n${source.text}`;
   row.prompt=prompt;report.results.push(row);save();console.log(source.title+' / '+variation+' başladı');
   try{
    const r=await fetch('http://127.0.0.1:11434/api/generate',{method:'POST',headers:{'Content-Type':'application/json'},signal:AbortSignal.timeout(180000),body:JSON.stringify({model:report.model,stream:false,think:false,keep_alive:'10m',options:{temperature:0,num_ctx:4096,num_predict:350},format:{type:'object',properties:{question:{type:'string'}},required:['question'],additionalProperties:false},prompt})});
    if(!r.ok)throw Error('Ollama HTTP '+r.status);
    const data=await r.json();row.rawResponse=data.response;row.elapsedSeconds=Number(data.total_duration||0)/1e9;
    const parsed=JSON.parse(data.response);assert.equal(typeof parsed.question,'string');assert.ok(parsed.question.trim());
    row.question=parsed.question.trim();row.wordCount=row.question.split(/\s+/u).length;
   }catch(e){row.error=e.message;}
   save();console.log(row.question||row.error);
  }
 }
 report.finishedAt=new Date().toISOString();save();
}
run().catch(e=>{report.error=e.message;save();console.error(e);process.exitCode=1;});
