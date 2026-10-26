const fs=require('node:fs'),assert=require('node:assert/strict'),ts=require('typescript');
for(const ext of ['.ts','.tsx'])require.extensions[ext]=(m,f)=>m._compile(ts.transpileModule(fs.readFileSync(f,'utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022,jsx:ts.JsxEmit.ReactJSX,esModuleInterop:true}}).outputText,f);
const {initialListeningItems,listeningSuggestions}=require('../app/sinavlar/listening-question-suggestions.ts');
const {validListeningDraft,listeningErrors,listeningPaper}=require('../app/sinavlar/listening-exam-model.ts');
const {preparationPayloadAllowed}=require('../app/api/hesap-ayar/key-policy.ts');
const bank=require('../app/sinavlar/prepared-reading-texts.ts').preparedReadingTexts;
const {shortQuestionPrompt}=require('../app/sinavlar/short-question-prompts.ts');
const React=require('react'),{renderToStaticMarkup}=require('react-dom/server'),Body=require('../app/sinavlar/QuestionBody.tsx').default;
const text=bank.find(t=>t.title==='Aslan ile Fare');
const draft={version:1,textId:text.id,title:text.title,transcript:text.text,source:text.source,grade:5,className:'5/D',date:'2026-10-26',year:'2026–2027',term:'1',number:'1',duration:20,items:initialListeningItems(text,'2026–2027')};
assert.ok(validListeningDraft(draft));assert.ok(preparationPayloadAllowed('listening-exam-v1',draft));assert.deepEqual(listeningErrors(draft),[]);
const exam=listeningPaper(draft);assert.equal(exam.questions.length,5);assert.equal(exam.questions.reduce((sum,q)=>sum+q.points,0),100);
for(const q of exam.questions){assert.ok(!q.sharedPassage&&!q.images&&!q.readingTextId);const student=renderToStaticMarkup(React.createElement(Body,{question:q,text:q.text,number:1,lines:3,blank:false,printAnswers:false}));assert.ok(!student.includes(text.text));assert.ok(!student.includes('Cevap:'));assert.equal([...q.rubric.matchAll(/: (\d+) puan/gu)].reduce((sum,m)=>sum+Number(m[1]),0),20);}
assert.ok(shortQuestionPrompt(exam.questions[4].text,'definition-words').includes('dinlediğiniz'));
for(const format of ['definition-words','word-meanings','puzzle-rows','puzzle-columns']){const changed=structuredClone(draft);changed.items[4].format=format;assert.deepEqual(listeningErrors(changed),[]);}
const tooFew=structuredClone(draft);tooFew.items[4].words=tooFew.items[4].words.slice(0,3);assert.ok(listeningErrors(tooFew).length);
const missing=structuredClone(draft);missing.items[0].answer='';assert.ok(listeningErrors(missing).length);
assert.equal(validListeningDraft({...draft,items:[]}),false);assert.equal(validListeningDraft({...draft,items:[null,...draft.items.slice(1)]}),false);
assert.equal(listeningSuggestions({...text,text:text.text+' Değişti.'},draft.year).content.length,0);
console.log('PASS listening: five questions/100 points, >=4 words, shared vocabulary layouts, source-version guard, no printed transcript/images/keys in student questions, validated preference payload.');
