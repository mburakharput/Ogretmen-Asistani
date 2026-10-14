const fs=require('node:fs'),assert=require('node:assert/strict'),ts=require('typescript');
require.extensions['.ts']=(m,f)=>m._compile(ts.transpileModule(fs.readFileSync(f,'utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022}}).outputText,f);
const {sourceSentences,validateCharacterEffectEvidence,canUseReviewedCharacterEffect,characterEffectExtractionPrompt}=require('../app/sinavlar/reading-evidence-records.ts');
const {records}=require('../app/sinavlar/character-effect-corrected-records.json');
assert.equal(records.length,20);
for(const item of records){validateCharacterEffectEvidence(item.record,sourceSentences(item.sourceText));assert.equal(canUseReviewedCharacterEffect(item,item.sourceText),false);}
assert.equal(records.filter(r=>r.record.decision==='candidate').length,8);
assert.equal(records.filter(r=>r.record.decision==='review').length,4);
assert.equal(records.find(r=>r.caseId==='ce-04').record.actor,'Onur');
assert.equal(records.find(r=>r.caseId==='ce-19').record.effect,'');
const item=structuredClone(records[0]);item.teacherApproved=true;item.approvedRecord=structuredClone(item.record);
assert.equal(canUseReviewedCharacterEffect(item,item.sourceText),true);
assert.equal(canUseReviewedCharacterEffect(item,item.sourceText+' Yeni cümle.'),false);
item.record.effect='Metinde olmayan sonuç';assert.equal(canUseReviewedCharacterEffect(item,item.sourceText),false);
assert.throws(()=>validateCharacterEffectEvidence({...records[0].record,sentenceIds:['s99']},sourceSentences(records[0].sourceText)));
const prompt=characterEffectExtractionPrompt(sourceSentences('Yalnız gerçek metin.'));
assert.ok(prompt.includes('"decision":"review"'));assert.ok(!prompt.includes('ce-19'));
console.log('Kaynak bağı, değişen kayıt, onay kapısı, belirsiz etki ve kişi düzeltmesi kontrolleri geçti.');
