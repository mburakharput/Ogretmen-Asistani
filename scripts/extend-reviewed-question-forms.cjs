// Reviewed changes in presentation remain alternatives of the same target.
// A form is not a new blueprint or an independent achievement.
const fs=require('node:fs');
const plans=require('./reading-keyword-plans.cjs');
const file='app/sinavlar/reviewed-reading-keyword-data.json';
const data=JSON.parse(fs.readFileSync(file,'utf8'));
for(const [i,e]of data.entries.entries()){
 const r=e.records.find(r=>r.taskId.includes('T.O.5.15/b/'));
 r.candidates=r.candidates.filter(c=>c.id!=='provided-keywords');
 const base=r.candidates[0];
 r.candidates.push({...base,id:'provided-keywords',question:'Bu metin için seçilen aşağıdaki anahtar kelimelerin her biri metnin hangi önemli yönünü yansıtmaktadır? Açıklayınız.\n\n'+plans[i].map(p=>p[0]).join(' • '),answer:'Örnek açıklamalar:\n'+plans[i].map(p=>`• ${p[0]}: ${p[1]}`).join('\n')+'\n\nVerilen kelimelerin metinle bağını doğru açıklayan farklı anlatımlar kabul edilir.',criteria:[
  'Verilen her anahtar kelimeyi metnin önemli olay, bilgi veya duygusuyla doğru ilişkilendirme.',
  'Yalnız sözlük tanımı vermek yerine bu metindeki temsil işlevini açıklama. Örnek açıklamayı aynen yazmak zorunlu değildir; kelime seçimine ayrıca puan verilmez.'
 ]});
}
data.version='reviewed-reading-keywords-v2-2026-10-17';
fs.writeFileSync(file,JSON.stringify(data,null,2)+'\n');
console.log('61 learner-selected and 61 supplied-keyword explanation alternatives; selection task unchanged.');
