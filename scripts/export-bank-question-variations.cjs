const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const file=path.join(__dirname,'../docs/bank-question-variations-pilot.json');
const report=JSON.parse(fs.readFileSync(file,'utf8'));assert.ok(report.finishedAt);assert.equal(report.results.length,6);
const lines=['# Metin havuzunda iki soru biçimi','','Karınca ile Güvercin, Ayakkabıcı ile Küçük Yardımcılar ve Akrep ile Kurbağa metinlerinde iki biçim denendi. Model yalnız soru yazdı; ilişkiler asistan tarafından kaynak metinden kontrol edilerek sabitlendi. Cevap ve puanlama aynı ilişkiye bağlandı. Bu çalışma bağımsız ilişki çıkarma başarısı ölçmez.','','Öğretmen onayı verilmedi. Sorular aktif havuza eklenmedi. Önceki deneme sonuçları ayrı dosyalarda korundu.',''];
let corrections=0;
for(const row of report.results){
 assert.ok(!row.error,row.error);assert.ok(row.wordCount<=18);assert.ok(row.question.endsWith('?'));
 const scorpion=row.textId==='prepared-fable-scorpion-frog-v1';
 const revised=scorpion
  ?row.variation==='behavior-and-effect'?'Metne göre akrep ne yapmış ve bu davranışı kurbağayı nasıl etkilemiştir?':'Metne göre akrebin davranışı kurbağayı nasıl etkilemiştir?'
  :row.question.replace('ayakkabıcı nasıl','ayakkabıcıyı nasıl');
 if(revised!==row.question)corrections++;
 row.assistantDraft={question:revised,answer:row.answer,criteria:row.criteria,maxPoints:10,teacherApproved:false};
 row.assistantReview={rawQuestionUsable:revised===row.question,answerExposed:false,languageCorrection:scorpion?'Akrep ve kurbağanın rolleri cümlede bozulmuş; ekler ve davranış ifadesi düzeltilerek seçilen soru biçimi açıklaştırıldı.':revised!==row.question?'Ayakkabıcı sözcüğünün belirtme eki eksik; ayakkabıcıyı olarak düzeltildi.':'Gerekmedi.',teacherApproved:false};
 const both=row.variation==='behavior-and-effect';
 assert.equal(row.criteria.reduce((n,c)=>n+c.points,0),10);
 assert.equal(row.criteria.length,both?2:1);
 lines.push(`## ${row.title} — ${both?'Davranış ve etkisi':'Yalnız etkisi'}`,'',`**Ham model sorusu:** ${row.question}`,'',`**İncelenmiş soru:** ${revised}`,'',`**Cevap:** ${row.answer}`,'','**Puanlama:**',...row.criteria.map(c=>`- ${c.description} ${c.points} puan.`),'',both?'Yalnız doğru davranış 5 puan; yalnız davranışa bağlı doğru etki 5 puan; ikisi birlikte doğruysa 10 puan.':'Davranışın diğer kişide oluşturduğu etkiyi doğru açıklama 10 puan. Davranışı ayrıca belirtmek zorunlu değildir.','',`**Dil incelemesi:** ${row.assistantReview.languageCorrection}`,'','**Kaynak dayanakları:**',...row.evidence.map(s=>`- ${s.id}: ${s.text.trim()}`),'');
}
report.summary={total:6,withinWordLimit:6,rawQuestionsUsableWithoutCorrection:6-corrections,languageCorrections:corrections,teacherApproved:false};
lines.splice(4,0,`Altı soru kısa kaldı. Karınca ile Güvercin soruları doğrudan uygun; Ayakkabıcı sorularında belirtme eki eksik, Akrep sorularında cümle yapısı ve kişi rolleri bozuk. Toplam ${corrections} soru düzeltildi. Sabit cevap ve ölçütler korundu. Anlam incelemesi asistan değerlendirmesidir. Bu küçük deney bütün metin ve kurgulara genellenemez.`,'');
fs.writeFileSync(file,JSON.stringify(report,null,2)+'\n');fs.writeFileSync(path.join(__dirname,'../docs/havuzda-iki-soru-bicimi.md'),lines.join('\n')+'\n');console.log(report.summary);
