// Disposable scenario preview. Does not write to an account or question pool.
const fs=require('node:fs'),assert=require('node:assert/strict'),ts=require('typescript');
for(const ext of ['.ts','.tsx'])require.extensions[ext]=(m,f)=>m._compile(ts.transpileModule(fs.readFileSync(f,'utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022,jsx:ts.JsxEmit.ReactJSX,esModuleInterop:true}}).outputText,f);
const bank=require('../app/sinavlar/prepared-reading-texts.ts').preparedReadingTexts;
const {recordedReadingSelection}=require('../app/sinavlar/recorded-reading-drafts.ts');
const {approvedBlueprint}=require('../app/sinavlar/approved-literacy-catalog.ts');
const {recordedReadingFormats}=require('../app/sinavlar/recorded-reading-questions.ts');
const {selectCompatibleReadingQuestions,compatibleReadingStimuli}=require('../app/sinavlar/reading-stimulus-compatibility.ts');
const {questionErrors}=require('../app/sinavlar/model.ts');
const requirements=[{outcome:'T.O.5.6',count:2},{outcome:'T.O.5.7',count:1},{outcome:'T.O.5.20',count:1},{outcome:'T.Y.5.13',count:1},{outcome:'T.Y.5.16',count:1}];
const shuffle=values=>values.map(value=>({value,key:Math.random()})).sort((a,b)=>a.key-b.key).map(x=>x.value);
function candidates(passage,suffix){const taskId=suffix.startsWith('T.Y.')?`approved-writing:2026-10-17:${suffix}`:`reviewed-reading:approved-2026-10-17:${suffix}`,b=approvedBlueprint(taskId);assert.ok(b);const result=recordedReadingSelection({passage,year:'2026–2027',taskId,taskName:b.title,skillId:b.skillId,questionType:recordedReadingFormats(taskId)[0],variationId:'standard'});assert.deepEqual(result.issues,[]);return result.drafts.map(d=>d.question);}
const sources=shuffle(bank.filter(t=>t.text.split(/\s+/).length<145));
let selected;
for(const source of sources){const direct=selectCompatibleReadingQuestions(shuffle(candidates(source,'T.O.5.6/b/K01').filter(q=>q.directTarget?.direction==='standard'&&q.answer.split(/\s+/).length>=4)),[requirements[0]]),words=candidates(source,'T.O.5.20/b/K04').filter(q=>q.layout?.kind==='definition-words'&&q.layout.entries.length>=4);if(direct.length===2&&words.length&&candidates(source,'T.O.5.20/b/K04').some(q=>q.layout?.kind==='puzzle-crossword')){selected={source,direct,word:shuffle(words)[0]};break;}}
assert.ok(selected);
const visuals=shuffle(bank.filter(t=>t.id!==selected.source.id)).flatMap(t=>candidates(t,'T.O.5.7/a/K01'));
const questions=[...selected.direct,visuals[0],selected.word,candidates(selected.source,'T.Y.5.13/b/K01')[0],shuffle(bank.filter(t=>t.id!==selected.source.id&&t.id!==visuals[0].readingTextId)).flatMap(t=>candidates(t,'T.Y.5.16/K01'))[0]].map((q,index)=>{
 const points=index<2?10:20,criteria=q.rubric.split('\n').map(line=>line.replace(/:\s*\d+(?:[.,]\d+)?\s*puan\s*$/u,''));
 return {...q,points,rubric:criteria.map((criterion,i)=>`${criterion}: ${Math.floor(points/criteria.length)+(i<points%criteria.length?1:0)} puan`).join('\n')};
});
assert.equal(questions.length,6);assert.equal(questions.reduce((n,q)=>n+q.points,0),100);assert.ok(questions[2].visualTarget);assert.ok(!questions[2].sharedPassage);
for(const q of questions){assert.deepEqual(questionErrors(q),[]);assert.equal(q.approved,false);}
for(let a=0;a<questions.length;a++)for(let b=a+1;b<questions.length;b++)assert.ok(compatibleReadingStimuli(questions[a],questions[b]));
const missing=requirements.map(r=>({...r,available:questions.filter(q=>q.outcome===r.outcome).length})).filter(r=>r.available<r.count);
assert.deepEqual(missing,[]);
const exam={id:'preview-scenario-1-20261018',title:'5. Sınıf Türkçe · Senaryo 1 · Deneme',classId:'5-d',date:'2026-10-30',year:'2026–2027',term:'1',number:'1',duration:40,questions,scenario:{id:'meb-2026-2027-turkce-5-1-1-1',title:'1. Dönem 1. Yazılı · Senaryo 1',source:'Kayıtlı MEB senaryosu · https://cdn.eba.gov.tr/yardimcikaynaklar/2026/09/KSDT/turkce2.xlsx',subject:'Türkçe',grade:5,program:'2026–2027',requirements},createdAt:new Date().toISOString()};
const puzzleQuestion=candidates(selected.source,'T.O.5.20/b/K04').find(q=>q.layout?.kind==='puzzle-rows');
assert.ok(puzzleQuestion);
const crosswordQuestion=candidates(selected.source,'T.O.5.20/b/K04').find(q=>q.layout?.kind==='puzzle-crossword');
assert.ok(crosswordQuestion);
fs.writeFileSync('app/sinavlar/scenario-paper-preview-data.json',JSON.stringify({exam,missing,puzzleQuestion,crosswordQuestion,sourceTitle:selected.source.title,complete:true},null,2));
console.log(JSON.stringify({selected:questions.length,required:6,source:selected.source.title,questions:questions.map(q=>({outcome:q.outcome,text:q.text,answer:q.answer,points:q.points})),missing},null,2));
