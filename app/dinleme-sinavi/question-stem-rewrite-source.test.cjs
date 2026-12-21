const {test}=require('node:test');
const assert=require('node:assert/strict');
const {pathToFileURL}=require('node:url');
const {resolve}=require('node:path');
const modulePromise=import(pathToFileURL(resolve(__dirname,'question-stem-rewrite.ts')).href);
const original='Ziya Paşa hangi çalışmaları yaptı?';
const evidence='Ziya Paşa Adana sokaklarına ağaçlar diktirdi.';
const source=`${evidence} Halk bu çalışmaları destekledi. Sıtma olayları zamanla azaldı.`;
function check(suggestion, opts={}){return modulePromise.then(m=>m.validateStemProposalAgainstSource(opts.original||original,opts.answer??'Ağaçlar diktirdi',opts.evidence??evidence,opts.source??source,{suggestion,reason:'Soru sadeleştirildi.'}));}
test('rejects a flipped negation',async()=>{assert.equal(await check('Ziya Paşa hangi çalışmaları yapmadı?'),null);});
test('rejects dropping distinctive named references',async()=>{
 assert.equal(await check('Hangi çalışmaları yaptı?',{original:'Ziya Paşa hangi çalışmaları yaptı?'}),null);
});
test('rejects empty answer and evidence',async()=>{
 assert.equal(await check('Ziya Paşa ne yaptı?',{answer:' '}),null);
 assert.equal(await check('Ziya Paşa ne yaptı?',{evidence:''}),null);
});
