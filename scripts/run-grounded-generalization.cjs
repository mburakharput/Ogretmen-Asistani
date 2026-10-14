const fs=require('node:fs'),path=require('node:path'),ts=require('typescript');
require.extensions['.ts']=(m,f)=>m._compile(ts.transpileModule(fs.readFileSync(f,'utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022,esModuleInterop:true}}).outputText,f);
const {groundedCharacterEffectSchema,groundedCharacterEffectPrompt,groundedCharacterEffectItems}=require('../app/sinavlar/grounded-character-effect.ts');
const bank=require('../app/sinavlar/prepared-reading-text-data.json');
const ids=['maarif-local-folktale-v1-O003','maarif-local-folktale-v1-O002','maarif-local-text-v1-O009','maarif-local-text-v1-B001'];
const report={startedAt:new Date().toISOString(),model:'qwen3:4b',teacherApproved:false,method:'Kayıtlı metne özel bağlantılar kullanılmadı. Genel kaynak alıntısı şemasıyla davranış–etki çıkarıldı. Hazır soru kalıpları aynı kodla kuruldu. Alıntı kontrolü nedensellik doğruluğunu kanıtlamaz.',results:[]};
const file=path.join(__dirname,'../docs/grounded-generalization-results.json'),save=()=>fs.writeFileSync(file,JSON.stringify(report,null,2)+'\n');
(async()=>{for(const id of ids){const source=bank.find(t=>t.id===id);const row={id,title:source.title,text:source.text,prompt:groundedCharacterEffectPrompt(source.text)};report.results.push(row);save();console.log(source.title+' başladı');try{
 const response=await fetch('http://127.0.0.1:11434/api/generate',{method:'POST',headers:{'Content-Type':'application/json'},signal:AbortSignal.timeout(180000),body:JSON.stringify({model:report.model,stream:false,think:false,format:groundedCharacterEffectSchema,keep_alive:'10m',options:{temperature:0,num_ctx:4096,num_predict:1800},prompt:row.prompt})});
 if(!response.ok)throw Error('HTTP '+response.status+': '+(await response.text()));
 const data=await response.json();row.rawResponse=data.response;row.elapsedSeconds=Number(data.total_duration)/1e9;
 row.extraction=JSON.parse(data.response);row.prepared=groundedCharacterEffectItems(row.extraction,source.text,'behavior-and-effect');
 console.log(JSON.stringify(row.prepared));
 }catch(e){row.error=e.message;console.log(row.error);}save();}report.finishedAt=new Date().toISOString();save();})().catch(e=>{report.error=e.message;save();console.error(e);process.exitCode=1;});
