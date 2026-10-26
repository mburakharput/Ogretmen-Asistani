const fs=require('node:fs'),assert=require('node:assert/strict'),Module=require('node:module'),ts=require('typescript');
for(const ext of ['.ts','.tsx'])require.extensions[ext]=(m,f)=>m._compile(ts.transpileModule(fs.readFileSync(f,'utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022,jsx:ts.JsxEmit.ReactJSX,esModuleInterop:true}}).outputText,f);
const root='../app/sinavlar/',data=require(root+'reviewed-writing-conventions-data.json');
const bank=require(root+'prepared-reading-texts.ts').preparedReadingTexts;
const {reviewedLiteracyQuestionReview:review,reviewedLiteracyQuestion:question}=require(root+'reviewed-literacy-questions.ts');
const {recordedReadingSelection}=require(root+'recorded-reading-drafts.ts');
const {readingQuestionMenu}=require(root+'reading-question-menu.ts');
const {approvedBlueprint}=require(root+'approved-literacy-catalog.ts');
const {questionErrors,emptyStore,candidates:eligible}=require(root+'model.ts');
const {compatibleReadingStimuli}=require(root+'reading-stimulus-compatibility.ts');
const {questionMatchesScope}=require(root+'exam-question-scope.ts');
const {recommendAnswerArea}=require(root+'answer-area-recommendation.ts');
const React=require('react'),{renderToStaticMarkup}=require('react-dom/server'),Generator=require(root+'TextSkillQuestionGenerator.tsx').default,QuestionBody=require(root+'QuestionBody.tsx').default;
const originalLoad=Module._load,originalFetch=global.fetch;let network=0,models=0,calls=0,total=0,rendered=0,dialogs=0,lists=0,numberTasks=0;
Module._load=function(request,parent,isMain){const api=parent?.filename.replaceAll('\\','/').includes('/app/api/');if(api&&request==='../reading-bank-generation')return {requireReadingBankGeneration:async passage=>passage};if(api&&request==='../exam-preparation')return {requireExamPreparation:async()=>{}};if(/ollama/i.test(request)){models++;throw Error('Model blocked');}return originalLoad.call(this,request,parent,isMain);};
(async()=>{try{
 global.fetch=async()=>{network++;throw Error('Network blocked');};
 const handler=require('../app/api/metin-alt-beceriler/route.ts').POST;
 const call=async(passage,taskId)=>{const b=approvedBlueprint(taskId);calls++;const response=await handler(new Request('https://example.test/api/metin-alt-beceriler',{method:'POST',headers:{'content-type':'application/json',origin:'https://example.test'},body:JSON.stringify({passage,skillId:b.skillId,componentId:b.componentId.startsWith('outcome:')?b.outcomeCode:b.componentId,taskTemplateId:taskId,purpose:'reading-bank'})}));assert.equal(response.status,200);return response.json();};
 assert.equal(data.entries.length,66);
 for(const entry of data.entries){
  const passage=bank.find(t=>t.id===entry.textId);assert.ok(passage);assert.equal(passage.text,entry.sourceText);assert.equal(entry.records.length,2);
  const menu=readingQuestionMenu(passage),sourceQuestions=[];
  for(const record of entry.records){
   const taskId=record.taskId,b=approvedBlueprint(taskId);assert.equal(b.componentId,'outcome:T.Y.5.16');assert.equal(record.teacherApproved,false);
   if(record.status==='unsupported'){assert.equal(review(passage,taskId).status,'unsupported');assert.equal(record.candidates.length,0);continue;}
   assert.equal(review(passage,taskId).status,'ready');assert.equal(review({...passage,title:'Kişisel başlık'},taskId).status,'ready');
   assert.equal(review({...passage,text:passage.text+'!'},taskId).status,'failed');assert.equal(review({...passage,grade:6},taskId).status,'failed');
   assert.equal(review({...passage,genre:passage.genre==='poem'?'story':'poem'},taskId).status,'failed');assert.equal(review({...passage,id:'new-source'},taskId).status,'pending');
   assert.equal(question(passage,taskId,'short-open').supported,false);assert.equal(question(passage,taskId,'paragraph','unknown').supported,false);
   const row=menu.find(r=>r.task.template.id===taskId);assert.equal(row.status,'ready');assert.equal(row.candidateCount,record.candidates.length);
   const result=await call(passage,taskId);assert.equal(result.items.length,record.candidates.length);assert.equal(result.item.questionType,'paragraph');
   const stale=await call({...passage,text:passage.text+'!'},taskId);assert.equal(stale.item.supported,false);assert.deepEqual(stale.items,[]);
   const selection=recordedReadingSelection({passage,year:'2026–2027',taskId,taskName:b.title,skillId:b.skillId,questionType:'paragraph',variationId:'standard'});assert.deepEqual(selection.issues,[]);assert.equal(selection.drafts.length,record.candidates.length);
   const html=renderToStaticMarkup(React.createElement(Generator,{passage,year:'2026–2027',store:emptyStore(),disabled:false,onPersist:()=>true,onBusyChange:()=>{},bankMode:true,questionScope:{outcome:'T.Y.5.16',skillIds:[b.skillId],taskTemplateIds:[taskId]}}));assert.equal((html.match(/data-reading-answer/g)||[]).length,record.candidates.length);rendered++;
   for(const {question:q} of selection.drafts){
    assert.deepEqual(questionErrors(q),[]);assert.equal(q.approved,false);assert.equal(q.outcome,'T.Y.5.16');assert.equal(q.questionType,'paragraph');
    assert.ok(html.includes(renderToStaticMarkup(q.text)));assert.ok(html.includes(renderToStaticMarkup(q.answer)));
    assert.ok(questionMatchesScope(q,[{outcome:q.outcome,componentId:b.componentId,skillId:b.skillId,taskId,questionType:q.questionType,answerType:q.expectedAnswerFormat}]));
    const candidate=record.candidates.find(c=>q.id.includes(c.id));assert.ok(candidate);for(const span of candidate.evidence)assert.equal(passage.text.slice(span.start,span.end),span.quote);
    const target=candidate.writingTargets;
    if(target.kind==='punctuation-restoration'){
     const packet=q.punctuationTarget;assert.ok(packet);assert.equal(q.sharedPassage,undefined);
     assert.equal(packet.original,passage.text.slice(packet.start,packet.end));
     assert.ok(q.text.includes(packet.masked));assert.ok(q.answer.includes(packet.original));
     assert.ok(!compatibleReadingStimuli(q,{...q,punctuationTarget:undefined,sharedPassage:{id:passage.id,text:passage.text}}));
     assert.ok(questionErrors({...q,punctuationTarget:{...packet,masked:packet.masked+'x'}}).length);
     assert.ok(questionErrors({...q,text:q.text+'x'}).length);
     if(packet.mode==='fill'){assert.equal((packet.masked.match(/\(   \)/g)||[]).length,packet.holes.length);lists++;}else{assert.ok(!/[.,:;’'!?]/u.test(packet.masked));dialogs++;}
    }
    else{
     assert.equal(target.kind,'spelling');assert.ok(target.rules.includes('sentence-capital'));
     assert.ok(target.names.length||target.numbers.length);
     for(const name of target.names)assert.ok(q.answer.includes(name));for(const number of target.numbers)assert.ok(q.answer.toLocaleLowerCase("tr").includes(number.toLocaleLowerCase("tr")),passage.title+": "+number);
     if(target.numbers.length)numberTasks++;
    }
    const student=renderToStaticMarkup(React.createElement(QuestionBody,{question:q,text:q.text,number:1,lines:6,blank:false,printAnswers:false}));assert.ok(!student.includes('Örnek paragraf:'));assert.ok(!student.includes('Örnek konuşma:'));
    if(q.punctuationTarget){assert.ok(!student.includes(renderToStaticMarkup(q.punctuationTarget.original)));const area=recommendAnswerArea(q);if(q.punctuationTarget.mode==='fill'){assert.equal(area.lines,0);assert.ok(!student.includes('class="draft-answer-line"'));}else assert.ok(area.lines>=5);}
    const teacher=renderToStaticMarkup(React.createElement(QuestionBody,{question:q,text:q.text,number:1,lines:6,blank:false,printAnswers:true}));assert.ok(teacher.includes(renderToStaticMarkup(q.answer)));
    const scenario={subject:'Türkçe',grade:5,program:'2026–2027',requirements:[{outcome:'T.Y.5.16',count:1}]};assert.equal(eligible([q],scenario,q.outcome).length,0);assert.equal(eligible([{...q,approved:true}],scenario,q.outcome).length,1);
    assert.equal(compatibleReadingStimuli(q,JSON.parse(JSON.stringify(q))),false);sourceQuestions.push(q);total++;
   }
  }
  if(passage.genre!=='poem')assert.equal(compatibleReadingStimuli(sourceQuestions[0],sourceQuestions.at(-1)),false);
  const conditional='approved-writing:2026-10-17:T.Y.5.16/K03';assert.equal(approvedBlueprint(conditional).ordinaryPaperQuestionEligible,false);
  const noConditional=await call(passage,conditional);assert.equal(noConditional.item.supported,false);assert.deepEqual(noConditional.items,[]);
 }
 const first=data.entries[0],record=first.records[0],passage=bank[0],candidate=record.candidates[0];
 const version=data.catalogueVersion;data.catalogueVersion='stale';assert.equal(review(passage,record.taskId).status,'failed');data.catalogueVersion=version;
 const span=candidate.evidence[0];span.end--;assert.equal(review(passage,record.taskId).status,'failed');span.end++;
 assert.equal(total,176);assert.equal(dialogs,55);assert.equal(lists,55);assert.equal(network,0);assert.equal(models,0);
 console.log(JSON.stringify({sources:66,questions:total,rewrite:dialogs,fill:lists,spelling:66,numberWriting:numberTasks,menuRenders:rendered,apiRequests:calls,conditionalTasksOpened:0,models,network}));
 }finally{Module._load=originalLoad;global.fetch=originalFetch;}})().catch(e=>{console.error(e);process.exitCode=1;});
