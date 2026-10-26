const fs=require('node:fs'),path=require('node:path'),sharp=require('sharp'),ts=require('typescript');
require.extensions['.ts']=(m,f)=>m._compile(ts.transpileModule(fs.readFileSync(f,'utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,esModuleInterop:true}}).outputText,f);
const bank=require('../app/sinavlar/prepared-reading-texts.ts').preparedReadingTexts;
const generated='C:/Users/MBH/.codex/generated_images/01a13741-c542-79e2-8956-f180bf74399d';
const plans=[
 ['maarif-local-text-v1-O003','ruzgar-ile-gunes','exec-9f7b0f26-0bfe-4724-ac11-4d9f64003cd9.png','Rüzgârlı yolda pelerinine sarılan yolcu; gökyüzünde güneş.'],
 ['maarif-local-literature-v2-N001','karinca-ile-guvercin','exec-6559a4c3-8dc4-4394-85b7-264edb4a8a6f.png','Irmağa düşen karıncaya yaprak uzatan güvercin.'],
 ['maarif-local-text-v1-B001','yapraklarin-sakli-renkleri','exec-ba290eec-26f7-405e-8a7a-0b64fc8bec5e.png','Dalda ve yerde yeşil, sarı, turuncu ve kırmızı sonbahar yaprakları.']
];
(async()=>{
 const cataloguePath=path.resolve(__dirname,'../app/sinavlar/reading-illustration-data.json');
 const entries=fs.existsSync(cataloguePath)?JSON.parse(fs.readFileSync(cataloguePath,'utf8')).entries:[];
 const out=path.resolve(__dirname,'../public/reading-illustrations');fs.mkdirSync(out,{recursive:true});
 for(const [textId,slug,file,alt] of plans){
  if(entries.some(entry=>entry.textId===textId))continue;
  const text=bank.find(t=>t.id===textId);if(!text)throw Error(textId);
  const name=slug+'-watercolor-v1.webp',dest=path.join(out,name);
  if(!fs.existsSync(dest))await sharp(path.join(generated,file)).resize({width:1200,withoutEnlargement:true}).webp({quality:86}).toFile(dest);
  const meta=await sharp(dest).metadata();
  entries.push({textId,sourceText:text.text,style:'watercolor-ink-v1',role:'supporting-illustration',visualQuestionsReviewed:false,alt,image:{id:'reading-art-'+slug+'-v1',src:'/reading-illustrations/'+name,width:meta.width,height:meta.height,name:alt}});
 }
 fs.writeFileSync(path.resolve(__dirname,'../app/sinavlar/reading-illustration-data.json'),JSON.stringify({version:1,entries},null,2)+'\n');
 console.log(entries.map(e=>({textId:e.textId,src:e.image.src})));
})().catch(e=>{console.error(e);process.exitCode=1;});
