const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict'),ts=require('typescript');
require.extensions['.ts']=(m,f)=>m._compile(ts.transpileModule(fs.readFileSync(f,'utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022,esModuleInterop:true}}).outputText,f);
const pack=require('../app/sinavlar/character-effect-evaluation.json');
const teaching=require('../app/sinavlar/reading-teacher-example-pack.json');
const {sourceSentences,validateCharacterEffectEvidence}=require('../app/sinavlar/reading-evidence-records.ts');
assert.equal(pack.cases.length,20);assert.equal(new Set(pack.cases.map(c=>c.id)).size,20);assert.equal(pack.teacherApproved,false);
const knownTexts=new Set(teaching.records.flatMap(r=>[r.positive.passageText,r.negative.passageText,...r.evaluation.map(e=>e.passageText)]));
const counts={candidate:0,unsupported:0,review:0};
const lines=['# Bir kahramanın diğerine etkisi — 20 metinlik ön inceleme','','**Durum: öğretmen etiketleri bekleniyor. Model henüz bu setle çalıştırılmadı.** Metinler bu değerlendirme için özgün hazırlanmıştır; havuza veya öğretim örneklerine eklenmez.','','## Ölçme sözleşmesi','',pack.contract.target,'','Gerekli kayıt: davranışı yapan kişi, davranış, etkilenen diğer kişi, etki ve dayanak cümle kimlikleri. Yararlı veya zararlı etkiler olabilir. Kişileri yalnız iyilik/arkadaşlık diye nitelemek yeterli değildir.','','**Ret koşulları:**','',...pack.contract.reject.map(x=>'- '+x),'','**İncelemeye yönlendirme:**','',...pack.contract.review.map(x=>'- '+x),'','Aşağıdaki kararlar asistanın ön etiketidir. Öğretmen metnin uygunluğunu ve beklenen ilişkiyi değiştirebilir. “Aday” otomatik kabul veya soru onayı demek değildir.'];
for(const c of pack.cases){
 counts[c.provisionalDecision]++;const text=c.sentences.join(' ');assert.ok(!knownTexts.has(text));const records=sourceSentences(text);assert.equal(records.length,c.sentences.length);
 for(const s of records)assert.equal(text.slice(s.start,s.end),s.text);
 if(c.reference)validateCharacterEffectEvidence({decision:'candidate',reason:c.reason,...c.reference,sentenceIds:c.reference.sentenceIds},records);
 lines.push('',`## ${c.id} — ${c.title}`,'',...records.map(s=>`**${s.id}:** ${s.text.trim()}`),'',`**Ön karar:** ${c.provisionalDecision==='candidate'?'Uygun aday':c.provisionalDecision==='unsupported'?'Uygun değil':'Öğretmen incelemesi'}`,'',`**Gerekçe:** ${c.reason}`);
 if(c.reference)lines.push('',`**Beklenen ilişki:** ${c.reference.actor} → ${c.reference.action} → ${c.reference.affected} → ${c.reference.effect}`,'',`**Dayanak kimlikleri:** ${c.reference.sentenceIds.join(', ')}`);
}
const quotes='Dr. Selin geldi. “Burada bekle!” dedi.\nEfe bekledi.';for(const s of sourceSentences(quotes))assert.equal(quotes.slice(s.start,s.end),s.text);
assert.throws(()=>validateCharacterEffectEvidence({decision:'candidate',reason:'Var',actor:'A',action:'Bir iş',affected:'B',effect:'Etki',sentenceIds:['s99']},sourceSentences('Bir olay oldu.')));
assert.throws(()=>validateCharacterEffectEvidence({decision:'candidate',reason:'Var',actor:'',action:'',affected:'',effect:'',sentenceIds:[]},[]));
assert.equal(validateCharacterEffectEvidence({decision:'review',reason:'Bağ belirsiz',actor:'',action:'',affected:'',effect:'',sentenceIds:[]},[]).decision,'review');
lines.push('','## Sonraki aşama','','Önce bu etiketleri ve ilişkileri öğretmen doğrulayacak. Model istemine bu referans kararları veya beklenen ilişkiler verilmeyecek. Model yalnız kaynak cümleleri ve kısa ölçme sözleşmesinden ilişki adayı çıkaracak; öğretmen onayından sonra soru yazımı denenebilir. Kod cümle kimliğini ve kaynak aralığını doğrulayabilir, anlamın doğru olduğunu tek başına kanıtlayamaz.');
fs.writeFileSync(path.join(__dirname,'../docs/karakter-etkisi-20-metin-incelemesi.md'),lines.join('\n')+'\n');
console.log('20 ayrı metin hazır: '+JSON.stringify(counts)+'. Cümle aralıkları, kimlikler ve referans kayıt biçimi doğrulandı. Öğretmen onayı verilmedi.');
