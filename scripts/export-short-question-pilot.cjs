const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const file=path.join(__dirname,'../docs/short-grounded-question-pilot.json');
const report=JSON.parse(fs.readFileSync(file,'utf8'));
assert.ok(report.finishedAt);assert.equal(report.results.length,8);
const lines=['# Kısa soru dili — yerel model denemesi','','Qwen3:4b aynı sekiz kısa metinde, asistanın düzelttiği sabit ilişkilerle yalnız soru yazdı. Önceki ham sonuçlar ayrı dosyada korundu. Cevap ve puanlama model tarafından yeniden üretilmedi.','','Sekiz sorunun tamamı 9 sözcükten oluşuyor. Kaynak olaylar soruya kopyalanmadı; davranış ve etki cevabı verilmedi. Sorular davranışı ve diğer kişideki etkisini birlikte soruyor. Ninesi ve Fırıncı sözcükleri iki soruda gereksiz büyük harfle yazılmış; anlamı değiştirmeyen yazım düzeltmesi gerekir.','','Bu sonuç yalnız bu sekiz metinde, hazır doğru ilişki verildiğinde soru dilinin kısaltılabildiğini gösterir. Bağımsız ilişki çıkarma hatalarını çözmez; bütün çıktılar ve kurgular için başarı kanıtı değildir. Öğretmen onayı verilmedi ve havuza aktarılmadı.',''];
for(const row of report.results){
 assert.ok(!row.error,row.error);
 const words=row.question.split(/\s+/u).length;
 assert.ok(words<=18);assert.ok(row.question.endsWith('?'));
 const normalized=row.question.toLocaleLowerCase('tr');
 assert.ok(normalized.includes(row.relation.actor.toLocaleLowerCase('tr')));assert.ok(normalized.includes(row.relation.affected.toLocaleLowerCase('tr')));
 row.assistantReview={wordCount:words,language:'Kısa; davranışı ve etkiyi birlikte soruyor.',teacherApproved:false};
 lines.push(`## ${row.caseId} — ${row.title}`,'',row.sourceText,'',`**Modelin ham sorusu:** ${row.question}`,'',`**Sabit cevap:** ${row.lockedAnswer}`,'','**Puanlama:**',...row.lockedCriteria.map(c=>`- ${c.description} ${c.points} puan.`),'');
}
report.summary={total:8,withinWordLimit:8,assistantLanguageReview:'Sekiz soruda hedef korunmuş, cevap soruya eklenmemiş. İki sözcükte büyük harf düzeltmesi gerekli.',teacherApproved:false};
fs.writeFileSync(file,JSON.stringify(report,null,2)+'\n');
fs.writeFileSync(path.join(__dirname,'../docs/kisa-soru-dili-denemesi.md'),lines.join('\n')+'\n');
console.log(report.summary);
