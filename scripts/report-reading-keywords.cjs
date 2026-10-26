const fs=require('node:fs');
const data=require('../app/sinavlar/reviewed-reading-keyword-data.json');
const titles=require('../docs/TO56b-tum-havuz-sonuclari-2026-10-17.json').texts;
let out='# T.O.5.15 — Anahtar kelimeler ve metinle ilişkileri\n\n';
out+='61 kaynak tek tek değerlendirildi; iki bileşen için 183 alternatif görev hazırlandı. Bu sayı 122 bağımsız içerik değildir. Her kaynak için tek bütün metin hedefi vardır. A seçimi, B öğrencinin seçtiği veya hazır verilen uygun kelimelerin temsil ilişkisini ölçer; aynı sınavda birlikte seçilmez. Öğretmen onayı bekler.\n\n';
out+='Söz varlığı alanındaki bütün sözcükler anahtar kelime değildir. Örnekler temel olay, bilgi veya duyguyu temsil eder. Metinde aynen geçmeyen uygun kavramlar ve kısa söz grupları kabul edilir. Sabit kelime sayısı veya kapalı doğru liste yoktur. B sorusu bağımsız açılabilsin diye öğrenciden seçimini de yazması istenir; seçime yeniden puan verilmez, yalnız metinle kurduğu bağ değerlendirilir.\n\n';
out+='Kısa şiirler de yalnız verilen seçki kapsamında incelendi. Ala Geyik’in son dizelerindeki belirsiz kişi belirlenmez; Yunus seçkilerindeki seslenilen kişiye kaynakta olmayan kimlik yüklenmez. Efsaneler tarihî belge, karakter iddiaları anlatıcı gerçeği yapılmaz. Yeni veya gövdesi değişen metin yeniden inceleme bekler.\n\n';
out+='Kontrol: 122 ekran sunumu ve 244 gerçek API isteği; kaynak/sınıf/katalog değişikliği, başlık değişikliği, biçim, öğretmen onayı ve aynı hedefin tekrar seçimi denetlendi. Model/ağ çağrısı yok; canlı tarayıcı etkileşimi denenmedi.\n\n';
for(const e of data.entries){out+='## '+titles.find(t=>t.textId===e.textId).title+'\n\n';for(const r of e.records){const c=r.candidates[0];out+='### '+r.taskId.split(':').pop()+'\n\n**Soru:** '+c.question+'\n\n**Örnek cevap:**\n\n'+c.answer+'\n\n**Ölçütler:**\n\n'+c.criteria.map(x=>'- '+x).join('\n')+'\n\n';}}
fs.writeFileSync('docs/TO515-anahtar-kelimeler-soru-cevap-2026-10-17.md',out);
