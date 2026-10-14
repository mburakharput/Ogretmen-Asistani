const fs=require('node:fs');const path=require('node:path');const ts=require('typescript');
require.extensions['.ts']=(module,filename)=>module._compile(ts.transpileModule(fs.readFileSync(filename,'utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022,esModuleInterop:true}}).outputText,filename);
const {generateReviewedReadingQuestion}=require('../app/sinavlar/reading-generation-pipeline.ts');
const {preparedReadingTexts}=require('../app/sinavlar/prepared-reading-texts.ts');
const modelName=process.argv[2]||'qwen3:4b';
const passage=preparedReadingTexts.find(p=>p.id==='maarif-local-literature-v2-N001');
if(!passage)throw Error('Pilot metni bulunamadı.');
const output=path.join(__dirname,'../docs/issue-8-local-pilot-'+modelName.replace(/[^a-zA-Z0-9-]/g,'-')+'.json');
const reviewerModel=modelName==='qwen3:4b'?'gemma3:4b':'qwen3:4b';
const report={startedAt:new Date().toISOString(),model:modelName,reviewerModel,component:'T.O.5.13/b',passage:{id:passage.id,title:passage.title,text:passage.text},method:'Gerçek Ollama çağrıları; uygulamadaki planlama/üretim/alternatif model incelemesi ve JSON yeniden denemesi. Beklenen cevaplar modele verilmez. Öğretmen onayı verilmez. Bellek denemesi için her çağrıdan sonra model boşaltılır; uygulamanın keep_alive ayarı değiştirilmez.',settings:{temperature:0,keep_alive:0,contextPolicy:'prompt.length < 6000:4096; <12000:8192; aksi halde 16384',think:false},results:[]};
function save(){fs.writeFileSync(output,JSON.stringify(report,null,2)+'\n');}
async function run(){
 save();
 for(let i=1;i<=5;i++){
  const row={taskId:'reviewed-reading:T.O.5.13:b:'+i,expectedSupported:i!==4,calls:[],startedAt:new Date().toISOString()};report.results.push(row);save();
  try{
   row.result=await generateReviewedReadingQuestion({passage,skillId:'reviewed-reading-skill:T.O.5.13/b',taskId:row.taskId,questionType:'short-open',model:async(prompt,options)=>{
    const requestModel=options.stage==='review'?reviewerModel:modelName;
    const signal=AbortSignal.timeout(360000);
    for(let attempt=0;attempt<2;attempt++){
     const num_ctx=prompt.length<6000?4096:prompt.length<12000?8192:16384;
     const call={stage:options.stage,model:requestModel,attempt,prompt,num_ctx,startedAt:new Date().toISOString()};row.calls.push(call);save();console.log(i+'/5 '+options.stage+' başladı ('+requestModel+')');
     const r=await fetch('http://127.0.0.1:11434/api/generate',{method:'POST',headers:{'Content-Type':'application/json'},signal,body:JSON.stringify({model:requestModel,stream:false,think:false,keep_alive:0,format:options.schema,options:{temperature:0,num_ctx,num_predict:attempt?Math.max(options.maxTokens,1800):options.maxTokens},prompt})});
     if(!r.ok)throw Error('Ollama HTTP '+r.status);
     const data=await r.json();call.response=data.response;call.doneReason=data.done_reason;call.generatedTokens=data.eval_count;call.finishedAt=new Date().toISOString();save();
     try{const parsed=JSON.parse(data.response);if(!parsed||typeof parsed!=='object'||Array.isArray(parsed))throw new SyntaxError('Model nesnesi geçersiz');console.log(i+'/5 '+options.stage+' tamamlandı');return parsed;}
     catch(e){if(!(e instanceof SyntaxError)||attempt)throw e;call.jsonRetry=true;save();}
    }
   }});
   row.decisionCorrect=row.result.supported===row.expectedSupported;
  }catch(e){row.error=e.message;}
  row.finishedAt=new Date().toISOString();save();console.log(i+'/5 sonuç: '+(row.error||('supported='+row.result.supported)));
 }
 report.finishedAt=new Date().toISOString();save();console.log('Pilot tamamlandı: '+output);
}
run().catch(e=>{report.error=e.message;save();console.error(e);process.exitCode=1;});
