const fs=require('node:fs'),assert=require('node:assert/strict'),Module=require('node:module'),ts=require('typescript');
for(const ext of ['.ts','.tsx'])require.extensions[ext]=(m,f)=>m._compile(ts.transpileModule(fs.readFileSync(f,'utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022,jsx:ts.JsxEmit.ReactJSX,esModuleInterop:true}}).outputText,f);
const root='../app/sinavlar/',data=require(root+'reviewed-writing-vocabulary-data.json');
const bank=require(root+'prepared-reading-texts.ts').preparedReadingTexts;
const {reviewedLiteracyQuestionReview:review,reviewedLiteracyQuestion:question}=require(root+'reviewed-literacy-questions.ts');
const {recordedReadingSelection}=require(root+'recorded-reading-drafts.ts');
const {readingQuestionMenu}=require(root+'reading-question-menu.ts');
const {approvedBlueprint}=require(root+'approved-literacy-catalog.ts');
const {questionErrors,emptyStore,candidates:eligible}=require(root+'model.ts');
const {compatibleReadingStimuli,selectCompatibleReadingQuestions}=require(root+'reading-stimulus-compatibility.ts');
const React=require('react'),{renderToStaticMarkup}=require('react-dom/server');
const Generator=require(root+'TextSkillQuestionGenerator.tsx').default;
const QuestionBody=require(root+'QuestionBody.tsx').default;
const load=Module._load,fetch=global.fetch;let network=0,models=0,calls=0,total=0,rendered=0;
Module._load=function(request,parent,isMain){const api=parent?.filename.replaceAll('\\','/').includes('/app/api/');if(api&&request==='../reading-bank-generation')return {requireReadingBankGeneration:async passage=>passage};if(api&&request==='../exam-preparation')return {requireExamPreparation:async()=>{}};if(/ollama/i.test(request)){models++;throw Error('Model blocked');}return load.call(this,request,parent,isMain);};
(async()=>{try{
 global.fetch=async()=>{network++;throw Error('Network blocked');};
 const handler=require('../app/api/metin-alt-beceriler/route.ts').POST;
 const call=async(passage,record)=>{const b=approvedBlueprint(record.taskId);calls++;const response=await handler(new Request('https://example.test/api/metin-alt-beceriler',{method:'POST',headers:{'content-type':'application/json',origin:'https://example.test'},body:JSON.stringify({passage,skillId:b.skillId,componentId:b.componentId,taskTemplateId:record.taskId,purpose:'reading-bank'})}));assert.equal(response.status,200);return response.json();};
 assert.equal(data.entries.length,66);
 for(const entry of data.entries){
  const passage=bank.find(t=>t.id===entry.textId);assert.ok(passage);assert.equal(passage.text,entry.sourceText);assert.equal(entry.records.length,2);
  const menu=readingQuestionMenu(passage),groups=[];
  for(const record of entry.records){
   const taskId=record.taskId,b=approvedBlueprint(taskId);assert.equal(record.teacherApproved,false);
   assert.equal(review(passage,taskId).status,'ready');
   assert.equal(review({...passage,title:'Kişisel başlık'},taskId).status,'ready');
   assert.equal(review({...passage,text:passage.text+'!'},taskId).status,'failed');
   assert.equal(review({...passage,grade:6},taskId).status,'failed');
   assert.equal(review({...passage,genre:passage.genre==='poem'?'story':'poem'},taskId).status,'failed');
   assert.equal(review({...passage,id:'new-source'},taskId).status,'pending');
   assert.equal(question(passage,taskId,'short-open').supported,false);
   const row=menu.find(r=>r.task.template.id===taskId);assert.equal(row.status,'ready');assert.equal(row.candidateCount,record.candidates.length);
   const result=await call(passage,record);assert.equal(result.items.length,record.candidates.length);assert.equal(result.item.questionType,'paragraph');
   const stale=await call({...passage,text:passage.text+'!'},record);assert.equal(stale.item.supported,false);assert.deepEqual(stale.items,[]);
   const selection=recordedReadingSelection({passage,year:'2026–2027',taskId,taskName:b.title,skillId:b.skillId,questionType:'paragraph',variationId:'standard'});assert.deepEqual(selection.issues,[]);assert.equal(selection.drafts.length,record.candidates.length);
   const html=renderToStaticMarkup(React.createElement(Generator,{passage,year:'2026–2027',store:emptyStore(),disabled:false,onPersist:()=>true,onBusyChange:()=>{},bankMode:true,questionScope:{outcome:'T.Y.5.13',skillIds:[b.skillId],taskTemplateIds:[taskId]}}));assert.equal((html.match(/data-reading-answer/g)||[]).length,record.candidates.length);rendered++;
   const selected=[];
   for(const {question:q} of selection.drafts){
    assert.deepEqual(questionErrors(q),[]);assert.equal(q.approved,false);assert.equal(q.outcome,'T.Y.5.13');assert.equal(q.questionType,'paragraph');
    assert.ok(html.includes(renderToStaticMarkup(q.text)));assert.ok(html.includes(renderToStaticMarkup(q.answer)));
    assert.ok(q.answer.includes('Örnek'));assert.ok(!/en az \d+|\d+ sözcük kullan/iu.test(q.text));
    const candidate=record.candidates.find(c=>q.id.includes(c.id));assert.ok(candidate);
    for(const span of candidate.evidence)assert.equal(passage.text.slice(span.start,span.end),span.quote);
    const student=renderToStaticMarkup(React.createElement(QuestionBody,{question:q,text:q.text,number:1,lines:6,blank:false,printAnswers:false}));assert.ok(!student.includes('Örnek paragraf:'));assert.ok(!student.includes('Örnek seçim:'));
    const teacher=renderToStaticMarkup(React.createElement(QuestionBody,{question:q,text:q.text,number:1,lines:6,blank:false,printAnswers:true}));assert.ok(teacher.includes(renderToStaticMarkup(q.answer)));
    assert.equal(eligible([q],{subject:'Türkçe',grade:5,program:'2026–2027',requirements:[{outcome:'T.Y.5.13',count:1}]},q.outcome).length,0);
    selected.push(q);total++;
   }
   groups.push(selected);
  }
  for(let i=0;i<groups[0].length;i++){assert.equal(compatibleReadingStimuli(groups[0][i],groups[1][i]),false);if(i>0)assert.equal(compatibleReadingStimuli(groups[0][0],groups[1][i]),true);}
  assert.equal(selectCompatibleReadingQuestions(groups.flat(),[{outcome:'T.Y.5.13',count:4}]).length,groups[0].length);
 }
 const first=data.entries[0],record=first.records[0],passage=bank[0];
 const version=data.catalogueVersion;data.catalogueVersion='stale';assert.equal(review(passage,record.taskId).status,'failed');data.catalogueVersion=version;
 const candidate=record.candidates[0],group=candidate.assessmentGroup;candidate.assessmentGroup='';assert.equal(review(passage,record.taskId).status,'failed');candidate.assessmentGroup=group;
 const span=candidate.evidence[0];span.end--;assert.equal(review(passage,record.taskId).status,'failed');span.end++;
 assert.equal(total,138);assert.equal(network,0);assert.equal(models,0);
 console.log(`PASS 66 sources, 69 independent writing contexts, ${total} alternative tasks, ${rendered} rendered menu selections, ${calls} real API handler requests; source/format/approval/repetition guards; no model/network calls.`);
 }finally{Module._load=load;global.fetch=fetch;}})().catch(e=>{console.error(e);process.exitCode=1;});
