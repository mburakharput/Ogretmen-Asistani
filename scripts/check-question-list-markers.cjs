const fs=require('node:fs'),ts=require('typescript'),assert=require('node:assert/strict');
for(const ext of ['.ts','.tsx'])require.extensions[ext]=(m,f)=>m._compile(ts.transpileModule(fs.readFileSync(f,'utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022,jsx:ts.JsxEmit.ReactJSX,esModuleInterop:true}}).outputText,f);
const React=require('react'),{renderToStaticMarkup}=require('react-dom/server');
const Body=require('../app/sinavlar/QuestionBody.tsx').default;
const {questionGivens}=require('../app/sinavlar/question-givens.ts');
const data=require('../app/sinavlar/scenario-paper-preview-data.json');
const render=(q,answers=false)=>renderToStaticMarkup(React.createElement(Body,{question:q,text:q.text,number:3,lines:6,blank:false,printAnswers:answers}));
const words=data.exam.questions.find(q=>q.layout?.kind==='definition-words');
const html=render(words);assert.ok(html.includes('Soru 3'));assert.equal((html.match(/aria-hidden="true">• /gu)||[]).length,words.layout.entries.length);
for(const q of [data.puzzleQuestion,data.crosswordQuestion]){
 const student=render(q);assert.ok(student.includes('1)'));assert.ok(!student.includes('A)'));
 assert.ok(student.includes('>1</th>')||student.includes('>1</small>'));
 assert.ok(render(q,true).includes('1)'));
}
assert.deepEqual(questionGivens('Bilgileri inceleyiniz.\n1. İlk bilgi\n2. İkinci bilgi'),{instruction:'Bilgileri inceleyiniz.',givens:['İlk bilgi','İkinci bilgi']});
const source='1921. yılda geçen olayları anlatınız.\nMetindeki sayı 3.5 olarak verilmiştir.';assert.equal(questionGivens(source).instruction,source);
const plain={...words,layout:undefined,text:'Bilgileri inceleyiniz.\n1. İlk bilgi\n2. İkinci bilgi'};
assert.equal((render(plain).match(/<li>/gu)||[]).length,2);assert.ok(!render(plain).includes('1. İlk bilgi'));
console.log('PASS bullet lists, retained question numbers, numbered puzzle grids/clues/keys, safe numbered-list parsing.');
