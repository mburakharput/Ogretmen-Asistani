'use strict';
const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const base=path.resolve(__dirname,'../../../..');
const read=p=>fs.readFileSync(path.join(base,p),'utf8');
test('3. adımda tarih dönem ve sınav numarası girilir, oturumda saklanır',()=>{
 const src=read('app/dinleme-sinavi/kagit/ListeningPaperStudio.tsx');
 assert.match(src,/type="date"/);assert.match(src,/Sınav numarası/);assert.match(src,/Dönem/);
 assert.match(src,/validExamDate\(examDate\)/);
 assert.match(src,/JSON\.stringify\(\{classId:chosen,classIds:selected,template,personal,qr,oneSide,examDate,term,examNumber\}\)/);
});
test('bütün seçilen sınıfların sınav kâğıdına tarih ve dönem taşınır',()=>{
 const src=read('app/dinleme-sinavi/kagit/onizleme/ListeningFinalPreview.tsx');
 assert.match(src,/date:options\.examDate,term:options\.term,number:options\.examNumber/);
 assert.doesNotMatch(src,/const now=new Date\(\)/);
});
test('bireysel ve sınıf bazlı otomatik PDF dosyaları A4 yaklaşık 300 DPI hazırlanır',()=>{
 for(const f of ['app/sinavlar/ExamPrintFlow.tsx','app/dinleme-sinavi/kagit/onizleme/ListeningClassExports.tsx']){
  const src=read(f);assert.match(src,/pixelRatio:\s*300\s*\/\s*96/);
  assert.match(src,/pdf\.addImage\(png,\s*"PNG",\s*0,\s*0,\s*210,\s*297\)/);
 }
});

test('dinleme A4 ön izleme ve yazdırma ortak renk, etiket ve çizgi kurallarını kullanır',()=>{
 const css=read('app/sinavlar/exam-paper.css');
 const section=css.slice(css.indexOf('/* Listening exam A4: preview and browser print'));
 assert.match(section,/print-color-adjust:\s*exact/);
 assert.match(section,/\.draft-listening-single \.draft-listening-info \{/);
 assert.match(section,/\.draft-listening-single \.draft-question-label \{/);
 assert.match(section,/\.draft-listening-single \.draft-answer-line \{/);
 assert.match(section,/border-bottom:\s*0\s*!important/);
 assert.match(section,/\.draft-answer-line > \.draft-answer-rule/);
 const body=read('app/sinavlar/QuestionBody.tsx');
 assert.match(body,/className="draft-answer-rule"/);
 assert.match(body,/strokeDasharray="0\.6 2\.0"/);
 assert.match(body,/vectorEffect="non-scaling-stroke"/);
 assert.match(section,/@media print[\s\S]*\.draft-listening-single \.draft-paper[\s\S]*overflow:\s*hidden/);
 const page=read('app/dinleme-sinavi/kagit/onizleme/ListeningFinalPreview.tsx');
 assert.match(page,/ExamPrintFlow/);
});
