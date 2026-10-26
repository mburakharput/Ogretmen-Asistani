const fs=require('node:fs'),crypto=require('node:crypto'),ts=require('typescript');
require.extensions['.ts']=(m,f)=>m._compile(ts.transpileModule(fs.readFileSync(f,'utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022,esModuleInterop:true}}).outputText,f);
const bank=require('../app/sinavlar/prepared-reading-texts.ts').preparedReadingTexts;
const plans=require('./writing-vocabulary-plans.cjs');
const locks=require('./writing-vocabulary-source-locks.json');
const catalogue=require('../app/sinavlar/approved-literacy-blueprints.json');
const entries=locks.map(({index,textId,sha256})=>{
 const source=bank.find(t=>t.id===textId),plan=plans[index];
 if(!source||!plan||crypto.createHash('sha256').update(source.text).digest('hex')!==sha256)throw Error('Source needs a fresh editorial review: '+textId);
 const contexts=[plan,...plan.alternatives||[]];
 const records=['a','b'].map(letter=>{
  const taskId=`approved-writing:2026-10-17:T.Y.5.13/${letter}/K01`;
  const b=catalogue.records.find(b=>b.id===taskId);
  if(!b?.ordinaryPaperQuestionEligible||!b.responseFormatIds.includes('paragraph'))throw Error('Blueprint changed');
  return {taskId,responseFormat:'paragraph',assessmentGroup:'writing-vocabulary',teacherApproved:false,status:'ready',reason:'Kaynakla bağlantılı yazma durumları, sözcük seçimi gerekçeleri ve örnek paragraflar ayrı incelendi. Örnek sözler öğrenciye verilmez; sabit sözcük sayısı veya tek doğru paragraf aranmaz.',candidates:contexts.map((context,n)=>({
   id:`context-${n+1}`,repeatGroup:`context-${n+1}`,assessmentGroup:`writing-vocabulary:context-${n+1}`,
   question:letter==='a'?`Metinden hareketle ${context.context} anlatacağınızı düşününüz. Kullanacağınız sözcük ve söz gruplarını seçiniz. Bunların anlatımınıza neden uygun olduğunu açıklayınız.`:context.questionB||`Metinden hareketle ${context.context} anlatan kısa bir paragraf yazınız.`,
   answer:letter==='a'?`Örnek seçim: ${context.words.join(', ')}. ${context.selection}\n\nBunlar örnektir. Öğrencinin aynı anlatım amacına uygun başka seçimleri ve açıklamaları da kabul edilir; belirli sözcükler veya sözcük sayısı zorunlu değildir.`:`Örnek paragraf: ${context.example}\n\nAynı anlatım amacını karşılayan farklı paragraflar kabul edilir. Bu örnek kaynakta geçen bir alıntı veya tek doğru cevap değildir.`,
   criteria:letter==='a'?[
    `Seçtiği sözcük ve söz gruplarının anlatmak istediği durumla anlamca uyumlu olması. Örnek seçimler: ${context.words.join(', ')}; bu sözleri aynen seçmek zorunlu değildir.`,
    'Seçtiği sözlerin anlatımda hangi düşünce, duygu, eylem veya niteliği karşılayacağını açıklaması. Yalnız sözcük listesi tam puan için yeterli değildir.'
   ]:[
    'Kullandığı sözcük ve söz gruplarını cümle içinde anlamlarına uygun kullanması; anlamı bozan seçimlerden kaçınması.',
    `Söz seçimlerinin soruda verilen anlatım amacına ve kurduğu bağlama uygun olması: ${context.context}.`,
    'Söz seçimlerinin anlatılan duygu, düşünce veya durumu belirginleştirmesi; ilgisiz ya da gereksiz sözlerle anlatımı zorlaştırmaması. Sıfat veya deyim sayısı başarı ölçütü değildir.'
   ],evidence:[{quote:source.text,start:0,end:source.text.length}]
  }))};
 });
 return {textId,sourceText:source.text,sourceGenre:source.genre,records};
});
if(entries.length!==66||Object.keys(plans).length!==66)throw Error('Editorial corpus changed');
const data={version:'reviewed-writing-vocabulary-v1-2026-10-18',catalogueVersion:catalogue.version,entries};
fs.writeFileSync('app/sinavlar/reviewed-writing-vocabulary-data.json',JSON.stringify(data,null,2)+'\n');
const lines=['# T.Y.5.13 — Sözcük seçimi ve yazıda kullanma','',`66 kaynak, ${entries.reduce((sum,e)=>sum+e.records[0].candidates.length,0)} yazma durumu, ${entries.reduce((sum,e)=>sum+e.records.reduce((n,r)=>n+r.candidates.length,0),0)} alternatif görev. Son onay öğretmene aittir.`,'','A ve B aynı yazma durumunun alternatifleridir; aynı sınavda birlikte seçilmez. Üç kaynakta iki farklı yazma durumu vardır. Örnek cevaplar öğrenciye gösterilmez. Sözcük anlam sorularındaki en az dört sözcük şartı, bu serbest yazma görevine bir kullanım kotası olarak aktarılmadı.',''];
for(const entry of entries){lines.push(`## ${bank.find(t=>t.id===entry.textId).title}`,'');for(const record of entry.records){lines.push(`### ${record.taskId}`,'');for(const c of record.candidates)lines.push(c.question,'',`**Örnek cevap:** ${c.answer}`,'',`**Ölçütler:** ${c.criteria.join(' / ')}`,'');}}
fs.writeFileSync('docs/TY513-sozcuk-secimi-yazida-kullanma-2026-10-18.md',lines.join('\n'));
console.log(`66 sources; ${entries.reduce((sum,e)=>sum+e.records[0].candidates.length,0)} distinct writing contexts; ${entries.reduce((sum,e)=>sum+e.records.reduce((n,r)=>n+r.candidates.length,0),0)} alternative tasks.`);
