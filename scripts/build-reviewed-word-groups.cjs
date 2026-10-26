const fs=require('node:fs'),assert=require('node:assert/strict'),crypto=require('node:crypto'),ts=require('typescript');
require.extensions['.ts']=(m,f)=>m._compile(ts.transpileModule(fs.readFileSync(f,'utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022,esModuleInterop:true}}).outputText,f);
const bank=require('../app/sinavlar/prepared-reading-texts.ts').preparedReadingTexts;
const sources=[require('../app/sinavlar/direct-information-pilot.json'),...require('../app/sinavlar/direct-information-reviews.json').analyses];
const poems=require('../app/sinavlar/hece-poetry-texts.json');
const build=require('./vocabulary-group-drafts.cjs');
const entries=bank.map(t=>{
 const poem=poems.find(p=>p.id===t.id);
 if(poem)assert.equal(crypto.createHash('sha256').update(t.text).digest('hex'),poem.poetryReview.sha256,'Unreviewed poetry source');
 else assert.equal(sources.find(s=>s.textId===t.id)?.sourceText,t.text,'Unreviewed source');
 const key=t.id.startsWith('maarif-local-history-')?'H'+t.id.slice(-3):t.id.startsWith('maarif-local-folktale-')?'F'+t.id.slice(-3):t.id.startsWith('maarif-')?t.id.split('-').at(-1):t.id;
 const group=build({t,key,assert,hash:s=>crypto.createHash('sha256').update(s).digest('hex')});
 const candidates=group.records.flatMap(r=>r.drafts.map(d=>{
  assert.ok(d.vocabularyWords.length>=4);
  return {id:d.id,repeatGroup:'word-inventory',wordTargets:d.vocabularyWords,question:d.question,answer:d.answer+'\n'+d.acceptedAlternatives.join(' '),criteria:d.criteria.map(c=>c.criterion),maxPoints:d.maxPoints,layout:d.layout,evidence:d.evidence.map(quote=>{const start=t.text.indexOf(quote);assert.ok(start>=0);return {quote,start,end:start+quote.length};})};
 }));
 return {textId:t.id,sourceText:t.text,sourceVocabulary:[...t.preparationNotes.vocabulary],records:[{taskId:'reviewed-reading:approved-2026-10-17:T.O.5.20/b/K04',responseFormat:'short-open',assessmentGroup:'whole-word-inventory',teacherApproved:false,status:candidates.length?'ready':'unsupported',reason:candidates.length?'Söz varlığı listesindeki bütün sözcükler gerçek kullanımlarıyla doğrulandı. Dört veya daha fazla sözcüklük satırlı çalışmalar ve yerleşimi doğrulanan bulmacalar hazır; aynı listenin alternatifleri birlikte sınava alınmaz.':'Dört uygun sözcük bulunmadığı için bu biçim açılmaz.',candidates}]};
});
fs.writeFileSync('app/sinavlar/reviewed-word-group-data.json',JSON.stringify({version:'reviewed-word-groups-v2-2026-10-17',catalogueVersion:sources[0].catalogueVersion,entries},null,2)+'\n');
console.log({sources:entries.length,candidates:entries.reduce((n,e)=>n+e.records[0].candidates.length,0),words:entries.reduce((n,e)=>n+e.sourceVocabulary.length,0)});
