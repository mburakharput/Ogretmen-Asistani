const fs=require('node:fs'),path=require('node:path'),ts=require('typescript');
require.extensions['.ts']=(m,f)=>m._compile(ts.transpileModule(fs.readFileSync(f,'utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022,esModuleInterop:true}}).outputText,f);
const pack=require(process.argv.includes('--retest')?'../app/sinavlar/character-effect-retest.json':'../app/sinavlar/character-effect-evaluation.json');
const {sourceSentences,validateCharacterEffectEvidence,characterEffectExtractionPrompt}=require('../app/sinavlar/reading-evidence-records.ts');
const output=path.join(__dirname,process.argv.includes('--retest')?'../docs/character-effect-retest-results.json':'../docs/character-effect-extraction-results.json');
const report={startedAt:new Date().toISOString(),model:'qwen3:4b',datasetVersion:pack.version,taskId:pack.taskId,method:'Yalnız ilişki ve cümle kimliği çıkarma. Eski kurgu açıklaması ve soru örnekleri kullanılmaz; bir olumlu ve bir olumsuz kısa öğretim örneği verilir. 20 değerlendirme metni, ön etiketleri ve referansları bu öğretim örneklerinden ayrıdır. Beklenen kararlar/referanslar modele verilmez. İkinci model ve soru üretimi yok.',settings:{temperature:0,num_ctx:4096,num_predict:600,think:false,keep_alive:'10m'},labelsAreProvisional:true,teacherApproved:false,results:[]};
const schema={type:'object',properties:{decision:{type:'string',enum:['candidate','unsupported','review']},reason:{type:'string',maxLength:600},actor:{type:'string',maxLength:600},action:{type:'string',maxLength:600},affected:{type:'string',maxLength:600},effect:{type:'string',maxLength:600},sentenceIds:{type:'array',items:{type:'string'},maxItems:6}},required:['decision','reason','actor','action','affected','effect','sentenceIds'],additionalProperties:false};
const save=()=>fs.writeFileSync(output,JSON.stringify(report,null,2)+'\n');
async function run(){
 report.method='Güncel kişi–davranış–etki talimatı; olumlu, olumsuz ve belirsiz üç öğretim örneği. Yalnız ilişki çıkarma; beklenen karar ve referans modele gönderilmez. İkinci model ve soru üretimi yok. Tekrar kullanılan metinler yeni ölçme örneği sayılmaz.';
 save();
 for(const fixture of pack.cases){
  const text=fixture.sentences.join(' '),sentences=sourceSentences(text),prompt=characterEffectExtractionPrompt(sentences);
  const row={id:fixture.id,title:fixture.title,text,sentences,provisionalDecision:fixture.provisionalDecision,reference:fixture.reference,calls:[]};report.results.push(row);save();console.log(fixture.id+' '+fixture.title+' başladı');
  const start=Date.now();
  try{
   const signal=AbortSignal.timeout(180000);
   for(let attempt=0;attempt<2;attempt++){
    const call={attempt,prompt,startedAt:new Date().toISOString()};row.calls.push(call);save();
    const r=await fetch('http://127.0.0.1:11434/api/generate',{method:'POST',headers:{'Content-Type':'application/json'},signal,body:JSON.stringify({model:report.model,stream:false,think:false,keep_alive:'10m',format:schema,options:{temperature:0,num_ctx:4096,num_predict:attempt?1200:600},prompt})});
    if(!r.ok){call.httpError=(await r.text()).slice(0,600);save();throw Error('Ollama HTTP '+r.status);}
    const data=await r.json();Object.assign(call,{response:data.response,doneReason:data.done_reason,finishedAt:new Date().toISOString(),generatedTokens:data.eval_count,loadSeconds:Number(data.load_duration||0)/1e9,promptSeconds:Number(data.prompt_eval_duration||0)/1e9,generationSeconds:Number(data.eval_duration||0)/1e9});save();
    let parsed;
    try{parsed=JSON.parse(data.response);}catch(e){if(!(e instanceof SyntaxError)||attempt)throw e;call.jsonRetry=true;save();continue;}
    row.record=validateCharacterEffectEvidence(parsed,sentences);row.formatPassed=true;row.decisionMatchesProvisional=row.record.decision===fixture.provisionalDecision;
    row.evidence=row.record.sentenceIds.map(id=>sentences.find(s=>s.id===id));break;
   }
  }catch(e){row.error=e.message;}
  row.elapsedSeconds=Math.round((Date.now()-start)/100)/10;save();console.log(fixture.id+': '+(row.error||row.record.decision)+' ('+row.elapsedSeconds+'s)');
 }
 report.finishedAt=new Date().toISOString();report.summary={total:report.results.length,formatPassed:report.results.filter(r=>r.formatPassed).length,decisionMatchesProvisional:report.results.filter(r=>r.decisionMatchesProvisional).length,candidates:report.results.filter(r=>r.record?.decision==='candidate').length,unsupported:report.results.filter(r=>r.record?.decision==='unsupported').length,review:report.results.filter(r=>r.record?.decision==='review').length,errors:report.results.filter(r=>r.error).length};save();console.log(JSON.stringify(report.summary));
}
run().catch(e=>{report.error=e.message;save();console.error(e);process.exitCode=1;});
