const fs=require('node:fs'),assert=require('node:assert/strict'),ts=require('typescript');
require.extensions['.ts']=(m,f)=>m._compile(ts.transpileModule(fs.readFileSync(f,'utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022,esModuleInterop:true}}).outputText,f);
const bank=require('../app/sinavlar/prepared-reading-texts.ts').preparedReadingTexts;
const sources=[require('../app/sinavlar/direct-information-pilot.json'),...require('../app/sinavlar/direct-information-reviews.json').analyses];
const additions=require('../app/sinavlar/hece-poetry-texts.json');
const crypto=require('node:crypto');
// Reviewed source identities and visible line/stanza boundaries, not a classifier
// that makes an arbitrary future verse copy eligible.
const expected={
 'maarif-local-turkish-v1-S001':[8,2],
 'maarif-local-turkish-v1-S002':[12,3],
 'maarif-local-literature-v2-N007':[8,2],
 'maarif-local-turkish-v1-S003':[4,1],
 'maarif-local-turkish-v1-S004':[4,1],
 'maarif-local-turkish-v1-S005':[4,1],
};
const entries=bank.map(t=>{
 const addition=additions.find(s=>s.id===t.id);
 if(addition){assert.equal(crypto.createHash('sha256').update(t.text).digest('hex'),addition.poetryReview.sha256);expected[t.id]=[addition.poetryReview.lineCounts.length,addition.poetryReview.stanzaCount];}
 else assert.equal(sources.find(s=>s.textId===t.id)?.sourceText,t.text);
 const base={taskId:'reviewed-reading:approved-2026-10-17:T.O.5.17/a/K01',responseFormat:'short-open',teacherApproved:false};
 if(!expected[t.id]){assert.notEqual(t.genre,'poem');return {textId:t.id,sourceText:t.text,sourceGenre:t.genre,records:[{...base,status:'unsupported',reason:'Bu kaynak düzyazıdır; şiirin dize ve dörtlük düzenini belirleme kurgusu için şiir biçiminde bir bölüm bulunmuyor.',candidates:[]}]};}
 assert.equal(t.genre,'poem');
 const stanzas=t.text.trim().split(/\n\s*\n/).map(p=>p.split('\n').filter(l=>l.trim()));
 assert.ok(stanzas.every(s=>s.length===4));assert.deepEqual([stanzas.flat().length,stanzas.length],expected[t.id]);
 const count=stanzas.flat().length;
 const limits=stanzas.map((s,i)=>`${i+1}. dörtlük: “${s[0]}” dizesiyle başlar, “${s[3]}” dizesiyle biter (${i*4+1}–${i*4+4}. dizeler).`).join('\n');
 const candidates=[{id:'visible-verse-structure',repeatGroup:'visible-verse-structure',
  question:'Verilen şiir bölümüne göre cevaplayınız.\na) Kaç dize ve kaç dörtlük vardır?\nb) Her dörtlüğün ilk ve son dizesini yazınız.',
  answer:`Verilen bölüm ${count} dize ve ${stanzas.length} dörtlükten oluşur.\n${limits}\nSayılar yalnız verilen seçkiye aittir; şiirin tamamı için sayı istenmez.`,
  criteria:[`Verilen bölümün ${count} ayrı dizeden oluştuğunu belirtme.`,`Verilen bölümde ${stanzas.length} dörtlük bulunduğunu belirtme.`,`Dörder dizelik kümelerin başlangıç ve bitişlerini doğru ayırma: ${limits} Metin üzerinde açıkça işaretlenen doğru sınırlar da kabul edilir.`],
  evidence:[{quote:t.text,start:0,end:t.text.length}]}];
 return {textId:t.id,sourceText:t.text,sourceGenre:t.genre,records:[{...base,status:'ready',reason:'Seçilmiş şiir bölümünün ayrı dizeleri ve dört dizelik kümeleri mevcut kaynak düzeninde kontrol edildi. Tam eserin biçimi, hece ölçüsü veya uyak türü sorulmaz. Öğretmen onayı bekler.',candidates}]};
});
fs.writeFileSync('app/sinavlar/reviewed-poetry-structure-data.json',JSON.stringify({version:'reviewed-poetry-structure-v1-2026-10-17',catalogueVersion:sources[0].catalogueVersion,entries},null,2)+'\n');
console.log(`${entries.length} sources reviewed; ${entries.filter(e=>e.records[0].status==='ready').length} poem selections ready; B remains conditional.`);
