const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const file=path.join(__dirname,'../docs/character-effect-retest-results.json');
const report=JSON.parse(fs.readFileSync(file,'utf8'));
const pack=require('../app/sinavlar/character-effect-retest.json');
assert.ok(report.finishedAt,'Model denemesi henüz bitmedi.');
const reviews={
 'ce-01':'Kutu taşıma etkisi bu kez doğru yönde; anlatım bozuk, başlangıç engelinin dayanağı da incelenmeli.',
 'ce-02':'Ad düzeldi ve ilikleme etkisi var; dışarı çıkma hâlâ etkiye ekleniyor.',
 'ce-03':'Yol tarifi ve kütüphaneye ulaşma bağlantısı uygun görünüyor.',
 'ce-04':'Yanlış yapan: Onur yerine su seçilmiş. Soruya geçmemeli.',
 'ce-07':'Bağlantı uygun; seslendirme yerine seslenme dil düzeltmesi gerekli.',
 'ce-08':'Etki bozulmuş: Deniz’in geçememesi yerine köprüyü yıkamayı sağlama yazılmış. Soruya geçmemeli.',
 'ce-18':'Temkinli ret; gülümsemenin nedeni gerçekten belirsiz. Kesin etki uydurulmadı.',
 'ce-19':'Yanlış aday: giysilerin kuruması uydurulmuş. Birden fazla olası neden ayrıştırılmadı. Soruya geçmemeli.',
 'new-01':'Yeni metinde ilişki doğru yönde; gerekçe Rana’nın kâğıdı kaldırdığı izlenimini veriyor, dil düzeltmesi gerekli.',
 'new-02':'Yeni metinde davranış, etkilenen kişi ve sonuç uygun görünüyor.',
 'new-03':'Bağlantısız işler için ret uygun.',
 'new-04':'Yanlış aday: baş kaldırmanın nedeni açıkça belirsizken notun neden olduğu uydurulmuş. Soruya geçmemeli.'
};
const lines=['# Güncel talimatla kısa ilişki denemesi','','8 daha önce denenmiş ve 4 yeni kısa metin kullanıldı. Beklenen kararlar ve ilişkiler modele gönderilmedi. Bu bir soru üretim denemesi veya öğretmen onayı değildir. Tekrar edilen sekiz metin yeni örneklerde başarı ölçümü sayılamaz.','','12 çağrı tamamlandı; 10 aday ve 2 ret çıktı. İnceleme kararı yine hiç verilmedi. En az dört adayda önemli anlam hatası var (ce-04, ce-08, ce-19, new-04). Yeni dört metnin ikisinde bağlantı doğru yönde, birinde ret uygun, belirsiz son metinde neden uyduruldu. Bu küçük deney genel başarı oranı değildir.','','Sonuç: Talimat değişikliği otomatik geçiş için yeterli olmadı. Sonraki soru yazımı denemesi öğretmenin doğruladığı veya düzelttiği ilişkilerle yapılmalı. Bağımsız çalışan modelin aday kararı doğrudan kabul edilmemeli.','','## Sonuçlar',''];
for(const row of report.results){
 const fixture=pack.cases.find(c=>c.id===row.id);
 lines.push(`### ${row.id} — ${row.title} (${fixture.previouslyTested?'tekrar':'yeni'})`,'',row.text,'',`Ön karar: ${fixture.provisionalDecision}. Model kararı: ${row.record?.decision||'hata'}.`);
 if(row.record){const r=row.record;lines.push('',`Gerekçe: ${r.reason}`,`İlişki: ${r.actor||'—'} → ${r.action||'—'} → ${r.affected||'—'} → ${r.effect||'—'}`,`Dayanak: ${r.sentenceIds.join(', ')||'—'}`);}
 if(row.error)lines.push('',`Hata: ${row.error}`);
 lines.push('',`Asistan incelemesi (öğretmen onayı değildir): ${reviews[row.id]}`);
 lines.push('');
}
lines.push('## Yöntem sınırı','','JSON ve kaynak kimliği kontrollerinin geçmesi anlam doğruluğunu kanıtlamaz. Ham yanıtlar ayrı JSON dosyasında korunur. Sonuçlar aktif havuza eklenmedi; öğretmen onayı verilmedi.');
fs.writeFileSync(path.join(__dirname,'../docs/guncel-iliski-denemesi.md'),lines.join('\n')+'\n');
console.log(report.summary);
