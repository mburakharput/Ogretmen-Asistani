const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict'),ts=require('typescript');
require.extensions['.ts']=(m,f)=>m._compile(ts.transpileModule(fs.readFileSync(f,'utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022,esModuleInterop:true}}).outputText,f);
const {validateCharacterEffectEvidence}=require('../app/sinavlar/reading-evidence-records.ts');
const file=path.join(__dirname,'../docs/character-effect-extraction-results.json');
const d=JSON.parse(fs.readFileSync(file,'utf8')),pack=require('../app/sinavlar/character-effect-evaluation.json');
assert.ok(d.finishedAt);assert.equal(d.results.length,20);
const notes={
 'ce-01':['Anlam düzeltmesi','Etki, Dilan’ın kendisinin merdivenden çıkması değil, tek başına taşıyamadığı kutuyu yukarı çıkarabilmesidir. Başlangıç engelini gösteren s1 de dayanağa alınmalı.'],
 'ce-02':['Ad ve etki düzeltmesi','Yağı:Yağız adı bozulmuş. Asıl desteklenen etki önlüğünü ilikleyebilmesi; dışarı çıkabilmesi daha dolaylı bir sonuçtur.'],
 'ce-03':['Dil düzeltmesi','İlişki doğru yönde; Kütü:phaneye yazımı düzeltilmeli, davranış yol tarif etme olarak açıklaştırılmalı.'],
 'ce-04':['Yapan kişi düzeltmesi','Model suyu yapan olarak seçti. Bu kurgu için davranışı yapan Onur; su dökülmesi ara mekanizma. s1 de gerekli.'],
 'ce-05':['İncelemeye uygun aday','Bahçıvanın kasaları kaldırması ile Selda’nın ilerlemesi bağlantılı. Gerekçe dili sadeleştirilebilir.'],
 'ce-06':['İncelemeye uygun aday','Kerem’in topu saklaması ile Nalan’ın oyuna katılamaması bağlantılı.'],
 'ce-07':['Dil düzeltmesi','Seslendirme yerine durması için seslenme yazılmalı; Baran’ın durup yol değiştirmesi açıklaştırılabilir.'],
 'ce-08':['Dil düzeltmesi','Etki geçiremeden diye yarım kalmış; arabasını köprüden geçirememesi biçiminde tamamlanmalı.'],
 'ce-17':['Temkinli ret; sınır etiketi incelemesi','Model ilişki uydurmadı. Referans ön etiketi review idi; doğrudan ret de metinde nedensel bağ verilmemesine dayandırılabilir. Öğretmen bu ayrımı netleştirmeli.'],
 'ce-18':['Temkinli ret; sınır etiketi incelemesi','Gülümsemenin nedeni belirsiz. Model uydurma neden vermedi; inceleme yerine ret seçti.'],
 'ce-19':['Yanlış ilişki adayı','Giysilerin ıslak olduğu ve kurutulduğu söylenmiyor. Arabayla götürmenin kurutmayı hızlandırdığı uyduruldu. Soru üretimine geçmemeli; birden fazla olası neden inceleme gerektirir.'],
 'ce-20':['Temkinli ret; sınır etiketi incelemesi','İşaretin etkisi açık değil. Model ilişkiyi tamamlamadı; inceleme yerine ret seçti.']
};
const lines=['# 20 metinde yalnız ilişki ve kanıt çıkarma — sonuçlar','','**Soru üretilmedi. İkinci model kullanılmadı. Öğretmen onayı verilmedi.** Yeni kısa ölçme talimatı ve bir olumlu/bir olumsuz öğretim örneğiyle yalnız Qwen3:4b çalıştırıldı. Beklenen etiketler ve referans ilişkiler modele gönderilmedi.','','20 kaydın tamamı JSON ve cümle kimliği kontrollerinden geçti. Model **9 ilişki adayı ve 11 ret** verdi; inceleme kararı hiç vermedi. Ön etiketlerle 16 karar eşleşti. **Bu %80 anlam doğruluğu değildir:** kişi, etki ve dayanak seçimi yanlış olan kayıtlar da aynı karar etiketini taşıyabilir. Ön etiketler de öğretmen tarafından henüz kesinleştirilmiş değildir.','','Sekiz uygun örnekte ilişki adayı çıktı, sekiz uygun olmayan örnekte ret geldi. Dört sınır örneğinin üçünde temkinli ret, birinde uydurma etki oluştu. Kısa özgün metinlerle yapılan bu sonuç, havuzdaki daha uzun metinlerin güvenilir biçimde işlendiğini veya soru üretiminin başarılı olduğunu kanıtlamaz.','','| Kayıt | Model kararı | Asistan incelemesi |','|---|---|---|'];
for(const r of d.results){
 const fixture=pack.cases.find(c=>c.id===r.id);const [classification,note]=notes[r.id]||['Ret incelemeye uygun','Metinde başka kişi üzerindeki etki belirtilmemiş; model bağlantı uydurmadı.'];
 r.assistantReview={classification,note,teacherApproved:false};
 if(fixture.reference){
  r.assistantProposal=validateCharacterEffectEvidence({decision:'candidate',reason:fixture.reason,...fixture.reference},r.sentences);
  r.assistantProposalTeacherApproved=false;
 }
 lines.push(`| ${r.id} — ${r.title} | ${r.record?.decision||'Hata'} | ${classification} |`);
}
lines.push('','## Tek tek kayıtlar','','Aşağıda ham model kaydı ve asistanın düzeltme önerisi ayrıdır. Modelin ham alanları değiştirilmedi. Cümle kimlikleri kaynak aralıklarından alınır; bunların geçerli olması ilişkinin doğru olduğunu garanti etmez.');
for(const r of d.results){
 lines.push('',`### ${r.id} — ${r.title}`,'',...r.sentences.map(s=>`**${s.id}:** ${s.text.trim()}`),'',`**Model kararı:** ${r.record.decision}`,'',`**Model gerekçesi:** ${r.record.reason}`);
 if(r.record.decision==='candidate')lines.push('',`**Model ilişkisi:** ${r.record.actor} → ${r.record.action} → ${r.record.affected} → ${r.record.effect}`,'',`**Model dayanakları:** ${r.record.sentenceIds.join(', ')}`);
 lines.push('',`**Asistan incelemesi:** ${r.assistantReview.note}`);
 if(r.assistantProposal){const p=r.assistantProposal;lines.push('',`**Düzeltilmiş öneri:** ${p.actor} → ${p.action} → ${p.affected} → ${p.effect}`,'',`**Önerilen dayanaklar:** ${p.sentenceIds.join(', ')}`);}
}
const totalSeconds=d.results.reduce((n,r)=>n+r.elapsedSeconds,0);const times=d.results.slice(1).map(r=>r.elapsedSeconds);
d.assistantSummary={teacherApproved:false,proposedRelationRecords:8,unsafeCandidateIds:['ce-19'],boundaryDecisionIds:['ce-17','ce-18','ce-20'],totalMeasuredSeconds:Math.round(totalSeconds*10)/10};
lines.push('','## Süre ve yöntem sınırları','',`İlk çağrı: ${d.results[0].elapsedSeconds} saniye. Sonraki çağrılar: ${Math.min(...times)}–${Math.max(...times)} saniye. Tek tek ölçülen sürelerin toplamı: ${d.assistantSummary.totalMeasuredSeconds} saniye. Model bu turda bellekte tutuldu; model yükleme, istem işleme ve yanıt üretim süreleri ham kayıtta ayrıca bulunur.`,'','Önceki 15 eşleşme uzun hazır metinlerde, farklı istemler ve ikinci modelle çalıştırılmıştı. Bu turu onlarla doğrudan bir başarı yüzdesi karşılaştırması sayamayız. Bu tur kısa metinde ilişki çıkarmanın ayrı aşama olarak uygulanabilirliğini sınar.','','## Sonraki geçiş','','Öğretmen önce sekiz düzeltilmiş öneriyi ve dört sınır metnindeki kararları incelemeli. Onaylanmış kayıt olmadan otomatik soru üretimine geçilmez. Sonraki turda yalnız öğretmen onaylı kişi–davranış–diğer kişi–etki kayıtları ve bunların kaynak cümleleriyle kısa soru yazımı denenebilir. Aynı kayıtlar modelin soru, cevap ve puanlamasını birbirine bağlamalı.','','Ham kayıt: `character-effect-extraction-results.json`. Çalıştırma: `node scripts/run-character-effect-extraction.cjs` (ham dosyayı günceller). Bu çalışma aktif soru veya metin havuzuna veri eklemedi; GitHub’a gönderilmedi.');
fs.writeFileSync(file,JSON.stringify(d,null,2)+'\n');fs.writeFileSync(path.join(__dirname,'../docs/20-metin-iliski-cikarma-sonuclari.md'),lines.join('\n')+'\n');
console.log(d.summary);console.log(d.assistantSummary);
