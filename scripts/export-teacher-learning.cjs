const fs=require('node:fs');const path=require('node:path');const crypto=require('node:crypto');
const root=path.join(__dirname,'../local-learning');
const data=JSON.parse(fs.readFileSync(path.join(root,'teacher-examples.json'),'utf8'));
if(data.version!==1||!Array.isArray(data.examples))throw Error('Öğretmen veri biçimi geçersiz.');
const buckets={train:[],evaluation:[]};const seen=new Map();const groups=new Map();const ids=new Set();let pending=0;
for(const example of data.examples){
 if(example.supersededBy)continue;
 if(!example.id||ids.has(example.id))throw Error('Örnek kimliği boş veya yinelenmiş.');ids.add(example.id);
 if(!['train','evaluation'].includes(example.split)||typeof example.text!=='string'||!example.text.trim()||!example.sourceGroup)throw Error('Metin, kaynak grubu veya veri bölümü eksik.');
 const fingerprint=crypto.createHash('sha256').update(example.text.replace(/\s+/g,' ').trim()).digest('hex');
 for(const [map,key] of [[seen,fingerprint],[groups,example.sourceGroup]]){if(map.has(key)&&map.get(key)!==example.split)throw Error('Aynı kaynak eğitim ve değerlendirme bölümlerinde kullanılamaz.');map.set(key,example.split);}
 if(!example.review?.questionApproved||!example.review.answerApproved||!example.review.scoringApproved){pending++;continue;}
 if(example.supported&&!example.text.includes(example.evidence))throw Error('Onaylı örneğin dayanağı kaynakta yok.');
 buckets[example.split].push({id:example.id,input:{text:example.text,outcome:example.outcome,componentId:example.componentId,taskTitle:example.taskTitle,scope:example.scope},expected:{supported:example.supported,question:example.question,answer:example.answer,acceptedAnswers:example.acceptedAnswers||[],scoringNote:example.scoringNote||'',criteria:example.criteria,evidence:example.evidence},correction:{previousQuestion:example.rejectedQuestion,reason:example.correctionReason}});
}
for(const [name,rows] of Object.entries(buckets))fs.writeFileSync(path.join(root,`${name}.jsonl`),rows.map(row=>JSON.stringify(row)).join('\n')+(rows.length?'\n':''));
console.log(`Eğitim: ${buckets.train.length}; bağımsız değerlendirme: ${buckets.evaluation.length}; tam öğretmen onayı bekleyen: ${pending}. Model eğitimi yapılmadı.`);
