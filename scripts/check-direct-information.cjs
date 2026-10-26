const fs=require('node:fs'),assert=require('node:assert/strict'),ts=require('typescript');
for(const ext of ['.ts','.tsx'])require.extensions[ext]=(m,f)=>m._compile(ts.transpileModule(fs.readFileSync(f,'utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022,jsx:ts.JsxEmit.ReactJSX,esModuleInterop:true}}).outputText,f);
const root='../app/sinavlar/';
const {validateDirectAnalysis,directCandidate,currentDirectCandidates}=require(root+'direct-information-targets.ts');
const {directInformationReview,directInformationCandidates,directInformationQuestion}=require(root+'direct-information-review.ts');
const a=require(root+'direct-information-pilot.json');
const allPrepared=require(root+'prepared-reading-texts.ts').preparedReadingTexts;
const reviewedIds=[a.textId,...require(root+'direct-information-reviews.json').analyses.map(a=>a.textId)];
const preparedReadingTexts=allPrepared.filter(t=>reviewedIds.includes(t.id));
const text=preparedReadingTexts.find(t=>t.id===a.textId),version=a.catalogueVersion;
const task='reviewed-reading:approved-2026-10-17:T.O.5.6/b/K01',main=task.replace('K01','K02');
let count=0;function test(name,f){f();count++;console.log('PASS '+name);}
test('Actual bank source, ten independent targets, eleven direction candidates',()=>{assert.ok(text);assert.equal(validateDirectAnalysis(a,text,version),a);assert.equal(a.targets.length,10);const c=directInformationCandidates(text,task);assert.equal(c.length,11);assert.equal(new Set(c.map(x=>x.repeatGroup)).size,10);assert.equal(directInformationCandidates(text,main).length,0);});
test('Definition directions and precise source answer',()=>{const c=directInformationCandidates(text,task).filter(c=>c.targetId==='klorofil');assert.equal(c.length,2);assert.equal(c[0].answer,'klorofil');assert.equal(c[1].answer,'Yaprağa yeşil rengini veren madde');assert.equal(c[0].repeatGroup,c[1].repeatGroup);assert.ok(c.every(x=>!x.approved));});
test('Every source span, answer and scope is validated',()=>{for(const t of a.targets){assert.equal(text.text.slice(t.start,t.end),t.quote);assert.ok(t.quote.includes(t.answerQuote));}for(const change of [b=>b.targets[0].start++,b=>b.targets[0].end=99999,b=>b.targets[0].answerQuote='mavi',b=>b.targets[0].criteria=[5],b=>b.targets.push(b.targets[0]),b=>b.coverage.instruction.checked=false,b=>b.coverage.definition.reason=null,b=>b.catalogueVersion='old']){const b=structuredClone(a);change(b);assert.throws(()=>validateDirectAnalysis(b,text,version));}});
test('Changed source, unknown source and changed grade close generation; title edits survive',()=>{assert.equal(directInformationReview({...text,text:text.text+'!'}).analysis,null);assert.equal(directInformationReview({...text,id:'new'}).analysis,null);assert.equal(directInformationReview({...text,grade:6}).analysis,null);assert.ok(directInformationReview({...text,title:'Kendi başlığım'}).analysis);assert.equal(directInformationQuestion({...text,text:'new'},task).supported,false);});
test('Only definitions accept two directions; invalid directions rejected',()=>{assert.throws(()=>directCandidate(a,'renkler','concept-to-explanation'));assert.throws(()=>directCandidate(a,'klorofil','wrong'));});
test('Failure remains distinct from no targets',()=>{const b=structuredClone(a);b.status='analysis-failed';b.targets=[];b.coverage.definition.checked=false;assert.equal(validateDirectAnalysis(b,text,version).status,'analysis-failed');assert.deepEqual(currentDirectCandidates(b,text,version),[]);b.status='no-targets';assert.throws(()=>validateDirectAnalysis(b,text,version));b.coverage.definition.checked=true;assert.equal(validateDirectAnalysis(b,text,version).status,'no-targets');});
test('Explicit main idea routes to K02 only',()=>{const b=structuredClone(a);b.targets=[{...b.targets[0],kind:'explicit-main-idea'}];assert.equal(directCandidate(b,b.targets[0].id).taskId,main);});
const {readingQuestionMenu}=require(root+'reading-question-menu.ts');
test('Menu readiness depends on current source targets',()=>{const rows=readingQuestionMenu(text);assert.equal(rows.find(r=>r.task.template.id===task).candidateCount,10);assert.equal(rows.find(r=>r.task.template.id===main).status,'unsupported');const stale=readingQuestionMenu({...text,text:text.text+'!'}).find(r=>r.task.template.id===task);assert.equal(stale.status,'failed');assert.equal(stale.canPrepare,false);assert.equal(readingQuestionMenu({...text,id:'unknown'}).find(r=>r.task.template.id===task).status,'pending');});
const {recordedReadingSelection}=require(root+'recorded-reading-drafts.ts');const {questionErrors,emptyStore,examErrors}=require(root+'model.ts');
const preview=recordedReadingSelection({passage:text,year:'2026–2027',taskId:task,taskName:'Doğrudan bilgi',skillId:'reviewed-reading-skill:T.O.5.6/b',questionType:'short-open',variationId:'standard'});
test('Candidates integrate with question pool and correct official outcome',()=>{assert.deepEqual(preview.issues,[]);assert.equal(preview.drafts.length,11);for(const d of preview.drafts){assert.equal(d.question.outcome,'T.O.5.6');assert.equal(d.question.approved,false);assert.deepEqual(questionErrors(d.question),[]);assert.ok(d.question.directTarget);}});
const {compatibleReadingStimuli,selectCompatibleReadingQuestions}=require(root+'reading-stimulus-compatibility.ts');
test('Both manual and random exam selection reject opposite directions of same concept',()=>{const c=preview.drafts.map(d=>d.question).filter(q=>q.directTarget.targetId==='klorofil');assert.equal(compatibleReadingStimuli(...c),false);assert.equal(selectCompatibleReadingQuestions(c,[{outcome:'T.O.5.6',count:2}]).length,1);assert.equal(compatibleReadingStimuli(c[0],preview.drafts[0].question),true);const questions=c.map(q=>({...q,approved:true,points:50}));const scenario={id:'s',title:'S',source:'test',subject:'Türkçe',grade:5,program:'2026–2027',requirements:[{outcome:'T.O.5.6',count:2}]};assert.ok(examErrors(questions,scenario).some(e=>e.includes('tekrar')));assert.equal(JSON.parse(JSON.stringify(c[0])).directTarget.repeatGroup,c[0].directTarget.repeatGroup);});
const React=require('react'),{renderToStaticMarkup}=require('react-dom/server');const Generator=require(root+'TextSkillQuestionGenerator.tsx').default;
test('Rendered menu shows all selected blueprint questions and answers without target selectors',()=>{const html=renderToStaticMarkup(React.createElement(Generator,{passage:text,year:'2026–2027',store:emptyStore(),disabled:false,onPersist:()=>true,onBusyChange:()=>{},bankMode:true,questionScope:{outcome:'T.O.5.6',skillIds:['reviewed-reading-skill:T.O.5.6/b'],taskTemplateIds:[task,main]}}));assert.ok(!html.includes('Sorulacak bilgi'));assert.ok(!html.includes('Soru yönü'));assert.ok(html.includes('11 soru'));assert.equal((html.match(/data-reading-answer/g)||[]).length,11);for(const candidate of directInformationCandidates(text,task)){assert.ok(html.includes(renderToStaticMarkup(candidate.question)));assert.ok(html.includes(renderToStaticMarkup(candidate.answer)));}assert.ok(html.includes('Açıklamadan kavramı bul'));assert.ok(html.includes('Kavramın açıklamasını yaz'));assert.ok(!html.includes('Metinde açıkça belirtilen ana fikri belirleme'));assert.ok(!html.includes('>Kavramın açıklamasını yaz</option>'));});
const reviewed=require(root+'direct-information-reviews.json').analyses;
for(const [sourceId,expectedCount,mainCount=0,definitionCount=0] of [['maarif-local-text-v1-B002',6],['maarif-local-text-v1-B003',10],['maarif-local-text-v1-O001',11],['maarif-local-text-v1-O002',7],['maarif-local-text-v1-O003',8],['maarif-local-text-v1-O004',7],['maarif-local-text-v1-O005',8,1],['maarif-local-text-v1-O006',11],['maarif-local-text-v1-B004',8,0,1],['maarif-local-text-v1-B005',4,1],['maarif-local-text-v1-O007',9],['maarif-local-text-v1-O008',4],['maarif-local-text-v1-O009',9],['maarif-local-text-v1-O010',11]]){
 const passage=preparedReadingTexts.find(t=>t.id===sourceId),analysis=reviewed.find(a=>a.textId===sourceId);
 test(sourceId+' — complete source review and distinct information targets',()=>{
  assert.ok(passage);assert.ok(analysis);assert.equal(validateDirectAnalysis(analysis,passage,version),analysis);
  assert.equal(analysis.targets.length,expectedCount+mainCount-definitionCount);assert.ok(Object.values(analysis.coverage).every(c=>c.checked&&c.reason.trim()));
  assert.equal(new Set(analysis.targets.map(t=>t.id)).size,expectedCount+mainCount-definitionCount);
  const candidates=directInformationCandidates(passage,task);
  assert.equal(candidates.length,expectedCount);assert.equal(candidates.filter(c=>c.direction!=='standard').length,definitionCount*2);
  assert.equal(directInformationCandidates(passage,main).length,mainCount);
  for(const target of analysis.targets){assert.equal(passage.text.slice(target.start,target.end),target.quote);assert.ok(target.quote.includes(target.answerQuote));if(target.kind==='definition')assert.equal(directCandidate(analysis,target.id,'concept-to-explanation').answer,target.definition.explanation);else assert.throws(()=>directCandidate(analysis,target.id,'concept-to-explanation'));}
 });
 test(sourceId+' — ready menu, teacher drafts and source-specific selection',()=>{
  const rows=readingQuestionMenu(passage),ready=rows.find(r=>r.task.template.id===task);
  assert.equal(ready.status,'ready');assert.equal(ready.candidateCount,expectedCount-definitionCount);assert.equal(ready.canPrepare,true);
  assert.equal(rows.find(r=>r.task.template.id===main).status,mainCount?'ready':'unsupported');
  const result=recordedReadingSelection({passage,year:'2026–2027',taskId:task,taskName:'Doğrudan bilgi',skillId:'reviewed-reading-skill:T.O.5.6/b',questionType:'short-open',variationId:'standard'});
  assert.deepEqual(result.issues,[]);assert.equal(result.drafts.length,expectedCount);
  for(const draft of result.drafts){assert.deepEqual(questionErrors(draft.question),[]);assert.equal(draft.question.approved,false);assert.equal(draft.question.outcome,'T.O.5.6');assert.equal(draft.question.sharedPassage.text,passage.text);assert.equal(draft.question.readingTextId,sourceId);assert.equal(draft.question.directTarget.sourceText,passage.text);}
  const other=reviewed.find(a=>a.textId!==sourceId);
  const otherCandidate=directCandidate(other,other.targets[0].id);
  assert.equal(directInformationQuestion(passage,task,'short-open','standard',otherCandidate.id).supported,false);
  assert.equal(directInformationQuestion(passage,task,'short-open','standard',a.textId+':renkler:standard').supported,false);
 });
 test(sourceId+' — edited source closes candidates, custom title keeps them',()=>{
  assert.equal(directInformationReview({...passage,text:passage.text+'!'}).failed,true);
  assert.deepEqual(directInformationCandidates({...passage,text:passage.text+'!'},task),[]);
  assert.equal(directInformationCandidates({...passage,title:'Benim başlığım'},task).length,expectedCount);
  assert.equal(directInformationCandidates({...passage,grade:6},task).length,0);
 });
 test(sourceId+' — rendered menu shows all current blueprint questions and answers',()=>{
  const html=renderToStaticMarkup(React.createElement(Generator,{passage,year:'2026–2027',store:emptyStore(),disabled:false,onPersist:()=>true,onBusyChange:()=>{},bankMode:true,questionScope:{outcome:'T.O.5.6',skillIds:['reviewed-reading-skill:T.O.5.6/b'],taskTemplateIds:[task,main]}}));
  assert.ok(!html.includes('Sorulacak bilgi'));assert.ok(!html.includes('Soru yönü'));assert.ok(html.includes(expectedCount+' soru'));
  assert.equal((html.match(/data-reading-answer/g)||[]).length,expectedCount);
  for(const candidate of directInformationCandidates(passage,task)){assert.ok(html.includes(renderToStaticMarkup(candidate.question)));assert.ok(html.includes(renderToStaticMarkup(candidate.answer)));}
  assert.ok(!html.includes('>Kavramın açıklamasını yaz</option>'));
  assert.equal(html.includes('Metinde açıkça belirtilen ana fikri belirleme'),!!mainCount);
  assert.ok(!html.includes('Sonbaharda görülen yaprakların renklerini yazınız.'));
 });
}
test('Distinct reviewed texts preserve their own question and repeat identities',()=>{
 const ids=preparedReadingTexts.filter(t=>[a.textId,...reviewed.map(r=>r.textId)].includes(t.id));
 const all=ids.flatMap(t=>directInformationCandidates(t,task));
 assert.equal(all.length,450);assert.equal(new Set(all.map(c=>c.id)).size,450);assert.equal(new Set(all.map(c=>c.repeatGroup)).size,446);
});
test('An unavailable blueprint never displays another blueprint question list',()=>{
 const html=renderToStaticMarkup(React.createElement(Generator,{passage:text,year:'2026–2027',store:emptyStore(),disabled:false,onPersist:()=>true,onBusyChange:()=>{},bankMode:true,questionScope:{outcome:'T.O.5.6',skillIds:['reviewed-reading-skill:T.O.5.6/b'],taskTemplateIds:[main]}}));
 assert.equal((html.match(/data-reading-answer/g)||[]).length,0);assert.ok(!html.includes('Sonbaharda görülen yaprakların renklerini yazınız.'));
});
test('Fable character thoughts and stated contest rule retain their exact scope',()=>{
 const lion=reviewed.find(a=>a.textId==='maarif-local-text-v1-O001'),wind=reviewed.find(a=>a.textId==='maarif-local-text-v1-O003');
 const plea=lion.targets.find(t=>t.id==='farenin-sozleri');
 assert.equal(plea.kind,'explicit-thought');assert.ok(plea.answerQuote.includes('Belki'));assert.ok(plea.criteria.some(c=>c.includes('olasılığı')));
 assert.equal(lion.targets.find(t=>t.id==='aslanin-ilk-tepkisi').kind,'explicit-thought');
 assert.equal(wind.targets.find(t=>t.id==='gucluluk-iddiasi').kind,'explicit-thought');
 const rule=wind.targets.find(t=>t.id==='yaris-kosulu');assert.equal(rule.kind,'instruction');assert.ok(rule.answerQuote.includes('pelerinini çıkartırsa'));assert.equal(directCandidate(wind,rule.id).taskId,task);
 for(const id of ['maarif-local-text-v1-O001','maarif-local-text-v1-O002','maarif-local-text-v1-O003']){
  const analysis=reviewed.find(a=>a.textId===id);
  assert.ok(!analysis.targets.some(t=>['definition','explicit-message','explicit-main-idea'].includes(t.kind)));
  assert.ok(!analysis.targets.some(t=>/ana fik|ana düşün|ders çık|verilmek istenen|verdiği mesaj/i.test(t.question)));
 }
});
test('An actual explicit main idea appears only in its own blueprint with both parts of the message',()=>{
 const passage=preparedReadingTexts.find(t=>t.id==='maarif-local-text-v1-O005'),analysis=reviewed.find(a=>a.textId===passage.id);
 const candidates=directInformationCandidates(passage,main);assert.equal(candidates.length,1);
 assert.ok(candidates[0].answer.includes('Birlikte durursanız'));assert.ok(candidates[0].answer.includes('Ayrılırsanız'));
 assert.equal(analysis.targets.filter(t=>t.answerQuote===candidates[0].answer).length,1);
 assert.ok(!directInformationCandidates(passage,task).some(c=>c.repeatGroup===candidates[0].repeatGroup));
 const result=recordedReadingSelection({passage,year:'2026–2027',taskId:main,taskName:'Açık ana fikir',skillId:'reviewed-reading-skill:T.O.5.6/b',questionType:'short-open',variationId:'standard'});
 assert.deepEqual(result.issues,[]);assert.equal(result.drafts.length,1);assert.deepEqual(questionErrors(result.drafts[0].question),[]);assert.equal(result.drafts[0].question.approved,false);
 const html=renderToStaticMarkup(React.createElement(Generator,{passage,year:'2026–2027',store:emptyStore(),disabled:false,onPersist:()=>true,onBusyChange:()=>{},bankMode:true,questionScope:{outcome:'T.O.5.6',skillIds:['reviewed-reading-skill:T.O.5.6/b'],taskTemplateIds:[main]}}));
 assert.equal((html.match(/data-reading-answer/g)||[]).length,1);assert.ok(html.includes(renderToStaticMarkup(candidates[0].question)));assert.ok(html.includes(renderToStaticMarkup(candidates[0].answer)));
 assert.ok(!html.includes('Baba, oğullarının hangi davranışına üzülüyordu?'));
});
test('Pot rules ask only stated operating conditions, never missing magic words',()=>{
 const a=reviewed.find(r=>r.textId==='maarif-local-text-v1-O006');
 assert.equal(a.targets.filter(t=>t.kind==='instruction').length,2);
 assert.ok(a.coverage.instruction.reason.includes('tam metni verilmediği'));
 assert.ok(a.targets.filter(t=>t.kind==='instruction').every(t=>!t.question.includes('hangi sözleri')&&!t.answerQuote.includes('Piş tencere')));
 assert.ok(!a.targets.some(t=>['definition','explicit-message','explicit-main-idea'].includes(t.kind)));
});
test('All current bank texts keep unique candidate identities across both blueprints',()=>{
 const texts=preparedReadingTexts.filter(t=>[a.textId,...reviewed.map(r=>r.textId)].includes(t.id));assert.equal(texts.length,61);
 const all=texts.flatMap(t=>[...directInformationCandidates(t,task),...directInformationCandidates(t,main)]);
 assert.equal(all.length,455);assert.equal(new Set(all.map(c=>c.id)).size,455);assert.equal(new Set(all.map(c=>c.repeatGroup)).size,451);
});
test('A second real definition keeps two directions and one exam repeat group',()=>{
 const passage=preparedReadingTexts.find(t=>t.id==='maarif-local-text-v1-B004');
 const candidates=directInformationCandidates(passage,task).filter(c=>c.targetId==='enzim-tanimi');assert.equal(candidates.length,2);
 assert.equal(candidates[0].answer,'Enzim');assert.equal(candidates[1].answer,'kimyasal tepkimeleri hızlandıran bir protein');assert.equal(candidates[0].repeatGroup,candidates[1].repeatGroup);
 const result=recordedReadingSelection({passage,year:'2026–2027',taskId:task,taskName:'Doğrudan bilgi',skillId:'reviewed-reading-skill:T.O.5.6/b',questionType:'short-open',variationId:'standard'});
 const questions=result.drafts.map(d=>d.question).filter(q=>q.directTarget.targetId==='enzim-tanimi');assert.equal(questions.length,2);assert.equal(compatibleReadingStimuli(...questions),false);
});
test('Beak main idea is source stated, unique and separate from the function examples',()=>{
 const passage=preparedReadingTexts.find(t=>t.id==='maarif-local-text-v1-B005');
 const c=directInformationCandidates(passage,main);assert.equal(c.length,1);assert.equal(c[0].answer,'Gaganın biçimi, kuşun hangi besinlere ulaşabileceğini de etkiler.');
 assert.ok(!directInformationCandidates(passage,task).some(x=>x.targetId===c[0].targetId));
 const html=renderToStaticMarkup(React.createElement(Generator,{passage,year:'2026–2027',store:emptyStore(),disabled:false,onPersist:()=>true,onBusyChange:()=>{},bankMode:true,questionScope:{outcome:'T.O.5.6',skillIds:['reviewed-reading-skill:T.O.5.6/b'],taskTemplateIds:[main]}}));
 assert.equal((html.match(/data-reading-answer/g)||[]).length,1);assert.ok(html.includes(renderToStaticMarkup(c[0].answer)));
});
test('Race thoughts remain literal; no unstated moral or exact winning margin is added',()=>{
 const a=reviewed.find(a=>a.textId==='maarif-local-text-v1-O007');assert.equal(a.targets.filter(t=>t.kind==='explicit-thought').length,2);
 assert.ok(!a.targets.some(t=>['definition','explicit-message','explicit-main-idea','instruction'].includes(t.kind)));
 assert.ok(a.targets.find(t=>t.id==='uyku-dusuncesi').answerQuote.includes('uyuyacak vakti'));
 assert.ok(a.targets.find(t=>t.id==='bitisteki-durum').answerQuote.includes('çoktan bitirmiş'));
});
test('Pot birth and death remain attributed claims, not narrator facts or an inferred moral',()=>{
 const a=reviewed.find(r=>r.textId==='maarif-local-text-v1-O009');
 for(const id of ['dogurma-iddiasi','olum-iddiasi','hocanin-son-cevabi'])assert.equal(a.targets.find(t=>t.id===id).kind,'explicit-thought');
 assert.ok(a.targets.find(t=>t.id==='dogurma-iddiasi').question.includes('Hoca'));
 assert.ok(a.targets.find(t=>t.id==='olum-iddiasi').question.includes('Hoca'));
 assert.ok(a.targets.find(t=>t.id==='hocanin-son-cevabi').criteria.some(c=>c.includes('hatırlattığını')));
 assert.ok(!a.targets.some(t=>/neden inan|neden kabul|açgözl|kaç gün/i.test(t.question)));
});
test('Fence subjective assertions and apparent reluctance do not become facts about real feelings',()=>{
 const a=reviewed.find(r=>r.textId==='maarif-local-text-v1-O010');const claim=a.targets.find(t=>t.id==='tomun-sozu');
 assert.equal(claim.kind,'explicit-thought');assert.ok(claim.question.includes('Tom'));
 const acceptance=a.targets.find(t=>t.id==='tomun-kabulu');assert.ok(acceptance.answerQuote.includes('görünerek'));assert.ok(acceptance.criteria.some(c=>c.includes('gerçekten')));
 for(const id of ['maarif-local-text-v1-O008','maarif-local-text-v1-O009','maarif-local-text-v1-O010']){
  const a=reviewed.find(r=>r.textId===id);assert.ok(!a.targets.some(t=>['definition','explicit-message','explicit-main-idea','instruction'].includes(t.kind)));
 }
});
test('The full 61-text bank is covered once, with no missing or extra source',()=>{
 const all=[a,...reviewed];assert.equal(preparedReadingTexts.length,61);assert.equal(all.length,61);
 assert.deepEqual([...all.map(r=>r.textId)].sort(),[...preparedReadingTexts.map(t=>t.id)].sort());
 assert.equal(new Set(all.map(r=>r.textId)).size,61);
 const targets=all.flatMap(r=>r.targets);assert.equal(targets.length,451);assert.equal(targets.filter(t=>t.kind==='definition').length,4);assert.equal(targets.filter(t=>t.kind==='explicit-main-idea').length,5);
});
for(const passage of preparedReadingTexts){
 test(passage.title+' — full-bank grounding, scope, display, source guards and teacher approval',()=>{
  const analysis=[a,...reviewed].find(r=>r.textId===passage.id);assert.ok(analysis);
  validateDirectAnalysis(analysis,passage,version);
  assert.ok(Object.values(analysis.coverage).every(c=>c.checked&&c.reason.trim()));
  const options=readingQuestionMenu(passage);
  for(const taskId of [task,main]){
   const expected=analysis.targets.filter(t=>(t.kind==='explicit-main-idea'?main:task)===taskId);
   const variants=expected.length+expected.filter(t=>t.kind==='definition').length;
   const menu=options.find(o=>o.task.template.id===taskId);assert.equal(menu.status,expected.length?'ready':'unsupported');assert.equal(menu.canPrepare,!!expected.length);
   const result=recordedReadingSelection({passage,year:'2026–2027',taskId,taskName:'Seçilen kurgu',skillId:'reviewed-reading-skill:T.O.5.6/b',questionType:'short-open',variationId:'standard'});
   assert.deepEqual(result.issues,[]);assert.equal(result.drafts.length,variants);
   for(const {question:q} of result.drafts){assert.deepEqual(questionErrors(q),[]);assert.equal(q.approved,false);assert.equal(q.sharedPassage.text,passage.text);assert.equal(q.directTarget.sourceText,passage.text);assert.ok(passage.text.includes(q.directTarget.evidence));assert.ok(q.rubric.includes('puan'));assert.equal(q.taskTemplateIds[0],taskId);}
   const html=renderToStaticMarkup(React.createElement(Generator,{passage,year:'2026–2027',store:emptyStore(),disabled:false,onPersist:()=>true,onBusyChange:()=>{},bankMode:true,questionScope:{outcome:'T.O.5.6',skillIds:['reviewed-reading-skill:T.O.5.6/b'],taskTemplateIds:[taskId]}}));
   assert.equal((html.match(/data-reading-answer/g)||[]).length,variants);
   for(const {question:q} of result.drafts){assert.ok(html.includes(renderToStaticMarkup(q.text)));assert.ok(html.includes(renderToStaticMarkup(q.answer)));}
   assert.ok(!html.includes('Sorulacak bilgi'));
   assert.equal(directInformationCandidates({...passage,text:passage.text+'!'},taskId).length,0);
   assert.equal(directInformationCandidates({...passage,id:'new-'+passage.id},taskId).length,0);
   assert.equal(directInformationCandidates({...passage,title:'Kişisel başlığım'},taskId).length,variants);
  }
 });
}
test('Every definition has reviewed natural question directions and answer-specific criteria',()=>{
 for(const analysis of [a,...reviewed])for(const t of analysis.targets.filter(t=>t.kind==='definition')){
  assert.ok(t.definition.questionFromExplanation);assert.ok(t.definition.questionFromConcept);
  const x=directCandidate(analysis,t.id,'explanation-to-concept'),y=directCandidate(analysis,t.id,'concept-to-explanation');
  assert.equal(x.question,t.definition.questionFromExplanation);assert.equal(y.question,t.definition.questionFromConcept);assert.equal(x.repeatGroup,y.repeatGroup);assert.ok(x.criteria[0].includes(t.definition.concept));assert.ok(y.criteria[0].includes(t.definition.explanation));
  const bad=structuredClone(analysis);bad.targets.find(v=>v.id===t.id).definition.questionFromConcept='';assert.throws(()=>validateDirectAnalysis(bad,{id:analysis.textId,text:analysis.sourceText},version));
 }
});
test('Published questions contain no unresolved placeholders or empty answer keys',()=>{
 for(const passage of preparedReadingTexts)for(const c of [...directInformationCandidates(passage,task),...directInformationCandidates(passage,main)]){
  assert.ok(c.question.trim()&&c.answer.trim());assert.ok(!/\[(?:metin|kişi|yapan|etkilenen)|\{(?:metin|cevap|kişi)/i.test(c.question));assert.ok(c.criteria.length);assert.ok(c.evidence.includes(c.answer)||c.direction==='concept-to-explanation');
 }
});
console.log(count+' direct information integration checks passed.');
