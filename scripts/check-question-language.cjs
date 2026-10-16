const fs=require('node:fs'),assert=require('node:assert/strict'),ts=require('typescript');
require.extensions['.ts']=(m,f)=>m._compile(ts.transpileModule(fs.readFileSync(f,'utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022,esModuleInterop:true}}).outputText,f);
const surface=require('../app/sinavlar/surface-meaning-reviews.json'),processData=require('../app/sinavlar/reading-process-question-data.json');
const texts=require('./reviewed-reading-fixtures.cjs')('process');
const {processReadingQuestion}=require('../app/sinavlar/reading-process-questions.ts');
const row=(data,suffix,task)=>data.texts.find(t=>t.textId.endsWith(suffix)).records.find(r=>r.taskId===task);
const goat=row(surface,'B002','reviewed-reading:T.O.5.6:a:3').drafts[0];
assert.equal(goat.question,'Metne göre keçiler otlarken göz bebekleri hangi durumda yatay kalmaktadır?');
assert.equal(goat.answer,'Başlarını otlara doğru eğdiklerinde bile.');
assert.ok(!/nereye|nasıl eğ/u.test(goat.question));
assert.ok(goat.criteria.every(c=>/eğilmesi koşulunu/u.test(c.criterion)),'Puan yönü tek başına değil, açık koşulu bulmaya verilir.');
const audience=row(surface,'B009','reviewed-reading:T.O.5.6:a:4').drafts[0];
assert.ok(!audience.question.includes('Kitap getirmeyenler'),'Soru içinde hedef kitlenin bir bölümü öğrenciye söylenmez.');
assert.ok(audience.acceptedAlternatives.includes('İsteyen herkes.'));
assert.equal(audience.criteria.length,1,'Aynı kapsamı eksiksiz karşılayan kısa cevap tekrar ettirilmez.');
assert.equal(row(surface,'B010','reviewed-reading:T.O.5.6:a:3').drafts.length,0,'Cevabını içinde veren koşul sorusu tekrar açılmaz.');
const leaf=row(processData,'B001','reviewed-reading:T.O.5.1:a:1').drafts[0];assert.ok(leaf.answer.includes('besin üretmesinde'),'Klorofilin işlevine ilişkin cevapta gerçekten işlev bilgisi bulunur.');
const mail=row(processData,'B011','reviewed-reading:T.O.5.3:a:1').drafts[0];assert.ok(mail.answer.startsWith('3. bölümü'));assert.ok(mail.evidence.some(s=>s.includes('katalogda arama')),'Başlık veya hitap satırı, ziyaret isteğinin yerine geçmez.');
const tree=row(processData,'turkish-myth-uygur-tree-v1','reviewed-reading:T.O.5.3:a:1').drafts[1];assert.ok(tree.answer.startsWith('3. bölümü'));assert.ok(tree.evidence.some(s=>s.includes('büyütmüş')));
const medal=row(processData,'maarif-local-history-v1-O002','reviewed-reading:T.O.5.3:a:1').drafts[1];assert.ok(medal.answer.startsWith('2. ve 3. bölümleri'),'Madalya sürecinin sonraki bölümü atlanmaz.');
assert.ok(medal.evidence.some(s=>s.includes('torunlarına')));
const hoca=row(processData,'N006','reviewed-reading:T.O.5.1:a:1').drafts[1];assert.ok(!hoca.question.includes('gülenlere'),'Metinde olmayan gülme davranışı soruya eklenmez.');assert.ok(hoca.answer.includes('Ya tutarsa?'));
for(const collection of [surface,processData])for(const text of collection.texts)for(const record of text.records)for(const draft of record.drafts){
 assert.ok((/\?$|(?:açıklayınız|belirtiniz|yazınız|kullanınız)\.$/u.test(draft.layout?.prompt||draft.question)),text.title+' tamamlanmış soru');
 assert.ok(!/ifadeyi (?:metinden )?yaz|gösteren iki ifadeyi|\[[^\]]+\]|Öğrenmek istediğin konu:/u.test(draft.question),text.title+' dolambaçlı veya eksik soru');
 assert.ok(draft.evidence.every(q=>text.sourceText.includes(q)||(record.taskId.startsWith('reviewed-reading:T.O.5.4:')&&text.title.includes(q))),text.title+' gerçek kaynak');
}
for(const suffix of ['B011','turkish-myth-uygur-tree-v1']){
 const passage=texts.find(t=>t.id.endsWith(suffix));
 const entry=processData.texts.find(t=>t.textId===passage.id);
 for(const r of entry.records)for(const d of r.drafts){const q=processReadingQuestion(passage,r.taskId,'short-open','standard',d.id);assert.ok(q.supported);assert.ok(!q.prompt.startsWith('Durum:'));}
}
console.log('Keçi koşulu, cevabı ele verme, kısa kabul cevabı, gerçek amaç dayanakları ve bölüm eşleştirmeleri için dil/içerik gerileme kontrolleri geçti. Bu kontroller dilsel kusursuzluk garantisi değildir.');
