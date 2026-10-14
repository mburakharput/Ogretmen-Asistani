const fs=require('node:fs'),path=require('node:path'),ts=require('typescript');
require.extensions['.ts']=(m,f)=>m._compile(ts.transpileModule(fs.readFileSync(f,'utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022,esModuleInterop:true}}).outputText,f);
const {generateReviewedReadingQuestion}=require('../app/sinavlar/reading-generation-pipeline.ts');
const {preparedReadingTexts}=require('../app/sinavlar/prepared-reading-texts.ts');
const {readingTeacherExamplePack:pack}=require('../app/sinavlar/reading-teacher-examples.ts');
const selection=[
 {id:'maarif-local-literature-v2-N001',expected:[true,true,true,false,true]},
 {id:'maarif-local-literature-v2-N002',expected:[false,true,true,true,true]},
 {id:'prepared-fable-scorpion-frog-v1',expected:[null,true,true,false,true]}
];
const out=path.join(__dirname,'../docs/prepared-text-teacher-pilot.json');
const report={startedAt:new Date().toISOString(),examplePackVersion:pack.version,userAcceptedForThisPilot:true,model:'qwen3:4b',reviewerModel:'gemma3:4b',method:'Gerçek yerel çağrılar; yeni öğretim seti yalnız bu deneyde planlama/üretim/inceleme aşamalarına verilir. Ayrı sınama metinleri ve hazır metinler için beklenen kararlar modele verilmez. Normal zaman–davranış üretimi kapalı kalır. keep_alive:0 test için kullanılır. Anlam uygunluğu ayrıca asistan ve öğretmen tarafından incelenir.',passages:selection.map(s=>preparedReadingTexts.find(t=>t.id===s.id)),results:[]};
if(report.passages.some(p=>!p))throw Error('Pilot metni eksik.');
const save=()=>fs.writeFileSync(out,JSON.stringify(report,null,2)+'\n');
async function run(){
 save();
 for(const [pi,passage] of report.passages.entries())for(const [ti,record] of pack.records.entries()){
  const row={passageId:passage.id,passageTitle:passage.title,taskId:record.taskId,taskTitle:record.title,expectedSupported:selection[pi].expected[ti],calls:[],startedAt:new Date().toISOString()};
  if(row.expectedSupported===null)row.expectedNote='Akrepte yer–olay ilişkisi sınır örneği: suyu geçme ihtiyacı ve yüzememe etkileşimi kabul edilebilir; yalnız yer adı veya metinde olmayan akıntı/derinlik kabul edilmez. Otomatik doğru/yanlış karar sayısına katılmaz.';
  report.results.push(row);save();console.log(passage.title+' | '+record.title+' başladı');
  try{
   row.result=await generateReviewedReadingQuestion({passage,skillId:'reviewed-reading-skill:T.O.5.13/b',taskId:record.taskId,questionType:'short-open',experimentalTimeBehaviorPilot:true,experimentalTeacherExamplePack:true,model:async(prompt,options)=>{
    const model=options.stage==='review'?report.reviewerModel:report.model;const signal=AbortSignal.timeout(360000);
    for(let attempt=0;attempt<2;attempt++){
     const num_ctx=prompt.length<6000?4096:prompt.length<12000?8192:16384;
     const call={stage:options.stage,model,attempt,num_ctx,prompt,startedAt:new Date().toISOString()};row.calls.push(call);save();console.log('  '+options.stage+' ('+model+')');
     const response=await fetch('http://127.0.0.1:11434/api/generate',{method:'POST',headers:{'Content-Type':'application/json'},signal,body:JSON.stringify({model,stream:false,think:false,keep_alive:0,format:options.schema,options:{temperature:0,num_ctx,num_predict:attempt?Math.max(options.maxTokens,1800):options.maxTokens},prompt})});
     if(!response.ok)throw Error('Ollama HTTP '+response.status);
     const data=await response.json();Object.assign(call,{response:data.response,doneReason:data.done_reason,finishedAt:new Date().toISOString(),generatedTokens:data.eval_count});save();
     try{const parsed=JSON.parse(data.response);if(!parsed||typeof parsed!=='object'||Array.isArray(parsed))throw new SyntaxError('Nesne bekleniyor');return parsed;}catch(e){if(!(e instanceof SyntaxError)||attempt)throw e;call.jsonRetry=true;save();}
    }
   }});
   row.decisionCorrect=row.expectedSupported===null?null:row.result.supported===row.expectedSupported;
  }catch(e){row.error=e.message;}
  row.finishedAt=new Date().toISOString();save();console.log('  Sonuç: '+(row.error||'supported='+row.result.supported));
 }
 report.finishedAt=new Date().toISOString();save();console.log('15 metin–kurgu denemesi tamamlandı.');
}
run().catch(e=>{report.error=e.message;save();console.error(e);process.exitCode=1;});
