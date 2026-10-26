const fs=require('node:fs');
const data=require('../app/sinavlar/reviewed-reading-summary-data.json');
const titles=require('../docs/TO56b-tum-havuz-sonuclari-2026-10-17.json').texts;
const catalog=require('../app/sinavlar/approved-literacy-blueprints.json').records;
let out='# T.O.5.21 — Özetleme incelemesi\n\n';
out+=`Veri sürümü: ${data.version}. 61 metnin her biri üç kurgu için incelendi. 55 metinde 165 basamak taslağı var; altı kısa şiir seçkisinde her kurgu için gerekçeli olumsuz karar kaydedildi. Karar bu seçkinin kapsamına aittir; bütün şiirlerin özetlenemeyeceği anlamına gelmez.\n\n`;
out+='| Bileşen | Ölçülen iş | Hazır metin | Biçim |\n|---|---|---:|---|\n| T.O.5.21/a | Temel olay/bilgileri ve akışı belirleme | 55 | Madde listesi |\n| T.O.5.21/b | Korunacak bilgiyle çıkarılabilir ayrıntıyı ayırma | 55 | Madde listesi |\n| T.O.5.21/c | Kendi sözleriyle özlü ve bütünlüklü anlatma | 55 | Paragraf |\n\n';
out+='Sorularda cevaplanmış bir bilgi listesi verilmez. B seçimi ve C özeti örnektir; anlamı koruyan başka seçim ve anlatımlar kabul edilir. Sabit kelime/cümle sayısı yoktur. Cevaplarda karakter iddiası gerçek olay yapılmaz, efsane tarihî kayıt diye sunulmaz ve bilimsel koşulların olasılık/sınırlılık ifadeleri korunur. Özel ad, terim ve metnin temel kısa sözü aynen kalabilir; kaynak metnin tamamını kopyalamak özet sayılmaz.\n\n';
out+='A/B hazırlığı ile C sonucu aynı metin üzerinde aynı özetleme çalışmasının alternatif kayıtlarıdır. Aynı sınava birlikte alınmaz; böylece ortak içerik üç bağımsız başarı sayılmaz. Diğer metinlerin özeti ve aynı metnin başka hedefli soruları bu gruptan bağımsızdır. Sorular öğretmen onayı bekler. Yeni veya gövdesi değişmiş metne bu kararlar taşınmaz; kişisel başlık değişikliği korunur.\n\n';
out+='C paragraf biçimi hem otomatik menüde hem istek işleyicisinde seçilir. Kayıtlı bütün sorulara kısa cevap zorlayan kısıtlama kaldırıldı; mevcut söz varlığı ve doğrudan bilgi kayıtlarının biçimleri korunur. Her veri kümesi kendi sürümüyle doğrulanır. Model çağrılmaz.\n\n';
out+='Doğrulama: 61 kaynak, 165 aday, 18 olumsuz kurgu kararı, 165 sunucu tarafı ekran gösterimi, gerçek API işleyicisinde 366 istek. Biçim, kaynak değişikliği, yeni metin, sınıf, başlık, onaysız kayıt, örnek özetin kaynaktan kısa olması ve aynı özetleme grubunun sınavda tekrar sayılması denetlendi. Sıfır model/ağ çağrısı. Gerçek tarayıcı etkileşimi denenmedi.\n\n';
for(const e of data.entries){
 out+='## '+titles.find(t=>t.textId===e.textId).title+'\n\n';
 if(e.records.every(r=>r.status==='unsupported')){out+='**Üç kurgu için karar:** '+e.records[0].reason+'\n\n';continue;}
 for(const r of e.records){out+='### '+r.taskId.split(':').pop()+' — '+catalog.find(b=>b.id===r.taskId).title+'\n\n';for(const c of r.candidates){out+='**Soru:** '+c.question+'\n\n**Örnek cevap:**\n\n'+c.answer+'\n\n**Ölçütler:**\n\n'+c.criteria.map(v=>'- '+v).join('\n')+'\n\n';}}
}
fs.writeFileSync('docs/TO521-ozetleme-soru-cevap-2026-10-17.md',out);
console.log('61-source summary report written.');
