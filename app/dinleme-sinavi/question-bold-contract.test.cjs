'use strict';
const {test}=require('node:test');
const assert=require('node:assert/strict');
const {readFileSync}=require('node:fs');
const {resolve}=require('node:path');
const base=resolve(__dirname,'../..');
const read=p=>readFileSync(resolve(base,p),'utf8');
test('question editor has independent accessible checkbox per question',()=>{
 const source=read('app/dinleme-sinavi/page.tsx');
 assert.match(source,/checked=\{item\.questionBold === true\}/);
 assert.match(source,/onChange=\{e=>setItems\(current=>current\.map\(q=>q\.id===item\.id/);
 assert.match(source,/Soru cümlesini kâğıtta kalın yaz/);
});
test('draft supports optional boolean without changing older drafts',()=>{
 const draft=read('app/dinleme-sinavi/listening-draft.ts');
 assert.match(draft,/q\.questionBold === undefined \|\| typeof q\.questionBold === "boolean"/);
 assert.match(read('app/dinleme-sinavi/listening-questions.ts'),/questionBold\?: boolean/);
});
test('transfer preserves selected bold preference and default normal',()=>{
 const source=read('app/dinleme-sinavi/listening-transfer.ts');
 assert.match(source,/q\.questionBold === true \? \{questionBold:true\} : \{\}/);
 const model=read('app/sinavlar/model.ts');
 assert.match(model,/questionBold\?: boolean/);
});
test('printed output bolds question stem only, keeps points separate',()=>{
 const body=read('app/sinavlar/QuestionBody.tsx');
 assert.match(body,/listening && question\.questionBold === true \? "draft-question-stem-bold"/);
 assert.match(body,/draft-question-points/);
 assert.match(read('app/sinavlar/exam-paper.css'),/\.draft-listening-single \.draft-question-stem-bold \{ font-weight: 700; \}/);
});
