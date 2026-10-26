const fs=require('node:fs'),path=require('node:path'),sharp=require('sharp'),ts=require('typescript');
require.extensions['.ts']=(m,f)=>m._compile(ts.transpileModule(fs.readFileSync(f,'utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,esModuleInterop:true}}).outputText,f);
const bank=[...require('../app/sinavlar/prepared-reading-texts.ts').preparedReadingTexts,...require('../app/sinavlar/supplemental-illustration-sources.json')];
const catalogueFile=path.resolve(__dirname,'../app/sinavlar/reading-illustration-data.json');
const catalogue=JSON.parse(fs.readFileSync(catalogueFile,'utf8'));
const log=require('./reading-illustration-generation-log.json');
(async()=>{
 const out=path.resolve(__dirname,'../public/reading-illustrations');fs.mkdirSync(out,{recursive:true});
 for(const plan of log.plans){
  if(catalogue.entries.some(e=>e.textId===plan.textId))continue;
  const text=bank.find(t=>t.id===plan.textId);if(!text)throw Error(plan.textId);
  const filename=text.id+'-watercolor-v1.webp',dest=path.join(out,filename);
  if(!fs.existsSync(dest))await sharp(plan.path).resize({width:1200,withoutEnlargement:true}).webp({quality:86}).toFile(dest);
  const meta=await sharp(dest).metadata();const alt=text.title+' metnine ait suluboya illüstrasyon.';
  catalogue.entries.push({textId:text.id,sourceText:text.text,style:'watercolor-ink-v1',role:'supporting-illustration',visualQuestionsReviewed:false,alt,image:{id:'reading-art-'+text.id+'-v1',src:'/reading-illustrations/'+filename,width:meta.width,height:meta.height,name:alt}});
 }
 fs.writeFileSync(catalogueFile,JSON.stringify(catalogue,null,2)+'\n');
 const thumbs=[];
 for(const [index,plan] of log.plans.entries()){
  const thumbnail=await sharp(plan.path).resize(320,214,{fit:'contain',background:'#ffffff'}).png().toBuffer();
  const label=Buffer.from(`<svg width="320" height="28"><rect width="100%" height="100%" fill="white"/><text x="10" y="19" font-family="Arial" font-size="14">${index+1}. ${plan.title.replace(/[&<>]/g,'')}</text></svg>`);
  thumbs.push({input:thumbnail,left:index%4*320,top:Math.floor(index/4)*242},{input:label,left:index%4*320,top:Math.floor(index/4)*242+214});
 }
 await sharp({create:{width:1280,height:Math.ceil(log.plans.length/4)*242,channels:3,background:'white'}}).composite(thumbs).png().toFile(path.resolve(__dirname,'../public/onizlemeler/illustration-contact-sheet.png'));
 console.log(JSON.stringify({registered:catalogue.entries.length,total:bank.length,remaining:bank.filter(t=>!catalogue.entries.some(e=>e.textId===t.id)).map(t=>t.title)}));
})().catch(e=>{console.error(e);process.exitCode=1;});
