const fs=require('node:fs'),crypto=require('node:crypto'),ts=require('typescript');
require.extensions['.ts']=(m,f)=>m._compile(ts.transpileModule(fs.readFileSync(f,'utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,esModuleInterop:true}}).outputText,f);
const bank=[...require('../app/sinavlar/prepared-reading-texts.ts').preparedReadingTexts,...require('../app/sinavlar/supplemental-illustration-sources.json')];
const art=require('../app/sinavlar/reading-illustration-data.json');
const plans=require('./visual-question-plans.cjs');
const prefix='reviewed-reading:approved-2026-10-17:T.O.5.7/';
const implicit={
 'Karınca ile Güvercin':['Görseldeki güvercin karıncaya ne amaçla yaklaşıyor olabilir? Görselden yararlanarak açıklayınız.','Suda çırpınan karıncaya yardım etmek için yaklaşıyor olabilir; gagasındaki yaprağı karıncaya doğru uzatıyor.',['Karıncaya yardım etme amacını belirtme','Suda çırpınan karınca ile ona doğru uzatılan yaprağı ilişkilendirme']],
 'Bir Gözlemin Hatırası':['Görseldeki kişiler bir şeyi öğrenmek için nasıl bir yol izliyor?','İlgilendikleri şeyi yakından gözleyip birlikte inceliyorlar. Büyüteç kullanmaları ve aynı noktaya eğilmeleri bunu destekliyor.',['Öğrenmeyi yakından gözlem ve incelemeyle ilişkilendirme','Büyüteç kullanımını ve birlikte aynı noktaya bakılmasını bu yorumla ilişkilendirme']],
 'Kitap Değişim Günü':['Görsel, kitaplarla kurulan ilişki açısından hangi davranışı öne çıkarıyor?','Kitapları yalnız başına okumak yerine başkalarıyla paylaşmayı ve birlikte incelemeyi öne çıkarıyor. Çocukların birbirlerine kitap uzatması bu yorumu destekliyor.',['Kitap paylaşma veya birlikte inceleme anlamını belirtme','Kitapların elden ele uzatılmasıyla yorum arasında bağ kurma']],
 'Tohum Gözlem Defteri':['Görselde defter ile bitkinin birlikte bulunması, bitkiyi inceleyen kişinin nasıl çalıştığını düşündürüyor?','Kişinin bitkiyi gözlemleyip gördüklerini kaydettiğini düşündürüyor; bitkinin yanındaki deftere yazı yazması bunu destekliyor.',['Gözlemle kayıt tutma arasındaki ilişkiyi belirtme','Bitki ve açık deftere yazma ayrıntılarını yorumla ilişkilendirme']],
 'Tuz Kadar Sevgi':['Görselde birbirine sarılan kişiler arasında nasıl bir duygu olduğu düşünülebilir? Hangi ayrıntı sizi bu düşünceye götürüyor?','Sevgi, yakınlık veya özlem giderme düşünülebilir. Birbirlerine sarılmaları ve yüzlerini yaklaştırmaları bu yorumu destekler.',['Sevgi, yakınlık veya özlem giderme gibi görüntüyle uyumlu bir duyguyu belirtme','Duyguyu sarılma veya yüzlerin yakınlığıyla destekleme']],
 'Mersin Ninnisi — Dört Dize':['Görsel, yetişkinin bebeğe yaklaşımı hakkında ne düşündürüyor? Görselden yararlanarak açıklayınız.','Bebeğe sevgi ve şefkatle yaklaştığını düşündürüyor; bebeği göğsüne yakın tutması ve başını ona doğru eğmesi bunu destekliyor.',['Şefkat, sevgi veya özenli yaklaşımı belirtme','Bebeği yakın tutma ve başını ona eğme ayrıntılarıyla yorum arasında bağ kurma']],
 'Yaren Leylek’in Fotoğrafı':['Görselde insan ile leylek arasındaki ilişki nasıl bir izlenim veriyor? Görselden yararlanarak açıklayınız.','Yakın ve sakin bir ilişki izlenimi veriyor; leyleğin kayıktaki kişiye yakın durması ve kişinin ona elini uzatması bu yorumu destekliyor.',['Yakınlık veya sakin etkileşim izlenimini belirtme','Kuşun yakın durmasıyla insanın uzanan elini yorumla ilişkilendirme']],
 'Dinle Sana Bir Nasihat Edeyim — İki Dörtlük':['Görsel, gençlerle yaşlı kişinin bir araya gelmesinin nasıl bir yararı olabileceğini düşündürüyor?','Gençlerin yaşlı kişinin anlattıklarını dinleyerek ondan bir şeyler öğrenebileceğini düşündürüyor; yaşlı kişinin anlatması ve gençlerin ona yönelmesi bunu destekliyor.',['Birbirinden öğrenme veya deneyim aktarımı anlamını belirtme','Anlatan kişi ve ona yönelmiş dinleyicileri bu yorumla ilişkilendirme']]
};
const entries=bank.map(text=>{
 const plan=plans.find(p=>p[0]===text.title),image=art.entries.find(e=>e.textId===text.id);if(!plan||!image)throw Error('Plan eksik: '+text.title);
 const [title,question,clues,bQuestion,bAnswer]=plan;
 const candidate=(suffix,question,answer,criteria,observations)=>({id:suffix,repeatGroup:'illustration-main-scene',question,answer,criteria,observations});
 const records=[{taskId:prefix+'a/K01',status:'ready',reason:'Bu görselin anlamıyla ilişkili iki görünür ayrıntı incelendi. Metin gösterilmeden cevaplanır.',teacherApproved:false,candidates:[candidate('visible-clues',question,clues.join('; ')+'. Anlamca eş değer, görselde gerçekten bulunan ayrıntılar kabul edilir.',clues.map(c=>c+' ayrıntısını belirtme'),clues)]}];
 records.push({taskId:prefix+'b/K01',status:bQuestion?'ready':'unsupported',reason:bQuestion?'Görseldeki ana durum veya eylem doğrudan görünür; metnin devamını ya da olayın görünmeyen sebebini bilmek gerekmez.':'Görsel konuya eşlik ediyor; bu incelemede ayrıntı seçmeden ayrı, açık bir iletiyi ölçen bağımsız hedef doğrulanmadı.',teacherApproved:false,candidates:bQuestion?[candidate('explicit-scene',bQuestion,bAnswer,[bAnswer+' anlamını koruyarak belirtme'],clues)]:[]});
 const infer=implicit[title];
 records.push({taskId:prefix+'b/K02',status:infer?'ready':'unsupported',reason:infer?'Görünür ayrıntılarla sınırlı bir yorum hedefi incelendi; metnin öğretisini ya da görünmeyen olaylarını bilmek gerekmez.':'Bu çizimden tek ve savunulabilir bir örtük ileti doğrulanmadı. Metnin ana fikri görselin mesajı gibi sorulmaz.',teacherApproved:false,candidates:infer?[candidate('interpreted-meaning',infer[0],infer[1],infer[2],clues)]:[]});
 return {textId:text.id,title,sourceText:text.text,sourceImage:image.image,sourceImageSha256:crypto.createHash('sha256').update(fs.readFileSync('public'+image.image.src)).digest('hex'),records};
});
if(entries.length!==plans.length)throw Error('Metin/plan sayısı uyuşmuyor.');
const data={version:'visual-questions-v1-2026-10-18',catalogueVersion:require('../app/sinavlar/approved-literacy-blueprints.json').version,entries};
fs.writeFileSync('app/sinavlar/reviewed-visual-question-data.json',JSON.stringify(data,null,2)+'\n');
for(const e of art.entries)if(entries.some(review=>review.textId===e.textId))e.visualQuestionsReviewed=true;
fs.writeFileSync('app/sinavlar/reading-illustration-data.json',JSON.stringify(art,null,2)+'\n');
let report='# T.O.5.7 — Görsel soruları\n\nGörseller metinsiz sunulur. Bütün kayıtlar öğretmen onayı bekleyen taslaktır. Aynı görselin aynı ana sahnesini ölçen a/b alternatifleri sınavda birlikte seçilmez.\n\n';
for(const e of entries){report+='## '+e.title+'\n\n';for(const r of e.records){report+='### '+r.taskId.split('2026-10-17:')[1]+'\n\n'+r.reason+'\n\n';for(const c of r.candidates)report+=c.question+'\n\n**Cevap:** '+c.answer+'\n\n**Ölçütler:** '+c.criteria.join('; ')+'.\n\n';}}
fs.writeFileSync('docs/TO57-gorsel-sorulari-2026-10-18.md',report);
console.log(JSON.stringify({sources:entries.length,byTask:Object.fromEntries(['a/K01','b/K01','b/K02'].map(t=>[t,entries.reduce((n,e)=>n+e.records.find(r=>r.taskId===prefix+t).candidates.length,0)]))}));
