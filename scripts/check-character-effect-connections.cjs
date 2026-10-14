const fs=require('node:fs'),assert=require('node:assert/strict'),ts=require('typescript');
require.extensions['.ts']=(m,f)=>m._compile(ts.transpileModule(fs.readFileSync(f,'utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022}}).outputText,f);
const {sourceSentences,validateCharacterEffectConnections}=require('../app/sinavlar/reading-evidence-records.ts');
const {buildCharacterEffectQuestion}=require('../app/sinavlar/character-effect-questions.ts');
const text='Güvercin yaprağı bıraktı. Karınca kıyıya ulaştı. Karınca avcıyı soktu. Güvercin uçtu. Karınca başka bir gün kuşu uyardı. Kuş saklandı.';
const records=[
 {decision:'candidate',reason:'Yaprakla kurtulma.',actor:'Güvercin',action:'Yaprağı bırakması',affected:'Karınca',effect:'Kıyıya ulaşması',sentenceIds:['s1','s2']},
 {decision:'candidate',reason:'Avcıdan kurtulma.',actor:'Karınca',action:'Avcıyı sokması',affected:'Güvercin',effect:'Uçması',sentenceIds:['s3','s4']},
 {decision:'candidate',reason:'Başka olayda uyarı.',actor:'Karınca',action:'Kuşu uyarması',affected:'Kuş',effect:'Saklanması',sentenceIds:['s5','s6']}
];
const parsed=validateCharacterEffectConnections({records},sourceSentences(text));
assert.equal(parsed.length,3);assert.equal(parsed.filter(r=>r.actor==='Karınca').length,2);
assert.equal(validateCharacterEffectConnections({records:[...records,records[0]]},sourceSentences(text)).length,3);
assert.throws(()=>validateCharacterEffectConnections({records:[]},sourceSentences(text)));
assert.throws(()=>validateCharacterEffectConnections({records:[{...records[0],sentenceIds:['s99']}]},sourceSentences(text)));
const question=buildCharacterEffectQuestion(text,parsed[1],{actor:'Karınca',actorPossessive:'karıncanın',affectedAccusative:'güvercini'},'behavior-and-effect',true);
assert.ok(question.answer.includes('Avcıyı sokması'));assert.ok(!question.answer.includes('Yaprağı bırakması'));assert.ok(!question.evidence.includes('yaprağı'));
console.log('Karşılıklı etkiler, aynı kişinin ayrı davranışları, tekil dayanaklar ve tekrar kaydı kontrolleri geçti. Anlam doğruluğu model testinden ayrıdır.');
