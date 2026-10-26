const fs=require('node:fs'),assert=require('node:assert/strict'),ts=require('typescript');
for(const ext of ['.ts','.tsx'])require.extensions[ext]=(m,f)=>m._compile(ts.transpileModule(fs.readFileSync(f,'utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022,jsx:ts.JsxEmit.ReactJSX,esModuleInterop:true}}).outputText,f);
require.extensions['.css']=()=>{};
const React=require('react'),{renderToStaticMarkup}=require('react-dom/server');
const ExamPaper=require('../app/sinavlar/ExamPaper.tsx').default;
const Illustration=require('../app/sinavlar/PassageIllustration.tsx').default;
const {readingPassage}=require('../app/sinavlar/reading-bank.ts');
const {recordedReadingSelection}=require('../app/sinavlar/recorded-reading-drafts.ts');
const bank=require('../app/sinavlar/prepared-reading-texts.ts').preparedReadingTexts;
const text=bank.find(t=>t.id==='maarif-local-text-v1-O003');
const taskId='reviewed-reading:approved-2026-10-17:T.O.5.6/b/K01';
const questions=recordedReadingSelection({passage:text,year:'2026–2027',taskId,taskName:'Doğrudan bilgi',skillId:'reviewed-reading-skill:T.O.5.6/b',questionType:'short-open',variationId:'standard'}).drafts.slice(0,2).map(d=>d.question);
assert.equal(questions.length,2);
for(const smartLayout of [false,true])for(const count of [1,2]){
 const exam={id:'illustration-layout-preview',title:'Yerleşim denemesi',classId:'5-d',date:'2026-10-18',year:'2026–2027',term:'1',number:'1',duration:40,questions:questions.slice(0,count),scenario:{id:'preview',title:'Yerleşim denemesi — MEB sınavı değildir',subject:'Türkçe',grade:5,program:'2026–2027',requirements:[{outcome:'T.O.5.6',count}]},createdAt:new Date().toISOString()};
 const html=renderToStaticMarkup(React.createElement(ExamPaper,{exam,school:'Yerleşim denemesi',className:'5/D',students:[],personal:false,printAnswers:false,passagePosition:'side',answerLines:2,controls:false,smartLayout}));
 assert.equal((html.match(/class="draft-passage draft-passage-illustrated draft-passage-image-side draft-passage-columns-2"/g)||[]).length,1);
 assert.ok(!html.includes('draft-smart-plan-block draft-smart-passage-side-layout'));
 assert.ok(!html.includes('class="draft-group draft-side-group"'));
 assert.ok(html.includes('width:100%'));
 for(const q of exam.questions)assert.ok(html.includes(`data-question-id="${q.id}"`));
}
const css=fs.readFileSync('app/sinavlar/exam-paper.css','utf8');
assert.ok(css.includes('.draft-passage-image-side {grid-template-columns:repeat(2,minmax(0,1fr));}'));
const passage=renderToStaticMarkup(React.createElement(Illustration,{text:text.text,passage:readingPassage(text,text.id)}));
const questionsHtml=questions.map((q,i)=>`<p style="margin:5mm 0 2mm"><b>${i+1}. ${q.text}</b></p><div style="height:10mm;border-bottom:1px dotted #aaa"></div>`).join('');
fs.mkdirSync('public/onizlemeler',{recursive:true});
fs.writeFileSync('public/onizlemeler/esit-sutun-metin-gorsel.html',`<!doctype html><html lang="tr"><meta charset="utf-8"><title>Eşit iki sütun — metin ve görsel</title><style>${css}\nbody{background:#e9edf3;margin:20px}.demo{box-sizing:border-box;width:210mm;min-height:297mm;padding:15mm;background:white;margin:auto;font:11pt/1.4 Arial;color:#111}.demo h1{font-size:16pt;border-bottom:1px solid;padding-bottom:5mm}.demo .draft-passage{padding:0;border:0}.demo .draft-text{white-space:pre-wrap}.demo small{font:10pt Arial;color:#526070}@page{size:A4;margin:0}@media print{body{margin:0}.demo{margin:0}}</style><section class="demo"><small>YERLEŞİM DENEMESİ · TAMAMLANMIŞ SINAV DEĞİLDİR</small><h1>Rüzgâr ile Güneş</h1>${passage}<p style="font-size:10pt;margin-top:6mm">Yukarıdaki metne göre soruları cevaplayınız.</p>${questionsHtml}</section></html>`);
console.log('PASS single/shared passage, regular/smart paper: equal image/text columns, questions below. A4 preview written.');
