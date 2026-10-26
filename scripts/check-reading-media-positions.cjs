const fs=require('node:fs'),assert=require('node:assert/strict'),ts=require('typescript');
for(const ext of ['.ts','.tsx'])require.extensions[ext]=(m,f)=>m._compile(ts.transpileModule(fs.readFileSync(f,'utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022,jsx:ts.JsxEmit.ReactJSX,esModuleInterop:true}}).outputText,f);
const React=require('react'),{renderToStaticMarkup}=require('react-dom/server');
const bank=require('../app/sinavlar/prepared-reading-texts.ts').preparedReadingTexts;
const {readingPassage,readingTextError}=require('../app/sinavlar/reading-bank.ts');
const Passage=require('../app/sinavlar/PassageIllustration.tsx').default;
let count=0;
for(const source of bank)for(const imagePosition of ['side','right','above','below'])for(const textColumns of [1,2]){
 const text=JSON.parse(JSON.stringify({...source,imagePosition,textColumns}));
 assert.equal(readingTextError(text),'');
 const passage=readingPassage(text,text.id);
 assert.equal(passage.textColumns,textColumns);assert.equal(passage.imagePosition,imagePosition);
 assert.ok(passage.image);
 const html=renderToStaticMarkup(React.createElement(Passage,{text:text.text,passage}));
 assert.ok(html.includes(`draft-passage-image-${imagePosition} draft-passage-columns-${textColumns}`));
 assert.ok(html.includes(passage.image.src));
 assert.equal(passage.text,source.text);
 count++;
}
assert.notEqual(readingTextError({...bank[0],imagePosition:'unrecognized'}),'');
assert.notEqual(readingTextError({...bank[0],textColumns:3}),'');
console.log(`PASS ${bank.length} texts × 4 image positions × 2 column settings = ${count} saved/rendered configurations; source text preserved, invalid settings rejected.`);
