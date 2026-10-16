const fs=require('fs'),assert=require('node:assert/strict');
const surface=require('../app/sinavlar/surface-meaning-reviews.json'),processData=require('../app/sinavlar/reading-process-question-data.json');
const row=(data,suffix,task)=>data.texts.find(t=>t.textId.endsWith(suffix)).records.find(r=>r.taskId==='reviewed-reading:'+task).drafts;
const goat=row(surface,'B002','T.O.5.6:a:1');assert.ok(goat.some(q=>q.question.includes('nerede otlamakta')&&q.question.includes('günün hangi')&&q.criteria.length===2));
const bee=row(surface,'B003','T.O.5.6:a:1');assert.ok(bee.some(q=>q.answer.includes('Kovana')&&q.answer.includes('peteğin')&&q.criteria.length===2));assert.ok(bee.some(q=>q.questionDirection==='context-to-event'));
assert.equal(row(surface,'B003','T.O.5.6:a:3')[0].criteria.length,2);
assert.equal(row(surface,'B001','T.O.5.6:b:1').length,1,'Tek tanıma zorunlu uzunluk veya aday kotası uygulanmaz.');
let inverses=0;for(const t of surface.texts)for(const r of t.records)for(const q of r.drafts){if(q.questionDirection==='context-to-event'){inverses++;assert.ok(r.taskId.endsWith(':a:1'));assert.ok(q.criteria.length>=2);}assert.ok(q.evidence.every(e=>t.sourceText.includes(e)));assert.equal(q.criteria.reduce((n,c)=>n+c.points,0),10);}
assert.equal(inverses,40);
for(const t of processData.texts){for(const suffix of ['T.O.5.1:b:2','T.O.5.3:a:3']){const drafts=row(processData,t.textId,suffix);assert.ok(drafts.length);assert.ok(drafts.every(q=>q.criteria.length===2));}}
assert.ok(row(processData,'O004','T.O.5.3:a:3').some(q=>q.question.includes('“sığ”')&&q.evidence.some(e=>e.includes('sığ bir tabağa'))));assert.ok(row(processData,'O006','T.O.5.3:a:3').some(q=>q.question.includes('“sona eriyordu” ifadesini')));
console.log('Tamamlayıcı bilgiler, 40 ters yer–zaman sorusu, kısa tanım istisnası, kaynak bağları ve ayrı puanlama doğrulandı.');

