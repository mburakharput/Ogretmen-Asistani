const test=require('node:test');
const assert=require('node:assert/strict');
const {auditQuestionStem}=require('./question-stem-audit.ts');

test('kısa ve açık sorular uyarı üretmez',()=>{
  assert.deepEqual(auditQuestionStem('Olay nerede geçiyor?',5),[]);
});
test('ağır fiil yapısı için yalnız öneri gösterilir',()=>{
  const source='Ziya Paşa’nın gerçekleştirmiş olduğu çalışmalar nelerdir?';
  const hits=auditQuestionStem(source,5);
  assert.ok(hits.some(h=>h.label==='Ağır fiil yapısı'&&h.example==='yaptığı'));
  assert.ok(hits.every(h=>h.suggestion===undefined&&h.category==='soru'));
  assert.equal(source,'Ziya Paşa’nın gerçekleştirmiş olduğu çalışmalar nelerdir?');
});
test('çift istekli soru işaretlenir',()=>{
  assert.ok(auditQuestionStem('Ziya Paşa’nın çalışmaları nelerdir ve halkı nasıl etkilemiştir?',5).some(h=>h.label==='Birden fazla istek'));
});
test('soru uzunluğu sınıf düzeyine göre değerlendirilir',()=>{
  const text='Metinde anlatılan olayları ve kişilerin yaşadıkları değişimleri düşünerek olayların hangi nedenlerle geliştiğini, kişilerin bu olaylara verdikleri tepkilerin sonuçlarını kendi sözcüklerinizle ayrıntılı olarak açıklayıp örnekler vererek kısaca anlatınız?';
  assert.ok(auditQuestionStem(text,5).some(h=>h.label==='Uzun soru kökü'));
});
test('sözcük içindeki eşleşmeler yanlışlıkla işaretlenmez',()=>{
  assert.deepEqual(auditQuestionStem('Gerçekleştirmişolduğu bir kelime midir?',5),[]);
});
test('belirsiz ölçme yönergesi işaretlenir',()=>{
  assert.ok(auditQuestionStem('Bu konu hakkında bilgi veriniz.',5).some(h=>h.label==='Belirsiz ölçme isteği'));
});
