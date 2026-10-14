const fs=require('node:fs'),assert=require('node:assert/strict'),ts=require('typescript');
require.extensions['.ts']=(m,f)=>m._compile(ts.transpileModule(fs.readFileSync(f,'utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022,esModuleInterop:true}}).outputText,f);
const {knownCharacterEffectItems,prepareAutomaticCharacterEffect}=require('../app/sinavlar/automatic-character-effect.ts');
const bank=require('../app/sinavlar/prepared-reading-text-data.json');
const currentPassage=bank.find(t=>t.id==='maarif-local-literature-v2-N001');
const recipe=require('../app/sinavlar/character-effect-recipes.json').recipes.find(r=>r.textId===currentPassage.id);
const passage={...currentPassage,text:recipe.sourceText};
if(currentPassage.text!==recipe.sourceText)assert.equal(knownCharacterEffectItems(currentPassage.id,currentPassage.text,'effect-only'),null);
for(const mode of ['behavior-and-effect','effect-only','split-behavior-effect']){
 const items=knownCharacterEffectItems(passage.id,passage.text,mode);assert.equal(items.length,2);
 assert.equal(items[0].record.actor,'güvercin');assert.equal(items[1].record.actor,'karınca');
 assert.ok(items[0].result.answer.includes('yaprağa'));assert.ok(items[1].result.answer.includes('avcının')||items[1].result.answer.includes('Avcının'));
 assert.ok(!items[0].result.text.includes('['));assert.ok(!items[1].result.text.includes('['));
 assert.ok(items.every(item=>item.result.rubric.includes(mode==='effect-only'?'10 puan':'5 puan')));
}
assert.equal(knownCharacterEffectItems(passage.id,passage.text+' Yeni sürüm.','effect-only'),null);
const item=knownCharacterEffectItems(passage.id,passage.text,'effect-only')[0];
assert.throws(()=>prepareAutomaticCharacterEffect(passage.text,item.record,{...item.forms,actor:'Başka kişi'},'effect-only'));
assert.throws(()=>prepareAutomaticCharacterEffect(passage.text,{...item.record,decision:'review'},item.forms,'effect-only'));
console.log('Hazır sorular: karşılıklı iki bağlantı, üç biçim, ad ekleri ve kaynak sürümü kontrolleri geçti.');
