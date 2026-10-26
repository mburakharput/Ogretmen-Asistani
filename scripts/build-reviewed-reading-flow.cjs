const fs=require('node:fs'),assert=require('node:assert/strict');
const sources=[require('../app/sinavlar/direct-information-pilot.json'),...require('../app/sinavlar/direct-information-reviews.json').analyses];
const plans=require('./reading-flow-plans.cjs');
const exclusions={22:'İki dörtlükte Elife duyulan aşk ve hayranlık benzetmelerle yineleniyor. Öyküleyici/bilgilendirici metnin işlevsel ana bölümleri arasında olay veya düşünce geçişini ölçen bağımsız hedef doğrulanmadı. Şiirdeki duygu ve imgeler bu kararın dışında.',23:'Bu başlangıç seçkisi tamamlanmış bir olay bütününü vermiyor; son dizelerde kişi bağlantısı da açık değil. Eksik sonuç veya kişi uydurarak ana bölüm geçişi sorulmadı.',36:'İki dörtlükte aynı aşk duygusu benzetmelerle sürdürülüyor. Bu seçkide öyküleyici/bilgilendirici ana bölüm geçişini ölçen bağımsız hedef doğrulanmadı.',42:'Dört dizelik ninnide kısa görünüş ve aile nitelemeleri var. Ayrı işlevsel ana bölümler arasında olay/düşünce geçişi doğrulanmadı.',43:'Dört dizelik tek sahnede çiçeklerin kişileştirilmiş tepkileri veriliyor. Bunları zorunlu giriş–gelişme–sonuç bölümlerine ayırarak soru üretilmedi.',44:'Dört dizelik seçkide aynı bağlılık ve özlem yinelemeyle anlatılıyor. Bağımsız işlevsel ana bölüm geçişi doğrulanmadı; şiirin duygu ve söz varlığı hedefleri reddedilmiyor.'};
assert.equal(sources.length,61);assert.equal(Object.keys(plans).length,55);
const taskId='reviewed-reading:approved-2026-10-17:T.O.5.16/b/K01';
const entries=sources.map((source,i)=>{
 assert.notEqual(!!plans[i],!!exclusions[i]);
 const candidates=(plans[i]||[]).map(([first,next,question,answer],n)=>{
  assert.ok(source.sourceText.includes(first),`Missing opening anchor ${i}: ${first}`);
  assert.ok(source.sourceText.includes(next),`Missing later anchor ${i}: ${next}`);
  assert.ok(source.sourceText.indexOf(first)<source.sourceText.indexOf(next),`Wrong transition order ${i}`);
  return {id:`transition-${n+1}`,repeatGroup:`transition-${n+1}`,question,answer,criteria:[
   'Sorulan bölümlerden ilkinin kurduğu durum veya düşünceyi doğru açıklama.',
   'Sonraki bölümün bu durumu nasıl sürdürdüğünü, açıkladığını, değiştirdiğini veya sonuca bağladığını kaynakla uyumlu gösterme. Yalnız olayları sırayla sayma yeterli değildir.',
   'Bağın olay veya düşünce akışına katkısını belirtme. Örnek cevabı aynen yazmak ya da tek bir paragraf sınırını benimsemek zorunlu değildir; gerekçeli farklı açıklamalar kabul edilir.'
  ],evidence:[{quote:source.sourceText,start:0,end:source.sourceText.length}]};
 });
 return {textId:source.textId,sourceText:source.sourceText,records:[{taskId,responseFormat:'short-open',teacherApproved:false,status:candidates.length?'ready':'unsupported',reason:exclusions[i]||'Metnin işlevsel bölümleri arasındaki bağlantı kaynak üzerinde incelendi; paragraf sayısı bölüm sayısı sayılmadı. Öğretmen onayı bekler.',candidates}]};
});
fs.writeFileSync('app/sinavlar/reviewed-reading-flow-data.json',JSON.stringify({version:'reviewed-reading-flow-v1-2026-10-17',catalogueVersion:sources[0].catalogueVersion,entries},null,2)+'\n');
console.log('61 section-flow reviews; '+entries.reduce((n,e)=>n+e.records[0].candidates.length,0)+' candidates; 6 scoped exclusions. A remains conditional.');
