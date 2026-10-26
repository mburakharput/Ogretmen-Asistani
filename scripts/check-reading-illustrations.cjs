const fs=require('node:fs'),assert=require('node:assert/strict'),ts=require('typescript');
for(const ext of ['.ts','.tsx'])require.extensions[ext]=(m,f)=>m._compile(ts.transpileModule(fs.readFileSync(f,'utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022,jsx:ts.JsxEmit.ReactJSX,esModuleInterop:true}}).outputText,f);
const {readingPassage}=require('../app/sinavlar/reading-bank.ts');
const {readingIllustration}=require('../app/sinavlar/reading-illustrations.ts');
const {validQuestionImage}=require('../app/sinavlar/question-layout.ts');
const supplemental=require('../app/sinavlar/supplemental-illustration-sources.json');
const bank=[...require('../app/sinavlar/prepared-reading-texts.ts').preparedReadingTexts,...supplemental];
const data=require('../app/sinavlar/reading-illustration-data.json');
const React=require('react'),{renderToStaticMarkup}=require('react-dom/server');
const Illustration=require('../app/sinavlar/PassageIllustration.tsx').default;
for(const entry of data.entries){
 const text=bank.find(t=>t.id===entry.textId);assert.ok(text);assert.equal(entry.sourceText,text.text);
 assert.equal(entry.visualQuestionsReviewed,true);assert.equal(validQuestionImage(entry.image),true);
 assert.ok(fs.existsSync('public'+entry.image.src));
 assert.equal(readingPassage(text,text.id).image.src,entry.image.src);
 assert.equal(readingPassage({...text,title:'Kişisel başlığım'},text.id).image.src,entry.image.src);
 assert.equal(readingIllustration({...text,text:text.text+' Değişti.'}),undefined);
 assert.equal(readingIllustration({...text,grade:6}),undefined);
 if(supplemental.some(source=>source.id===entry.textId))assert.ok(readingIllustration({...text,id:'personal'}));
 else assert.equal(readingIllustration({...text,id:'personal'}),undefined);
 const personal={id:'mine',src:'data:image/png;base64,AAAA',width:20,height:20,name:'Kendi resmim'};
 assert.equal(readingPassage({...text,image:personal},text.id).image,personal);
 assert.equal(validQuestionImage({...entry.image,src:'https://example.com/image.webp'}),false);
 assert.equal(validQuestionImage({...entry.image,src:'/reading-illustrations/unknown.webp'}),false);
 assert.equal(validQuestionImage({...entry.image,width:9}),false);
 const html=renderToStaticMarkup(React.createElement(Illustration,{text:text.text,passage:readingPassage(text,text.id)}));
 assert.ok(html.includes(entry.image.src));assert.ok(html.includes('width:100%'));
}
console.log(`${data.entries.length} source-checked illustrations: bank, paper, personal-image precedence and path validation passed.`);
