const {test}=require('node:test');
const assert=require('node:assert/strict');
const {pathToFileURL}=require('node:url');
const {resolve}=require('node:path');
const mod=import(pathToFileURL(resolve(__dirname,'question-stem-rewrite.ts')).href);
test('valid proposal with teacher gate',async()=>{
 const m=await mod;const v=m.validateStemProposal('Ziya Paşa tarafından gerçekleştirilmiş olan çalışmalar nelerdir?',{suggestion:'Ziya Paşa hangi çalışmaları yaptı?',reason:'Daha kısa bir soru.'});
 assert.ok(v);assert.equal(m.canApplyStemProposal('Ziya Paşa tarafından gerçekleştirilmiş olan çalışmalar nelerdir?','Ziya Paşa tarafından gerçekleştirilmiş olan çalışmalar nelerdir?',v.suggestion),true);
});
test('reject unchanged, markup, very long, nonquestion',async()=>{
 const m=await mod;const orig='Öğrenciler ne yaptılar?';
 for(const text of [orig,'Öğrenciler çalışmalarını yazdı.','<script>alert(1)</script>?','Neden '+('çok '.repeat(50))+'?'])assert.equal(m.validateStemProposal(orig,{suggestion:text,reason:'Gerekçe'}),null);
});
test('stale proposal cannot overwrite teacher edits',async()=>{
 const m=await mod;assert.equal(m.canApplyStemProposal('Yeni öğretmen sorusu?', 'Eski soru?', 'Önerilen soru?'),false);
});
