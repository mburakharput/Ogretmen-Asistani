const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const file=path.join(__dirname,'../docs/grounded-question-pilot.json');
const report=JSON.parse(fs.readFileSync(file,'utf8'));assert.ok(report.finishedAt);
const {questionVariations}=require('./character-effect-question-variations.cjs');
const revised={
 'ce-01':['Metne göre Tolga ne yapmış ve bu davranışı Dilan’ın kutuyu taşımasını nasıl etkilemiştir?','Tolga kutunun diğer ucundan tutup taşımaya yardım etmiştir. Böylece Dilan, tek başına çıkaramadığı kutuyu yukarı çıkarabilmiştir.'],
 'ce-02':['Metne göre ninesi ne yapmış ve bu davranışı Yağız’ın önlüğünü kullanmasını nasıl etkilemiştir?','Ninesi kopan düğmeyi dikmiştir. Böylece Yağız önlüğünü ilikleyebilmiştir.'],
 'ce-03':['Metne göre fırıncı ne yapmış ve bu davranışı Melis’in kütüphaneye ulaşmasını nasıl etkilemiştir?','Fırıncı Melis’e yolu göstermiştir. Melis bu tarifi izleyerek kütüphaneye ulaşmıştır.'],
 'ce-04':['Metne göre Onur ne yapmış ve bu davranışı Buse’nin resmini nasıl etkilemiştir?','Onur su bardağını devirmiştir. Resmin üzerine dökülen su kâğıdı ıslatmış ve çizgileri dağıtmıştır.'],
 'ce-05':['Metne göre bahçıvan ne yapmış ve bu davranışı Selda’nın ilerlemesini nasıl etkilemiştir?','Bahçıvan geçidi kapatan kasaları kaldırmıştır. Böylece Selda tekerlekli sandalyesiyle geçitten geçebilmiştir.'],
 'ce-06':['Metne göre Kerem ne yapmış ve bu davranışı Nalan’ın oyuna katılmasını nasıl etkilemiştir?','Kerem Nalan’ın topunu saklamıştır. Nalan topunu bulamadığı için oyuna katılamamıştır.'],
 'ce-07':['Metne göre İdil ne yapmış ve bu davranışı Baran’ın yürüdüğü yolu nasıl etkilemiştir?','İdil çukuru görüp Baran’a durması için seslenmiştir. Uyarıyı duyan Baran durmuş ve çukurun yanından dolaşmıştır.'],
 'ce-08':['Metne göre Ela ne yapmış ve bu davranışı Deniz’in arabasını köprüden geçirmesini nasıl etkilemiştir?','Ela köprünün bir ayağını çekmiştir. Köprü yıkıldığı için Deniz arabasını köprüden geçirememiştir.']
};
const lines=['# Sabit ilişkiden soru yazımı denemesi','','Model yalnız soru yazdı. Cevap, iki ölçüt ve kaynak dayanağı sabit ilişkiden tutuldu. Aşağıdaki düzenlenmiş sürümler asistan önerisidir; öğretmen onayı verilmedi, aktif havuza eklenmedi.','','Modelin ham soruları ile asistan düzeltmeleri ayrı tutulur. Doğru ilişki verilse bile soru yazımında dil, cevabı açığa çıkarma ve hedefi tam sorma sorunları ayrıca incelenmelidir.',''];
for(const row of report.results){
 const [,answer]=revised[row.caseId];
 row.assistantVariations=questionVariations(row,answer);
 const question=row.assistantVariations[0].question;
 row.assistantDraft={question,answer,criteria:row.lockedCriteria,maxPoints:10,teacherApproved:false};
 lines.push(`## ${row.caseId} — ${row.title}`,'',row.sourceText,'',`**Modelin ham sorusu:** ${row.question||row.error}`,'',`**Düzenlenmiş soru:** ${question}`,'',`**Cevap:** ${answer}`,'','**Puanlama:**',...row.lockedCriteria.map(c=>`- ${c.description} ${c.points} puan.`),'','Davranış ve etki doğru bağlantıyla birlikte açıklanırsa 10 puan; yalnız doğru davranış 5 puan; yalnız davranışa bağlı doğru etki 5 puan. Yanlış veya metin dışı bilgi ilgili ölçütten puan almaz. Aynı anlamı veren farklı ifadeler kabul edilir.','');
 const effectOnly=row.assistantVariations[1];
 lines.push(`**Yalnız etkiyi soran seçenek:** ${effectOnly.question}`,'',`**Cevap:** ${effectOnly.answer}`,'',`**Puanlama:** ${effectOnly.criteria[0].description} 10 puan.`,'');
}
assert.equal(report.results.length,8);assert.ok(report.results.every(r=>!r.error));
fs.writeFileSync(file,JSON.stringify(report,null,2)+'\n');
fs.writeFileSync(path.join(__dirname,'../docs/sabit-iliskiden-soru-denemesi.md'),lines.join('\n')+'\n');
console.log('8 ham soru ve 8 düzenlenmiş soru-cevap-puanlama kaydı ayrı saklandı.');
