const fs=require('node:fs');
const data=require('../app/sinavlar/reviewed-literacy-question-data.json');
const titles=require('../docs/TO56b-tum-havuz-sonuclari-2026-10-17.json').texts;
const catalog=require('../app/sinavlar/approved-literacy-blueprints.json').records;
const totals={};
for(const e of data.entries)for(const r of e.records){const key=r.taskId.split(':').pop();totals[key]??={texts:0,candidates:0,unsupported:0};if(r.status==='ready')totals[key].texts++;else if(r.status==='unsupported')totals[key].unsupported++;totals[key].candidates+=r.candidates.length;}
let report='# T.O.5.20 — Genişletilmiş söz varlığı kayıtları\n\n';
report+=`Veri sürümü: ${data.version}. Öğretmen onayı bekleyen soru taslaklarıdır.\n\n`;
report+='| Kurgu | Hazır soru bulunan metin | Soru seçeneği | İncelenip uygun hedef bulunmayan metin |\n|---|---:|---:|---:|\n';
for(const [key,t] of Object.entries(totals))report+=`| ${key} | ${t.texts} | ${t.candidates} | ${t.unsupported} |\n`;
report+='\nTek metne bağlı üç kurgunun bütün 61 metinde taraması tamamlandı. A/K01de her metin hazırdır. B/K01de 51 metinde 56 soru, 10 metinde bağımsız uygun hedef doğrulanmadığı kararı vardır. B/K03te 26 metinde 66 alternatif, 35 metinde gerekçeli olumsuz kapsam kararı vardır. Olumsuz karar diğer kurguları veya tek sözcüğün mecaz anlamını reddetmez. K03 kararı parçaların düz anlamından ayrılan kalıplaşmış bütün anlamını ölçme koşuluna ilişkindir. K02 gerçek başvuru kaynağı ve karşılaştırma kaydı gerektirdiği için bu çalışmada açılmadı; tamamlandı sayılmaz. Yeni metinlerde kayıt bulunmaması uygunsuzluk kararı değildir.\n\n';
report+='Bir metinde bulunan farklı ilişkiler ve deyimler ayrı hedeflerdir. Aynı deyimin anlamdan söze ve sözden anlama yönleri alternatif sayılır; aynı sınava birlikte alınamaz. Anlamı açıklama sorularında yalnız kısa bir karşılık değil, metindeki kullanımla bağ da beklenir. Eski söyleyişli şiirlerde çıkarılması mümkün olmayan tarihî sözcük anlamı soruda kısa bir bilgiyle desteklenir.\n\n';
report+='Yeni metin veya değişmiş kaynak gövdesi otomatik hazır sayılmaz. Başlık değişikliği kaydı bozmaz. Bütün sorular seçili kurgu altında birlikte gösterilir; model çağırılmaz.\n\n';
report+='Doğrulama: 61 kaynak, 189 aday, 45 olumsuz kapsam kararı, 138 sunucu tarafı ekran gösterimi, gerçek API işleyicisinde 244 istek; sıfır model/ağ çağrısı. Her kalıplaşmış söz grubunun iki yönü ve bir metindeki farklı grupların birlikte seçilebilmesi denetlendi. Olumsuz karar, henüz incelenmemiş metinden ve kaynak değişikliği hatasından ayrıldı; çelişkili olumsuz kayda aday ekleme denemesi reddedildi. Gerçek tarayıcı etkileşimi denenmedi.\n\n';
for(const e of data.entries){
 report+=`## ${titles.find(t=>t.textId===e.textId)?.title||e.textId}\n\n`;
 for(const r of e.records){
  report+=`### ${r.taskId.split(':').pop()} — ${catalog.find(b=>b.id===r.taskId).title}\n\n`;
  if(r.status==='unsupported')report+=`**İnceleme kararı:** Bu kaynak sürümünde bu kurguya uygun hedef doğrulanmadı. ${r.reason}\n\n`;
  for(const [n,c] of r.candidates.entries())report+=`**${n+1}. Soru:** ${c.question}\n\n**Cevap:** ${c.answer}\n\n**Kaynak ifadeler:** ${c.evidence.map(s=>'“'+s.quote+'”').join(' · ')}\n\n**Ölçütler:** ${c.criteria.join(' ')}\n\n`;
 }
}
fs.writeFileSync('docs/TO520-kapsam-kararlari-soru-cevap-2026-10-17.md',report);
console.log(totals);
