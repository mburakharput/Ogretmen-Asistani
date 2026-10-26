const fs=require('node:fs');
const sources=[require('../app/sinavlar/direct-information-pilot.json'),...require('../app/sinavlar/direct-information-reviews.json').analyses];
const plans=require('./reading-summary-plans.cjs');
const shortPoems={
 22:'İki dörtlükte Elife ilişkin duygu ve benzetmeler bulunur. Bu kısa seçkide olay/bilgi akışıyla ana–ikincil ayrıntı ayrımına dayanan bağımsız özetleme hedefi doğrulanmadı; ana duygu ve söz sanatı sorularına uygunsuzluk kararı verilmez.',
 23:'Bu başlangıç seçkisinde olağanüstü yolculuk vardır; ancak son dizelerde iz ve dizin kime ait olduğu açık değildir ve yolculuğun bütünü verilmez. Parçayı tamamlanmış bir öykü gibi özetletip açık olmayan kişi veya sonuç eklememek için bu üç kurguya hazır kayıt açılmadı.',
 36:'İki dörtlükte aşkın etkisi yineleme ve benzetmelerle anlatılır. Bu kısa şiir parçasını düz anlatıma çevirmek özetleme yerine yorumlama olur; bağımsız çekirdek–ayrıntı seçimi doğrulanmadı.',
 42:'Dört dizelik ninni kısa görünüş nitelemelerinden oluşur. Ayrıntı azaltarak özetletme, zaten çok kısa içeriği tek cümleye indirmeye zorlayacağı için bu kurgularda hedef doğrulanmadı.',
 43:'Dört dizedeki çiçeklerin davranışları kişileştirme oluşturur. Bu kısa şiiri düz cümleye çevirmek özetleme ile aynı işlem sayılmadı; bağımsız ana bilgi–ayrıntı seçimi doğrulanmadı.',
 44:'Dört dizelik seçkide aynı duygu tekrarlanır. Yeni yorum katmadan önemli–ikincil bilgi ayrımıyla anlamlı bir özet hazırlama hedefi doğrulanmadı; duygu ve kalıplaşmış söz soruları bu karardan etkilenmez.',
};
if(sources.length!==61||Object.keys(plans).length!==55||Object.keys(shortPoems).length!==6)throw Error('Source coverage changed');
const entries=sources.map((source,index)=>{
 const plan=plans[index],reason=shortPoems[index];
 if(!!plan===!!reason)throw Error('Missing or conflicting plan '+index);
 const records=['a','b','c'].map(letter=>{
  const taskId=`reviewed-reading:approved-2026-10-17:T.O.5.21/${letter}/K01`;
  const responseFormat=letter==='c'?'paragraph':'bullet-list';
  const base={taskId,responseFormat,assessmentGroup:'whole-text-reading-summary',teacherApproved:false};
  if(!plan)return {...base,status:'unsupported',reason,candidates:[]};
  const core=plan.units.join('; '),details=plan.details.join('; ');
  const questions={a:'Metni özetlemeden önce, önemli olay veya bilgileri metindeki sırayla maddeler hâlinde yazınız.',b:'Bu metnin kısa bir özetinde neleri tutar, hangi ayrıntıları çıkarırdınız? Seçiminizin nedenini açıklayınız.',c:'Metni kendi sözlerinizle kısaca özetleyiniz.'};
  const answers={a:plan.units.map((u,n)=>`${n+1}. ${u}.`).join('\n'),b:`Örnek seçim:\nKorunacaklar: ${core}.\nÇıkarılabilecek ayrıntılar: ${details}.\nBu seçim temel anlamı ve akışı koruyup ikincil ayrıntıları azaltır. Anlamı koruyan başka seçimler de kabul edilir.`,c:`Örnek özet: ${plan.summary.trim()}\n\nAynı temel anlamı ve akışı koruyan farklı özlü anlatımlar kabul edilir.`};
  const criteria={a:[`Temel olay/bilgi birimlerini doğru belirleme: ${core}.`,'Metindeki gelişme veya bilgi akışını koruma; kaynakta olmayan olay/sonuç eklememe.'],b:[`Özü taşıyan bilgileri koruma: ${core}.`,`İkincil ayrıntıları anlamı bozmadan eleme. Örnekler: ${details}. Aynı ayrıntıların elenmesi zorunlu değildir.`,'Seçimini temel anlamın ve akışın korunmasıyla açıklama.'],c:[`Temel içeriği koruma: ${core}. Kaynakta olmayan yargı, olay veya kesinlik eklememe.`,'Olay veya bilgiler arasındaki bağları ve akışı anlaşılır bir bütün hâlinde koruma.','Kendi sözleriyle kaynak metinden daha özlü anlatma; metni aynen kopyalamama. Gerekli özel ad, terim ve kısa temel sözler korunabilir; sabit cümle/kelime sayısı aranmaz.']};
  return {...base,status:'ready',reason:'Metnin bütünü, temel içerik birimleri, örnek ayrıntı seçimleri ve örnek özet içerik açısından incelendi. Öğretmen onayı bekler.',candidates:[{id:'whole-text',repeatGroup:'whole-text',question:questions[letter],answer:answers[letter],criteria:criteria[letter],evidence:[{quote:source.sourceText,start:0,end:source.sourceText.length}]}]};
 });
 return {textId:source.textId,sourceText:source.sourceText,records};
});
fs.writeFileSync('app/sinavlar/reviewed-reading-summary-data.json',JSON.stringify({version:'reviewed-reading-summary-v1-2026-10-17',catalogueVersion:sources[0].catalogueVersion,entries},null,2)+'\n');
console.log('61 summary reviews; 55 ready sources, 6 scoped exclusions; 165 stage candidates.');
