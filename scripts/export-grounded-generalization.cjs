const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const file=path.join(__dirname,'../docs/grounded-generalization-results.json');
const report=JSON.parse(fs.readFileSync(file,'utf8'));assert.ok(report.finishedAt);
const lines=['# Metne özel kayıt kullanmadan davranış–etki denemesi','','Üç öykü ve bir bilgilendirici metin Qwen3:4b ile denendi. Karınca–Güvercin kayıtları veya değerlendirme cevapları modele gönderilmedi. Soru kalıpları aynı kodla oluşturuldu; kişi, davranış, etki ve adların eklerini model çıkardı. Davranış ve etki alıntılarının kaynak cümlede aynen bulunması şartı eklendi.','','**Alıntının kaynakta olması nedensel bağlantının doğru olduğunu kanıtlamaz.** Koddan geçmiş adaylar da öğretmen onayı değildir. Bu deneme modülü ana uygulama yoluna bağlanmadı; metne özel doğru kayıtları kullanan mevcut akış korunuyor.',''];
for(const row of report.results){lines.push(`## ${row.title}`,'',row.text,'',`**Ham model çıktısı:**`, '```json',row.rawResponse||row.error||'', '```','');
 for(const item of row.prepared?.items||[])lines.push(`**Kodun oluşturduğu soru:** ${item.result.text}`,'',`**Cevap:** ${item.result.answer}`,'',`**Puanlama:** ${item.result.rubric}`,'');
 if(row.prepared?.reasons?.length)lines.push('**Model açıklaması / kod kontrol gerekçeleri:**',...row.prepared.reasons.map(reason=>'- '+reason),'');
}
const summary={texts:report.results.length,generatedCandidates:report.results.reduce((n,r)=>n+(r.prepared?.items.length||0),0),errors:report.results.filter(r=>r.error).length,teacherApproved:false};
lines.push('## Kod doğrulaması','','`check-grounded-character-effect.cjs` ve TypeScript başarılı. Testler kaynakta olmayan alıntıyı ve kişinin kendi üzerindeki etkisini reddeder; anlam doğruluğu için bu kontroller tek başına yeterli değildir.');
fs.writeFileSync(path.join(__dirname,'../docs/yeni-metinlerde-genel-kurgu-denemesi.md'),lines.join('\n')+'\n');console.log(summary);
