const fs=require('node:fs'),assert=require('node:assert/strict'),ts=require('typescript');
require.extensions['.ts']=(m,f)=>m._compile(ts.transpileModule(fs.readFileSync(f,'utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022,esModuleInterop:true}}).outputText,f);
const {examReadingLanguage}=require('../app/sinavlar/exam-reading-language.ts');
for(const text of ['Cahit Arf hangi alanda çalışmıştır?','İstanbul’a ne zaman gitmiştir?','Rüzgâr yolcuyu nasıl etkilemiştir?','Yolcu pelerinini neden çıkarmış?']){
 for(const position of ['above','below','side',undefined])assert.equal(examReadingLanguage(text,position),text);
}
assert.equal(examReadingLanguage('Metne göre Cahit Arf hangi alanda çalışmıştır?','above'),'Yukarıdaki metne göre Cahit Arf hangi alanda çalışmıştır?');
assert.equal(examReadingLanguage('Yukarıdaki metne göre ne olmuştur?','side'),'Yandaki metne göre ne olmuştur?');
console.log('PASS complete questions preserve proper-name capitalization; existing spatial references follow the layout.');
