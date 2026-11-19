/** 5–8. sınıf öğretmen tarafından hazırlanmış senaryo temelli regresyon kümesi.
 * Model yanıtları simüle edilir; gerçek Qwen3 dil kalitesini ölçtüğü iddia edilmez.
 */
const {test}=require('node:test');
const assert=require('node:assert/strict');
const {pathToFileURL}=require('node:url');
const {resolve}=require('node:path');
const rewritePromise=import(pathToFileURL(resolve(__dirname,'question-stem-rewrite.ts')).href);
const {auditQuestionStem}=require('./question-stem-audit.ts');
const cases=[
 {grade:5,source:'Ziya Paşa Adana sokaklarına ağaçlar diktirdi. Bu ağaçlar kurutulan bataklıklara yakın yerlerde büyüdü. Sıtma vakaları zamanla azaldı.',evidence:'Ziya Paşa Adana sokaklarına ağaçlar diktirdi.',original:'Ziya Paşa hangi çalışmaları yaptı?',good:'Ziya Paşa ne yaptı?',answer:'Ağaçlar diktirdi',leak:'Ziya Paşa ağaçlar diktirdi mi?',different:'Ziya Paşa neden çalıştı?',numericOriginal:'Ziya Paşa 1878 yılında ne yaptı?',numericWrong:'Ziya Paşa 1879 yılında ne yaptı?'},
 {grade:6,source:'Elif okulun kütüphanesindeki kitapları türlerine göre ayırdı. Raflara yeni etiketler yerleştirdi. Öğrenciler istedikleri kitabı daha kolay buldu.',evidence:'Elif okulun kütüphanesindeki kitapları türlerine göre ayırdı.',original:'Elif kitapları nasıl düzenledi?',good:'Elif kitapları ne şekilde düzenledi?',answer:'Türlerine göre ayırdı',leak:'Elif kitapları türlerine göre mi ayırdı?',different:'Elif kitapları neden düzenledi?',numericOriginal:'Elif 20 kitabı nasıl düzenledi?',numericWrong:'Elif 21 kitabı nasıl düzenledi?'},
 {grade:7,source:'Mimar Sinan köprünün ayaklarını sağlam zemine yerleştirdi. Yapının taşlarını dikkatle seçti. Köprü yüzyıllar boyunca kullanıldı.',evidence:'Mimar Sinan köprünün ayaklarını sağlam zemine yerleştirdi.',original:'Mimar Sinan köprünün ayaklarını nereye yerleştirdi?',good:'Mimar Sinan köprünün ayaklarını nerede konumlandırdı?',answer:'Sağlam zemine',leak:'Mimar Sinan köprünün ayaklarını sağlam zemine mi yerleştirdi?',different:'Mimar Sinan köprünün ayaklarını neden yerleştirdi?',numericOriginal:'Mimar Sinan 1567 yılında köprünün ayaklarını nereye yerleştirdi?',numericWrong:'Mimar Sinan 1568 yılında köprünün ayaklarını nereye yerleştirdi?'},
 {grade:8,source:'Nermin Hanım mahalledeki atıkları geri dönüşüm kutularında topladı. Komşularını plastik ve kâğıt atıkları ayırmaya çağırdı. Toplanan atık miktarı bir ayda arttı.',evidence:'Nermin Hanım mahalledeki atıkları geri dönüşüm kutularında topladı.',original:'Nermin Hanım mahalledeki atıkları nerede topladı?',good:'Nermin Hanım atıkları hangi yerde topladı?',answer:'Geri dönüşüm kutularında',leak:'Nermin Hanım atıkları geri dönüşüm kutularında mı topladı?',different:'Nermin Hanım atıkları neden topladı?',numericOriginal:'Nermin Hanım 2024 yılında atıkları nerede topladı?',numericWrong:'Nermin Hanım 2025 yılında atıkları nerede topladı?'}
];
const raw=suggestion=>({suggestion,reason:'Daha açık bir ifade.'});
for(const scenario of cases){
 const {grade,source,evidence,original,good,answer,leak,different,numericOriginal,numericWrong}=scenario;
 test(`${grade}. sınıf: uygun biçimsel sadeleştirme ancak öğretmen onayıyla`,async()=>{
  const {validateStemProposalAgainstSource,checkEditedStemReview}=await rewritePromise;
  const result=validateStemProposalAgainstSource(original,answer,evidence,source,raw(good));
  assert.ok(result,'Uygun sadeleştirme önerisi otomatik yapısal kontrollerden geçmeli');
  assert.equal(result.reviewRequired,true);
  const input={original,current:original,draft:good,reason:'Daha açık bir ifade.',answer,evidence,source};
  assert.equal(checkEditedStemReview({...input,confirmed:false}).allowed,false);
  assert.equal(checkEditedStemReview({...input,confirmed:true}).allowed,true);
 });
 test(`${grade}. sınıf: beklenen cevabın soru kökünde verilmesi engellenir`,async()=>{
  const {validateStemProposalAgainstSource}=await rewritePromise;
  assert.equal(validateStemProposalAgainstSource(original,answer,evidence,source,raw(leak)),null);
 });
 test(`${grade}. sınıf: ölçülen soru türü değiştirilmez`,async()=>{
  const {validateStemProposalAgainstSource}=await rewritePromise;
  assert.equal(validateStemProposalAgainstSource(original,answer,evidence,source,raw(different)),null);
 });
 test(`${grade}. sınıf: sayısal bilgi ve kaynak dayanak korunur`,async()=>{
  const {validateStemProposalAgainstSource}=await rewritePromise;
  assert.equal(validateStemProposalAgainstSource(numericOriginal,answer,evidence,source,raw(numericWrong)),null);
  assert.equal(validateStemProposalAgainstSource(original,answer,'Kaynakta olmayan bir cümle.',source,raw(good)),null);
 });
 test(`${grade}. sınıf: eski taslak değişmiş soruya uygulanamaz`,async()=>{
  const {checkEditedStemReview}=await rewritePromise;
  assert.equal(checkEditedStemReview({original,current:'Öğretmenin değiştirdiği soru?',draft:good,reason:'Daha açık.',answer,evidence,source,confirmed:true}).allowed,false);
 });
}
test('5-8. sınıf sözcük eşikleri ayrı değerlendirilir',()=>{
 const stem='Metindeki olayın nedenlerini açıklarken kişilerin tutumlarını ve metindeki ipuçlarını birlikte değerlendirerek metindeki farklı örnekleri de kullanıp olayların gelişmesinde hangi unsurların etkili olduğunu kendi cümlelerinizle kısaca açıklayınız?';
 assert.ok(auditQuestionStem(stem,5).some(x=>x.label==='Uzun soru kökü'));
 assert.ok(auditQuestionStem(stem,6).some(x=>x.label==='Uzun soru kökü'));
 assert.equal(auditQuestionStem(stem,8).some(x=>x.label==='Uzun soru kökü'),false);
});
test('7 ve 8. sınıfta uzunluk eşikleri farklıdır',()=>{
 const stem='Metinde anlatılan gelişmeleri ve kahramanların bu gelişmelere verdikleri tepkileri değerlendirirken olayın nedenlerini belirleyerek metinden ilgili örnekler seçip sorunun yanıtını kendi cümlelerinizle açık ve ayrıntılı bir biçimde gerekçeleriyle birlikte yazınız?';
 assert.ok(auditQuestionStem(stem,7).some(x=>x.label==='Uzun soru kökü'));
 assert.equal(auditQuestionStem(stem,8).some(x=>x.label==='Uzun soru kökü'),false);
});
test('Tüm sınıflarda ağır anlatım önerilir, otomatik cevap değiştirilmez',()=>{
 for(const {grade} of cases){
  const hits=auditQuestionStem('Öğrencinin gerçekleştirmiş olduğu çalışma nedir?',grade);
  assert.ok(hits.some(x=>x.label==='Ağır fiil yapısı'));
  assert.ok(hits.every(x=>x.suggestion===undefined));
 }
});
test('Anlamsal değişim örneği öğretmen değerlendirmesi gerektirir; testler eşdeğerlik kanıtlamaz',async()=>{
 const {validateStemProposalAgainstSource}=await rewritePromise;
 const s=cases[0];
 // A question can be grammatically valid while having a different focus.
 const candidate=validateStemProposalAgainstSource(s.original,s.answer,s.evidence,s.source,raw('Ziya Paşa neler yaptı?'));
 assert.ok(candidate);
 assert.equal(candidate.reviewRequired,true);
});
