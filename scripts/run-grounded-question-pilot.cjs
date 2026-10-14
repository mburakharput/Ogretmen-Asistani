const fs=require('node:fs'),path=require('node:path');
const pack=require('../app/sinavlar/character-effect-corrected-records.json');
const output=path.join(__dirname,process.argv.includes('--short')?'../docs/short-grounded-question-pilot.json':'../docs/grounded-question-pilot.json');
// Ayrı deney: asistanın düzelttiği kayıtlarla yazım sınanır; öğretmen onayı verilmez.
const report={startedAt:new Date().toISOString(),model:'qwen3:4b',taskId:pack.taskId,teacherApproved:false,method:'Model yalnız soru yazar. Cevap, ölçütler ve dayanak asistanın düzelttiği ilişkiden sabit oluşturulur. Ana üretim akışına ve havuza aktarılmaz.',results:[]};
const save=()=>fs.writeFileSync(output,JSON.stringify(report,null,2)+'\n');
async function run(){
 for(const item of pack.records.filter(r=>r.record.decision==='candidate')){
  const relation=item.record;
  const row={caseId:item.caseId,title:item.title,sourceText:item.sourceText,relation,teacherApproved:false,
   lockedAnswer:`Davranış: ${relation.action}. Etki: ${relation.effect}.`,
   lockedCriteria:[{description:`${relation.actor} tarafından yapılan davranışı belirtir: ${relation.action}.`,points:5},{description:`Davranışı ${relation.affected} üzerindeki şu etkiyle ilişkilendirir: ${relation.effect}.`,points:5}],maxPoints:10};
  report.results.push(row);
  const prompt=`5. sınıf öğrencisi için kısa ve doğal tek soru yaz. Hedef davranış ile başka kişideki etkisini birlikte açıklamaktır. Tercih edilen yapı: "Metne göre [yapan] ne yapmış ve [etkilenen] nasıl etkilenmiştir?" Adları gerçek ilişkiden al. En fazla 18 sözcük kullan. Metnin cümlelerini, başlangıç durumunu, yapılan davranışı veya sonucu soruya kopyalama. Olayı özetleme; öğrenci bu bilgileri metinden bulacak. "Açıklayabilir misiniz?", "cevabını yaz" gibi ek ifadeler kullanma. Soruda yalnız yapan ve etkilenen kişiyi belirt; cevabı açığa çıkarma. İlişkiyi değiştirme veya yeni olay ekleme. Soru soru işaretiyle bitsin. Çıktı yalnız {"question":"..."} JSON olsun. Cevap ve puanlama yazma.\nKAYNAK METİN:\n${item.sourceText}\nSABİT İLİŞKİ:\n${JSON.stringify({actor:relation.actor,action:relation.action,affected:relation.affected,effect:relation.effect})}`;
  row.prompt=prompt;save();console.log(item.caseId+' başladı');
  try{
   const r=await fetch('http://127.0.0.1:11434/api/generate',{method:'POST',headers:{'Content-Type':'application/json'},signal:AbortSignal.timeout(180000),body:JSON.stringify({model:report.model,stream:false,think:false,keep_alive:'10m',options:{temperature:0,num_ctx:4096,num_predict:350},format:{type:'object',properties:{question:{type:'string'}},required:['question'],additionalProperties:false},prompt})});
   if(!r.ok)throw Error('Ollama HTTP '+r.status);
   const data=await r.json();row.rawResponse=data.response;
   const parsed=JSON.parse(data.response);
   if(typeof parsed.question!=='string'||!parsed.question.trim()||parsed.question.length>600)throw Error('Soru alanı geçersiz.');
   row.question=parsed.question.trim();row.endsWithQuestionMark=row.question.endsWith('?');
   row.elapsedSeconds=Number(data.total_duration||0)/1e9;
  }catch(e){row.error=e.message;}
  save();console.log(item.caseId+': '+(row.question||row.error));
 }
 report.finishedAt=new Date().toISOString();save();
}
run().catch(e=>{report.error=e.message;save();process.exitCode=1;console.error(e);});
