const fs=require('node:fs'),crypto=require('node:crypto'),ts=require('typescript');
require.extensions['.ts']=(m,f)=>m._compile(ts.transpileModule(fs.readFileSync(f,'utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022,esModuleInterop:true}}).outputText,f);
const bank=require('../app/sinavlar/prepared-reading-texts.ts').preparedReadingTexts;
const plans=require('./writing-conventions-plans.cjs');
const locks=require('./writing-vocabulary-source-locks.json');
const catalogue=require('../app/sinavlar/approved-literacy-blueprints.json');
const prefix='approved-writing:2026-10-17:T.Y.5.16/';
const entries=locks.map(({index,textId,sha256})=>{
 const source=bank.find(t=>t.id===textId),plan=plans[index];
 if(!source||!plan||crypto.createHash('sha256').update(source.text).digest('hex')!==sha256)throw Error('Source needs a fresh editorial review: '+textId);
 const evidence=[{quote:source.text,start:0,end:source.text.length}];
 const contexts=[plan,...plan.alternatives||[]];
 const punctuation=contexts.map((context,n)=>({id:`dialogue-${n+1}`,repeatGroup:`dialogue-${n+1}`,assessmentGroup:`writing-conventions:dialogue-${n+1}`,question:`${context.instruction} Bir kişi soru sorsun, diğeri yanıtlasın. Her konuşmayı satır başına alıp konuşma çizgisi ve gereken işaretleri kullanınız.`,answer:`Örnek konuşma:\n— ${context.question}\n— ${context.reply}\n\nBu, yeni yazma görevi için bir örnektir; kaynak alıntısı veya tek doğru konuşma değildir. Aynı duruma uygun başka konuşmalar kabul edilir.`,criteria:['Her konuşmayı ayrı satıra alıp başında uzun çizgiyi konuşmayı gösterecek biçimde kullanması.','Soru bildiren cümlenin sonuna soru işareti koyması. Söyleyişe göre diğer cümle sonu işaretlerini uygun kullanması; soruda istenmeyen işaretleri zorla eklememesi.'],evidence,writingTargets:{kind:'dialogue',rules:['dialogue-dash','question-mark','sentence-ending']}}));
 if(plan.listing)punctuation.push({id:'list-in-paragraph',repeatGroup:'list-in-paragraph',assessmentGroup:'writing-conventions:list-in-paragraph',question:plan.listing.question,answer:`Örnek paragraf: ${plan.listing.example}\n\nAynı bilgileri kendi cümleleriyle sıralayan farklı paragraflar kabul edilir.`,criteria:['Eş görevli unsurları aynı cümlede sıralarken gerekli yerlerde virgül kullanması; son unsuru bağlayan ve sözünün önüne veya arkasına gereksiz virgül koymaması.','Cümlelerin sonuna anlamlarına uygun işaret koyması; sıralamayı, anlamı bölecek gereksiz işaretlerle parçalamaması.'],evidence,writingTargets:{kind:'enumeration',rules:['enumeration-comma','sentence-ending']}});
 const spellingCriteria=['Cümlelerini büyük harfle başlatması.'];
 if(plan.names.length)spellingCriteria.push(`Görevde kullandığı adları ve varsa belirli tarih bildiren ay/gün adlarını uygun büyük harflerle yazması. Örnekteki adlar: ${plan.names.join(', ')}. Öğrencinin kendisinin ad verdiği görevlerde bu adları aynen kullanması gerekmez.`);
 if(plan.numbers.length)spellingCriteria.push(`Görevde istenen sayıları belirtilen biçimde, sözcükleri veya rakamları doğru ayırarak yazması. Örnekteki kullanımlar: ${plan.numbers.join(', ')}. Sayının yazımı ölçülür; metin bilgisini hatırlama ayrıca puanlanmaz.`);
 if(spellingCriteria.length<2)throw Error('No observable spelling condition: '+textId);
 const spelling={id:'spelling-in-writing',repeatGroup:'spelling-in-writing',assessmentGroup:'writing-conventions:spelling-in-writing',question:plan.writing+(plan.numbers.length?' Büyük harflerin ve sayıların yazımını kontrol ediniz.':' Büyük harflerin yazımını kontrol ediniz.'),answer:`Örnek paragraf: ${plan.example}\n\nAnlamca uygun farklı yazılar kabul edilir. Kişilere ad vermesi istenen görevlerde öğrenci adları kendisi seçer. Bu görevde yazım puanlanır; söz varlığı zenginliği ve noktalama için ayrıca puan verilmez.`,criteria:spellingCriteria,evidence,writingTargets:{kind:'spelling',rules:['sentence-capital',...(plan.names.length?['proper-name-capital']:[]),...(plan.numbers.length?['number-writing']:[])],names:plan.names,numbers:plan.numbers}};
 const records=[['K01',punctuation],['K02',[spelling]]].map(([code,candidates])=>{
  const taskId=prefix+code,b=catalogue.records.find(r=>r.id===taskId);
  if(!b?.ordinaryPaperQuestionEligible||!b.responseFormatIds.includes('paragraph'))throw Error('Blueprint changed');
  return {taskId,status:'ready',responseFormat:'paragraph',teacherApproved:false,reason:'Yeni yazma görevinin noktalama veya yazım koşulları kaynakla bağlantılı olarak incelendi. Yalnız belirtilen ve öğrencinin ürününde gözlenebilen kurallar puanlanır; öğretmen işlenen tema kapsamını kontrol eder.',candidates};
 });
 return {textId,sourceText:source.text,sourceGenre:source.genre,records};
});
if(entries.length!==66||Object.keys(plans).length!==66)throw Error('Editorial corpus changed');
const data={version:'reviewed-writing-conventions-v1-2026-10-18',catalogueVersion:catalogue.version,entries};
fs.writeFileSync('app/sinavlar/reviewed-writing-conventions-data.json',JSON.stringify(data,null,2)+'\n');
const counts={sources:entries.length,punctuation:entries.reduce((n,e)=>n+e.records[0].candidates.length,0),spelling:entries.length};
const lines=['# T.Y.5.16 — Yazım ve noktalama uygulamaları','',`${counts.sources} kaynak; ${counts.punctuation} noktalama ve ${counts.spelling} yazım görevi. Taslaklar son öğretmen onayını bekler.`,'','Bu çıktının resmî harfli alt bileşeni yoktur. K01 ve K02 onaylı uygulama kurgularıdır. Noktalama görevleri uzun çizgi/soru/cümle sonu ve dört kaynakta virgülle sıralama; yazım görevleri cümle başları, gerekli özel adlar ve görevde istenen sayıların yazımıyla sınırlıdır. Bütün işaretlerin bütün işlevleri tamamlandı sayılmaz. Öğretmen işlenen tema kapsamını ayrıca denetler.','', 'K03 gerçek el yazısı alanında satır sonu bölme uygulaması ister; koşullu kaydı değiştirilmedi ve bu veri kümesine hazır kâğıt sorusu olarak eklenmedi.','', 'Kaynaklar: [TDK noktalama](https://tdk.gov.tr/icerik/yazim-kurallari/noktalama-isaretleri-aciklamalar/), [TDK büyük harfler](https://tdk.gov.tr/icerik/yazim-kurallari/buyuk-harflerin-kullanildigi-yerler/), [TDK sayılar](https://tdk.gov.tr/icerik/yazim-kurallari/sayilarin-yazilisi/).',''];
for(const entry of entries){lines.push(`## ${bank.find(t=>t.id===entry.textId).title}`,'');for(const r of entry.records){lines.push(`### ${r.taskId}`,'');for(const c of r.candidates)lines.push(c.question,'',c.answer,'',`**Ölçütler:** ${c.criteria.join(' / ')}`,'');}}
fs.writeFileSync('docs/TY516-yazim-noktalama-soru-cevap-2026-10-18.md',lines.join('\n'));


require('./build-punctuation-restoration.cjs');
