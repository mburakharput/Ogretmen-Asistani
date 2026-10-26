const fs=require('node:fs');
const reading=require('../app/sinavlar/reviewed-reading-summary-data.json');
const plans=require('./reading-summary-plans.cjs');
// Shared source analysis is reused deliberately; writing products and criteria
// are authored separately. These are alternative assessment records, not new
// independent facts or a second score for the same reading-summary evidence.
const entries=reading.entries.map((source,index)=>{
 const plan=plans[index];
 const ready=source.records.every(r=>r.status==='ready');
 if(ready!==!!plan)throw Error('Reading/source plan mismatch '+source.textId);
 const records=['a','b','c'].map(letter=>{
  const previous=source.records.find(r=>r.taskId.endsWith(`T.O.5.21/${letter}/K01`));
  if(!previous?.assessmentGroup)throw Error('Missing shared assessment group');
  const base={taskId:`approved-writing:2026-10-17:T.Y.5.10/${letter}/K01`,responseFormat:'paragraph',assessmentGroup:previous.assessmentGroup,teacherApproved:false};
  if(!ready)return {...base,status:'unsupported',reason:'Yazılı özet açısından da bu kaynak seçkisi incelendi. '+previous.reason,candidates:[]};
  const core=plan.units.join('; '),details=plan.details.join('; ');
  const questions={
   a:'Bu metni özetlemek için bir yazma planı hazırlayınız. Hangi önemli olay veya bilgileri hangi sırayla anlatacağınızı kendi cümlelerinizle yazınız.',
   b:'Yazacağınız özette hangi bilgilere yer verecek, hangi ayrıntıları kısaltacaksınız? Seçiminizi kendi cümlelerinizle açıklayınız.',
   c:'Metni kendi cümlelerinizle kısa ve anlaşılır bir paragraf hâlinde özetleyiniz.',
  };
  const answers={
   a:`Örnek hazırlık planı: Özette temel alacağım olay ve bilgiler şunlardır: ${core}. Bunları metindeki akışla anlatacağım. Bu hazırlık planı henüz son özetim değildir.`,
   b:`Örnek seçim açıklaması: Özetimde şu temel bilgiler yer alacak: ${core}. ${details} gibi ikincil ayrıntılar kısaltılabilir. Böylece metnin özünü ve akışını koruyup gereksiz uzatmaları azaltacağım.\n\nAnlamı koruyan başka seçimler ve açıklamalar da kabul edilir.`,
   c:`Örnek yazılı özet: ${plan.summary.trim()}\n\nAynı temel anlamı ve akışı koruyan farklı özlü yazılar kabul edilir.`,
  };
  const criteria={
   a:[`Yazılı özete temel olacak ana içerik birimlerini doğru belirleme: ${core}.`,'Planında anlatma sırasını ve içerik birimleri arasındaki bağı anlaşılır biçimde kurma.','Hazırlık planını kendi cümleleriyle yazma; yalnız kaynak cümlelerini kopyalamama. Bu basamakta bitmiş özet aranmaz.'],
   b:[`Yazacağı özetin özünü taşıyan bilgileri seçme: ${core}.`,`İkincil ayrıntıları anlamı bozmadan azaltma: ${details}. Bu örneklerin aynısını elemek zorunlu değildir.`,'Seçimini yazılı olarak kendi cümleleriyle açıklama; yalnız kesilip alınmış kaynak cümlelerini sıralamama.'],
   c:[`Temel anlamı koruma: ${core}. Kaynakta olmayan olay, yargı, kural veya kesinlik eklememe.`,'Seçtiği bilgileri kronolojik akışa veya metnin düşünce akışına uygun, birbirine bağlı cümlelerle yazma.','Kendi cümleleriyle özlü ve anlaşılır yazılı anlatım kurma; gereksiz ayrıntıyı azaltma. Özel ad, terim ve gerekli kısa sözler korunabilir; sabit kelime/cümle sayısı aranmaz.'],
  };
  return {...base,status:'ready',reason:'Yazılı özet hazırlığı, bilgi seçimi ve yazılı ürün ölçütleri kaynak metne göre incelendi. Okuma özetiyle ortak kanıt aynı sınavda tekrar sayılmaz; son onay öğretmene aittir.',candidates:[{id:'whole-text-writing',repeatGroup:'whole-text',question:questions[letter],answer:answers[letter],criteria:criteria[letter],evidence:[{quote:source.sourceText,start:0,end:source.sourceText.length}]}]};
 });
 return {textId:source.textId,sourceText:source.sourceText,records};
});
if(entries.length!==61||entries.filter(e=>e.records.every(r=>r.status==='ready')).length!==55)throw Error('Source coverage changed');
fs.writeFileSync('app/sinavlar/reviewed-writing-summary-data.json',JSON.stringify({version:'reviewed-writing-summary-v1-2026-10-17',catalogueVersion:reading.catalogueVersion,entries},null,2)+'\n');
console.log('61 writing-summary source reviews: 165 stage alternatives, 18 scoped exclusions.');
