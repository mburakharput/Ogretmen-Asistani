// A disposable preview artifact; never writes to the teacher's question pool.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict'),ts=require('typescript');
for(const ext of ['.ts','.tsx'])require.extensions[ext]=(m,f)=>m._compile(ts.transpileModule(fs.readFileSync(f,'utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022,jsx:ts.JsxEmit.ReactJSX,esModuleInterop:true}}).outputText,f);
const root='../app/sinavlar/';
const bank=require(root+'prepared-reading-texts.ts').preparedReadingTexts;
const {recordedReadingSelection}=require(root+'recorded-reading-drafts.ts');
const {approvedBlueprint}=require(root+'approved-literacy-catalog.ts');
const {selectCompatibleReadingQuestions}=require(root+'reading-stimulus-compatibility.ts');
const {questionErrors}=require(root+'model.ts');
const shuffle=items=>{const a=[...items];for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;};
const directTask='reviewed-reading:approved-2026-10-17:T.O.5.6/b/K01';
const wordTask='reviewed-reading:approved-2026-10-17:T.O.5.20/b/K04';
function candidates(text,task){const b=approvedBlueprint(task);const result=recordedReadingSelection({passage:text,year:'2026–2027',taskId:task,taskName:b.title,skillId:b.skillId,questionType:'short-open',variationId:'standard'});assert.deepEqual(result.issues,[]);return result.drafts.map(d=>d.question);}
// One source for the three ready slots keeps this sample compact on A4.
const options=shuffle(bank).map(text=>({text,direct:candidates(text,directTask),words:candidates(text,wordTask).filter(q=>q.layout?.entries?.length>=4)})).filter(x=>x.direct.length>=2&&x.words.length);
const source=options.find(x=>selectCompatibleReadingQuestions(shuffle(x.direct),[{outcome:'T.O.5.6',count:2}]).length===2);
assert.ok(source,'No source with two independent direct-information targets');
const qs=[...selectCompatibleReadingQuestions(shuffle(source.direct),[{outcome:'T.O.5.6',count:2}]),shuffle(source.words)[0]];
for(const q of qs){assert.deepEqual(questionErrors(q),[]);assert.equal(q.approved,false);}
const wordEntries=qs[2].layout.entries;assert.ok(wordEntries.length>=4);
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const lines=s=>esc(s).replace(/\n/g,'<br>');
const title='5. sınıf Türkçe · 1. dönem 1. yazılı · Senaryo 1';
const header=`<header><small>DENEME ÖNİZLEMESİ · ÖĞRETMEN İNCELEMESİ BEKLER</small><h1>${title}</h1><p>Adı soyadı: .................................................. &nbsp; Sınıf / No: ................</p></header>`;
const html=`<!doctype html><html lang="tr"><meta charset="utf-8"><title>Hazır taslaklarla sınav önizlemesi</title><style>
*{box-sizing:border-box}body{margin:0;background:#e8edf4;color:#172033;font:14px/1.5 Georgia,serif}.tools{max-width:850px;margin:20px auto;padding:18px;background:white;border-radius:12px;font-family:Arial,sans-serif}.tools h2{margin:0 0 8px;font-size:19px}.tools p{margin:5px 0}.tools button{padding:10px 18px;margin-top:8px;cursor:pointer}.sheet{width:210mm;min-height:297mm;margin:20px auto;padding:15mm;background:white;box-shadow:0 2px 12px #0002}header{border-bottom:2px solid #26354a;margin-bottom:12px}header small{font:10px Arial;letter-spacing:1px}h1{font-size:17px;margin:6px 0}h2{font-size:16px;margin:10px 0}p{margin:7px 0}.passage{font-size:13px;line-height:1.55;text-align:justify}.question{margin:12px 0;break-inside:avoid}.question strong{font-size:13px}.answerline{height:24px;border-bottom:1px dotted #9da5af}.word{display:grid;grid-template-columns:1fr 145px;gap:10px;font-size:12px;margin:7px 0}.word span:last-child{border-bottom:1px dotted #888}.missing{border:1px dashed #bb852e;background:#fffaf0;padding:10px;font:12px/1.5 Arial;margin-top:14px}.key{font:13px/1.6 Arial}.key article{border-bottom:1px solid #ccd3dd;padding:12px 0}.tag{font-size:11px;color:#596778}.notice{font:12px/1.5 Arial;background:#fff5db;padding:10px}.footer{font:10px Arial;color:#637084;margin-top:14px}@page{size:A4;margin:0}@media print{body{background:white}.tools{display:none}.sheet{margin:0;box-shadow:none;break-after:page}.sheet:last-child{break-after:auto}}
</style><div class="tools"><h2>Hazır taslaklarla rastgele deneme</h2><p>Senaryonun 6 sorusundan <b>3'ü hazır kayıtlardan seçildi</b>. Görsel okuma, yazmada söz varlığı ve yazım/noktalama soruları eksik.</p><p>Bu, tamamlanmış MEB sınavı değildir. Öğretmen onayı ve puan dağılımı yapılmadı; hiçbir hesap kaydı değiştirilmedi.</p><button onclick="window.print()">Yazdır / PDF olarak kaydet</button></div>
<section class="sheet">${header}<div class="notice">Kısmi taslak: 3 hazır soru / 6 gerekli soru. Eksik sorular aşağıda belirtilmiştir.</div><h2>${esc(source.text.title)}</h2><div class="passage">${source.text.text.split('\n\n').map(p=>`<p>${esc(p)}</p>`).join('')}</div>
${qs.slice(0,2).map((q,i)=>`<div class="question"><strong>${i+1}. ${esc(q.text)}</strong><div class="answerline"></div><div class="answerline"></div></div>`).join('')}
<div class="question"><strong>3. ${esc(qs[2].layout.prompt)}</strong>${wordEntries.map((w,i)=>`<div class="word"><span>${i+1}. ${esc(typeof w==='string'?w:w.meaning||w.clue||w.definition||'')}</span><span></span></div>`).join('')}</div>
<div class="missing"><b>Tamamlanması gereken senaryo soruları</b><br>4. T.O.5.7 · Görselle iletilen anlamı belirleme<br>5. T.Y.5.13 · Yazıda söz varlığını kullanma<br>6. T.Y.5.16 · Yazım ve noktalama kurallarını uygulama<br>Bu alanlar için hazır soru eklenmedi; yerlerine başka çıktıdan soru konmadı.</div><div class="footer">Kaynak: ${esc(source.text.author||'Hazırlanmış metin havuzu')} · Rastgele seçim: ${new Date().toISOString()}</div></section>
<section class="sheet key"><h1>Öğretmen incelemesi · Cevaplar ve ölçütler</h1><p class="notice">İlk sayfa öğrenci kâğıdı denemesidir. Bu sayfada hazır üç sorunun cevapları ve kendi kayıtlarındaki ölçütler yer alır. Toplam 100 puanlık sınav puanlaması yapılmamıştır.</p>${qs.map((q,i)=>`<article><div class="tag">${esc(q.outcome)} · ${esc(q.name)}</div><h2>${i+1}. ${esc(q.text)}</h2><p><b>Cevap:</b> ${lines(q.answer)}</p><p><b>Kayıttaki ölçütler:</b><br>${lines(q.rubric)}</p></article>`).join('')}</section></html>`;
const dir=path.resolve(__dirname,'../public/onizlemeler');fs.mkdirSync(dir,{recursive:true});fs.writeFileSync(path.join(dir,'hazir-taslak-senaryo-1.html'),html);
fs.writeFileSync(path.join(dir,'hazir-taslak-senaryo-1.json'),JSON.stringify({title,complete:false,required:6,selected:3,textId:source.text.id,questions:qs,missing:['T.O.5.7','T.Y.5.13','T.Y.5.16']},null,2));
console.log(JSON.stringify({title:source.text.title,questions:qs.map(q=>q.text),wordEntries},null,2));
