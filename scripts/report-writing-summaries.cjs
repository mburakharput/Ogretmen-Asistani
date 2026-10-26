const fs=require('node:fs');
const data=require('../app/sinavlar/reviewed-writing-summary-data.json');
const titles=require('../docs/TO56b-tum-havuz-sonuclari-2026-10-17.json').texts;
const catalog=require('../app/sinavlar/approved-literacy-blueprints.json').records;
let out='# T.Y.5.10 — Yazılı özetleme incelemesi\n\n';
out+=`Veri sürümü: ${data.version}. 61 kaynak üç yazma kurgusu için değerlendirildi: 55 metinde 165 alternatif basamak taslağı, altı kısa/eksik şiir seçkisinde 18 gerekçeli olumsuz kurgu kararı. Şiir türüne genel yasak değildir.\n\n`;
out+='| Bileşen | Yazılı ürün | Biçim | Hazır kaynak |\n|---|---|---|---:|\n| T.Y.5.10/a | Temel içerik ve anlatma sırasını açıklayan hazırlık planı | Paragraf | 55 |\n| T.Y.5.10/b | Öze göre bilgi/ayrıntı seçimini açıklayan yazı | Paragraf | 55 |\n| T.Y.5.10/c | Kendi cümleleriyle bağlantılı ve özlü özet | Paragraf | 55 |\n\n';
out+='Resmî kapsam: olay/bilgi/durumu çözümleme; önemli–önemsiz bilgileri sınıflandırma; önemli bilgileri kronolojik veya düşünce akışına göre kendi cümleleriyle yazma. Hazırlık planı bitmiş özet değildir. Örnek seçimler ve özetler tek doğru metin sayılmaz. Sabit kelime/cümle sayısı veya kaynağın bütün cümlelerini aynen kullanma şartı yoktur.\n\n';
out+='Mevcut metin incelemesi ve kaynak dayanakları okuma özetlemesiyle ortaktır; bu ortaklık yeni bağımsız bilgi sayısı olarak sunulmaz. Yazma soruları ve ölçütleri yazılı hazırlık, seçimin yazılı açıklaması ve yazılı ürün için ayrı düzenlendi. Aynı kaynakta T.O.5.21 ve T.Y.5.10un altı basamağı ortak özetleme grubundadır. Bu alternatifler aynı sınavda birlikte seçilmez; ortak kanıt iki bağımsız başarı diye puanlanmaz. Aynı metnin farklı hedefli soruları ve farklı metinlerin özetleri kullanılabilir.\n\n';
out+='Kayıtlar kaynak gövdesi, sınıf, tür ve katalog sürümüne bağlıdır. Başlık değişikliği korunur; gövdesi değişmiş veya yeni metne hazır karar taşınmaz. Onay öğretmene aittir. Yazma taslaklarında T.Y. çıktı kodu katalogdan alınır; okuma beceri önekinden türetilmez. Onay görünümü seçili çıktıdaki yazma bileşenlerini de kapsar.\n\n';
out+='Doğrulama: 61 kaynak, 165 aday, 18 olumsuz kurgu kararı, 165 sunucu tarafı ekran gösterimi, gerçek API işleyicisinde 366 istek. Ayrıca 165 aday ortak hazırlama işlevinden model çağrısı yasaklanarak açıldı. Yazma–okuma eşleşmesi, yanlış beceri kimliğinin reddi, T.Y. çıktı kodu, paragraf biçimi, öğretmen onayı, sınav uygunluğu, okuma–yazma tekrarları ve bağımsız söz varlığı sorusuyla birlikte seçilebilme denetlendi. Model/ağ çağrısı yok. Gerçek tarayıcı etkileşimi denenmedi.\n\n';
for(const entry of data.entries){
 out+='## '+titles.find(t=>t.textId===entry.textId).title+'\n\n';
 if(entry.records.every(r=>r.status==='unsupported')){out+='**Üç kurgu için karar:** '+entry.records[0].reason+'\n\n';continue;}
 for(const record of entry.records){
  out+='### '+record.taskId.split(':').pop()+' — '+catalog.find(b=>b.id===record.taskId).title+'\n\n';
  for(const c of record.candidates)out+='**Soru:** '+c.question+'\n\n**Örnek cevap:**\n\n'+c.answer+'\n\n**Ölçütler:**\n\n'+c.criteria.map(x=>'- '+x).join('\n')+'\n\n';
 }
}
fs.writeFileSync('docs/TY510-yazili-ozetleme-soru-cevap-2026-10-17.md',out);
console.log('61-source writing-summary review report written.');
