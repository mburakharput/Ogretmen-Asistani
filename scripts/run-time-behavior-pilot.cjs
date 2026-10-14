const fs=require('node:fs'),path=require('node:path'),ts=require('typescript');
require.extensions['.ts']=(m,f)=>m._compile(ts.transpileModule(fs.readFileSync(f,'utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022,esModuleInterop:true}}).outputText,f);
const {generateReviewedReadingQuestion}=require('../app/sinavlar/reading-generation-pipeline.ts');
const {preparedReadingTexts}=require('../app/sinavlar/prepared-reading-texts.ts');
const base=preparedReadingTexts.find(p=>p.id==='maarif-local-literature-v2-N001');
const fixtures=[
 {id:'ant-dove-negative',title:base.title,text:base.text,expectedSupported:false},
 {id:'sequence-negative',title:'Defter',text:'Derya sabah sınıfa geldi. Bir süre sonra öğretmeni kapıdan girdi. Derya öğretmenin istediği defteri çantasından çıkarıp masaya koydu.',expectedSupported:false},
 {id:'bakery-positive',title:'Sabah Alışverişi',text:'Mahalledeki fırında öğleden sonra ekmek kalmıyordu. Elif bunu görünce ertesi gün ekmek alışverişini sabah yaptı. Fırına erkenden gidip ekmeğini aldı.',expectedSupported:true},
 {id:'flowers-positive',title:'Çiçekleri Görmek',text:'Bahçedeki çiçekler yalnız güneş doğunca açılıyordu. Selim çiçekleri açık görmek istediği için bahçeye sabah gitti. Güneş doğduğunda çiçeklerin açılmasını izledi.',expectedSupported:true}
];
const out=path.join(__dirname,'../docs/time-behavior-pilot.json');
const report={model:'qwen3:4b',reviewerModel:'gemma3:4b',startedAt:new Date().toISOString(),method:'Gerçek yerel üretim; yalnız b/4 talimatı ve kanıt planı değiştirildi. İlk örnek eski yanlış kabul; diğer üç metin karşıt öğretim örneklerinden ve birim testi metninden ayrıdır. Beklenen kararlar modele gönderilmedi; teacherApproved:false. keep_alive:0 test için kullanılır.',results:[]};
const save=()=>fs.writeFileSync(out,JSON.stringify(report,null,2)+'\n');
async function run(){
 save();
 for(const fixture of fixtures){
  const row={...fixture,calls:[]};report.results.push(row);save();console.log(fixture.id+' başladı');
  try{row.result=await generateReviewedReadingQuestion({passage:{...base,id:fixture.id,title:fixture.title,text:fixture.text,preparationNotes:undefined},skillId:'reviewed-reading-skill:T.O.5.13/b',taskId:'reviewed-reading:T.O.5.13:b:4',experimentalTimeBehaviorPilot:true,questionType:'short-open',model:async(prompt,options)=>{
   const requestModel=options.stage==='review'?report.reviewerModel:report.model;const signal=AbortSignal.timeout(360000);
   for(let attempt=0;attempt<2;attempt++){
    const num_ctx=prompt.length<6000?4096:prompt.length<12000?8192:16384;
    const call={stage:options.stage,model:requestModel,attempt,num_ctx,prompt,startedAt:new Date().toISOString()};row.calls.push(call);save();console.log(fixture.id+' '+options.stage);
    const response=await fetch('http://127.0.0.1:11434/api/generate',{method:'POST',headers:{'Content-Type':'application/json'},signal,body:JSON.stringify({model:requestModel,stream:false,think:false,keep_alive:0,format:options.schema,options:{temperature:0,num_ctx,num_predict:attempt?Math.max(options.maxTokens,1800):options.maxTokens},prompt})});
    if(!response.ok)throw Error('Ollama HTTP '+response.status);
    const data=await response.json();Object.assign(call,{response:data.response,doneReason:data.done_reason,finishedAt:new Date().toISOString()});save();
    try{const parsed=JSON.parse(data.response);if(!parsed||typeof parsed!=='object'||Array.isArray(parsed))throw new SyntaxError('Nesne bekleniyor');return parsed;}catch(e){if(!(e instanceof SyntaxError)||attempt)throw e;}
   }
  }});row.decisionCorrect=row.result.supported===fixture.expectedSupported;}catch(e){row.error=e.message;}
  save();console.log(fixture.id+': '+(row.error||'supported='+row.result.supported));
 }
 report.finishedAt=new Date().toISOString();save();console.log('Deneme tamamlandı.');
}
run().catch(e=>{report.error=e.message;save();console.error(e);process.exitCode=1;});
