const fs=require('node:fs'),assert=require('node:assert/strict');
const sources=[require('../app/sinavlar/direct-information-pilot.json'),...require('../app/sinavlar/direct-information-reviews.json').analyses];
const plans=require('./reading-keyword-plans.cjs');
assert.equal(sources.length,61);assert.equal(plans.length,61);
const entries=sources.map((source,i)=>{
 const pairs=plans[i];assert.ok(pairs.length>=3);assert.equal(new Set(pairs.map(p=>p[0])).size,pairs.length);
 const records=['a','b'].map(letter=>({
  taskId:`reviewed-reading:approved-2026-10-17:T.O.5.15/${letter}/K01`,responseFormat:'short-open',assessmentGroup:'whole-text-keywords',teacherApproved:false,status:'ready',
  reason:'Verilen metnin bütünü için temsil edici kavramlar ve içerikle bağları incelendi. Söz varlığı alanı veya sıklık listesi değildir; örnek seçimler tek doğru liste sayılmaz. Öğretmen onayı bekler.',
  candidates:[{id:'whole-text',repeatGroup:'whole-text',
   question:letter==='a'?'Bu metnin içeriğini en iyi yansıtan anahtar kelimeleri yazınız.':'Bu metin için anahtar kelimeler seçiniz. Her birinin metnin hangi önemli yönünü yansıttığını açıklayınız.',
   answer:(letter==='a'?'Örnek anahtar kelimeler: '+pairs.map(p=>p[0]).join(', ')+'.':'Örnek açıklamalar:\n'+pairs.map(p=>`• ${p[0]}: ${p[1]}`).join('\n'))+'\n\nMetnin temel içeriğini temsil eden başka kelime ve kısa söz grupları da kabul edilir. Metinde aynen geçmesi veya örnekle aynı sayıda olması gerekmez.',
   criteria:letter==='a'?['Metnin temel içeriğini temsil eden kelime veya kısa söz grupları seçme; yalnız tek bir önemsiz ayrıntıya dayanmama.','Rastgele, yalnız sık geçen veya bilinmeyen sözcükleri sıralamakla yetinmeme. Örnek liste ve kelime sayısı zorunlu değildir.']:[
    'Öğrencinin kendi geçerli seçimlerinin metindeki önemli olay, bilgi veya duyguyla bağını açıklama. Örnek anahtar kelimeleri seçmesi zorunlu değildir.',
    'Yalnız sözlük anlamı vermek yerine kelimenin bu metni nasıl temsil ettiğini gösterme.',
    'Puan yalnız temsil ilişkisini açıklamaya verilir; anahtar kelime listesine ayrıca puan verilmez. Seçim ve açıklama aynı sınavda iki bağımsız başarı sayılmaz.'
   ],evidence:[{quote:source.sourceText,start:0,end:source.sourceText.length}]}]
 }));
 return {textId:source.textId,sourceText:source.sourceText,records};
});
fs.writeFileSync('app/sinavlar/reviewed-reading-keyword-data.json',JSON.stringify({version:'reviewed-reading-keywords-v1-2026-10-17',catalogueVersion:sources[0].catalogueVersion,entries},null,2)+'\n');
console.log('61 keyword source reviews; 122 selection/explanation alternatives.');
require('./extend-reviewed-question-forms.cjs');
