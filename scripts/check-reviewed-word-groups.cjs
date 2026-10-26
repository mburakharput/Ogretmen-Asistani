const fs=require('fs'),assert=require('node:assert/strict'),Module=require('node:module'),ts=require('typescript');
for(const ext of ['.ts','.tsx'])require.extensions[ext]=(m,f)=>m._compile(ts.transpileModule(fs.readFileSync(f,'utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022,jsx:ts.JsxEmit.ReactJSX,esModuleInterop:true}}).outputText,f);
const base='../app/sinavlar/',data=require(base+'reviewed-word-group-data.json'),bank=require(base+'prepared-reading-texts.ts').preparedReadingTexts;
const {reviewedLiteracyQuestionReview:review}=require(base+'reviewed-literacy-questions.ts');
const {recordedReadingSelection}=require(base+'recorded-reading-drafts.ts'),{readingQuestionMenu}=require(base+'reading-question-menu.ts');
const {questionErrors,emptyStore}=require(base+'model.ts'),{compatibleReadingStimuli,selectCompatibleReadingQuestions}=require(base+'reading-stimulus-compatibility.ts');
const React=require('react'),{renderToStaticMarkup}=require('react-dom/server'),Body=require(base+'QuestionBody.tsx').default,Generator=require(base+'TextSkillQuestionGenerator.tsx').default;
const {crossword,puzzleError}=require(base+'question-puzzle.ts');
let total=0,words=0,calls=0,network=0,models=0;const originalLoad=Module._load,originalFetch=global.fetch;
Module._load=function(request,parent,isMain){const api=parent?.filename.replaceAll('\\','/').includes('/app/api/');if(api&&request==='../reading-bank-generation')return {requireReadingBankGeneration:async passage=>passage};if(api&&request==='../exam-preparation')return {requireExamPreparation:async()=>{}};if(/ollama/i.test(request)){models++;throw Error('Model blocked');}return originalLoad.call(this,request,parent,isMain);};
(async()=>{try{
global.fetch=async()=>{network++;throw Error('Network blocked');};const handler=require('../app/api/metin-alt-beceriler/route.ts').POST;
assert.equal(data.entries.length,66);
for(const t of bank){const e=data.entries.find(e=>e.textId===t.id),r=e.records[0],task=r.taskId,skill='reviewed-reading-skill:T.O.5.20/b';assert.equal(e.sourceText,t.text);assert.deepEqual(e.sourceVocabulary,t.preparationNotes.vocabulary);words+=e.sourceVocabulary.length;
 assert.equal(review(t,task).status,'ready');assert.equal(review({...t,text:t.text+'!'},task).status,'failed');assert.equal(review({...t,grade:6},task).status,'failed');assert.equal(review({...t,title:'Kendi başlığım'},task).status,'ready');assert.equal(review({...t,id:'new'},task).status,'pending');assert.equal(review({...t,preparationNotes:{...t.preparationNotes,vocabulary:[]}},task).status,'failed');
 const menu=readingQuestionMenu(t).find(m=>m.task.template.id===task);assert.equal(menu.canPrepare,true);assert.equal(menu.candidateCount,r.candidates.length);
 const selection=recordedReadingSelection({passage:t,year:'2026–2027',taskId:task,taskName:'Sözcük anlamları',skillId:skill,questionType:'short-open',variationId:'standard'});assert.deepEqual(selection.issues,[]);assert.equal(selection.drafts.length,r.candidates.length);
 const seen=new Map();
 for(const c of r.candidates){const set=seen.get(c.layout.kind)||new Set();c.wordTargets.forEach(w=>set.add(w.word));seen.set(c.layout.kind,set);assert.ok(c.wordTargets.length>=4);assert.equal(c.maxPoints,c.wordTargets.length*2);if(c.layout.puzzle){assert.equal(puzzleError(c.layout.puzzle),'');if(c.layout.kind==='puzzle-crossword')assert.ok(crossword(c.layout.puzzle));}}
 for(const kind of ['word-meanings','definition-words','puzzle-rows','puzzle-columns'])assert.deepEqual([...seen.get(kind)].sort(),[...e.sourceVocabulary].sort());
 for(const d of selection.drafts){const q=d.question;assert.deepEqual(questionErrors(q),[]);assert.equal(q.approved,false);assert.ok(q.points>=8);assert.equal(q.outcome,'T.O.5.20');const html=renderToStaticMarkup(React.createElement(Body,{question:q,text:q.text,number:1,lines:10,blank:true,printAnswers:false}));assert.ok(html.includes(q.layout.prompt));assert.equal(compatibleReadingStimuli(q,JSON.parse(JSON.stringify(q))),false);total++;}
 assert.equal(selectCompatibleReadingQuestions(selection.drafts.map(d=>d.question),[{outcome:'T.O.5.20',count:5}]).length,1);
 const html=renderToStaticMarkup(React.createElement(Generator,{passage:t,year:'2026–2027',store:emptyStore(),disabled:false,onPersist:()=>true,onBusyChange:()=>{},bankMode:true,questionScope:{outcome:'T.O.5.20',skillIds:[skill],taskTemplateIds:[task]}}));assert.equal((html.match(/data-reading-answer/g)||[]).length,r.candidates.length);
 calls++;const response=await handler(new Request('https://example.test/api/metin-alt-beceriler',{method:'POST',headers:{'content-type':'application/json',origin:'https://example.test'},body:JSON.stringify({passage:t,skillId:skill,componentId:'T.O.5.20/b',taskTemplateId:task,purpose:'reading-bank'})}));assert.equal(response.status,200);const api=await response.json();assert.equal(api.items.length,r.candidates.length);assert.ok(api.items.every(i=>i.supported&&i.layout&&i.maxPoints>=8));
}
const e=data.entries[0],r=e.records[0],c=r.candidates[0],old=c.wordTargets;c.wordTargets=old.slice(0,3);assert.equal(review(bank[0],r.taskId).status,'failed');c.wordTargets=old;
const p=r.candidates.find(c=>c.layout.puzzle),answer=p.layout.puzzle[0].answer;p.layout.puzzle[0].answer='UYDURMA';assert.equal(review(bank[0],r.taskId).status,'failed');p.layout.puzzle[0].answer=answer;
const {variationLayout}=require(base+'question-variations.ts');
const targets=old.slice(0,4).map(w=>({clue:w.word,answer:w.meaning,evidence:c.evidence.find(s=>s.quote.includes(w.surface)).quote}));
assert.throws(()=>variationLayout('word-meanings',targets.slice(0,3),'Anlamları yazınız.',bank[0].text));
assert.throws(()=>variationLayout('word-meanings',[targets[0],targets[0],targets[1],targets[2]],'Anlamları yazınız.',bank[0].text));
assert.equal(variationLayout('word-meanings',targets,'Anlamları yazınız.',bank[0].text).entries.length,4);
assert.equal(words,388);assert.equal(total,590);assert.equal(network,0);assert.equal(models,0);console.log({sources:66,words,candidates:total,apiRequests:calls,network,models});
}finally{Module._load=originalLoad;global.fetch=originalFetch;}})().catch(e=>{console.error(e);process.exitCode=1;});
