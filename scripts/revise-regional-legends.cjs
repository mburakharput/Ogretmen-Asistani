const fs=require('node:fs');const path=require('node:path');const root=path.join(__dirname,'..');
const read=file=>JSON.parse(fs.readFileSync(path.join(root,file),'utf8'));
const write=(file,data)=>fs.writeFileSync(path.join(root,file),JSON.stringify(data,null,2)+'\n');
const revisions=read('app/sinavlar/regional-legend-revisions.json');const texts=read('app/sinavlar/regional-legend-texts.json');const samples=read('app/sinavlar/regional-legend-samples.json');
const evidence={
 'regional-legend-kizkalesi-v1-sample-1':'Sonunda denizin ortasındaki küçük adacığa bir kale yaptırmış.',
 'regional-legend-kizkalesi-v1-sample-2':'Sepet kaleye götürülmüş; fakat üzümlerin arasına saklanan yılanı kimse fark etmemiş.',
 'regional-legend-sahmeran-tarsus-v1-sample-1':'Karşısında çiçeklerle, havuzlarla dolu bir bahçe varmış. Burada yılanların kraliçesi Şahmeran’la tanışmış.',
 'regional-legend-sahmeran-tarsus-v1-sample-2':'Bıçağıyla deliği genişletip öte yana geçmiş. Karşısında çiçeklerle, havuzlarla dolu bir bahçe varmış.',
 'regional-legend-lokman-misis-v1-sample-1':'Ceyhan Nehri üzerindeki Misis Köprüsü’ne varınca durmuş.',
 'regional-legend-lokman-misis-v1-sample-2':'Defterini açıp notlarına bakarken bir anda hem defteri hem bitki elinden uçup suya düşmüş.'
};
const words=[['adacık','önlem','danışmak'],['mağara','sır','koşul'],['diyar','çınar','not']];
texts.forEach((text,index)=>{text.text=revisions[text.id];text.preparationNotes.wordCount=text.text.split(/\s+/).length;text.preparationNotes.vocabulary=words[index];text.preparationNotes.structure='Giriş, gelişme ve olayın sonucuyla kapanış; doğal geçmiş zaman anlatımı.';text.preparationNotes.treatment='Kaynak temelli yeniden anlatım; doğrudan alıntı değildir. Ana fikir veya çıkarılacak ders anlatıcı tarafından açıklanmaz.';text.preparationNotes.limits+=' Efsane niteliği ve gerçeklik ayrımı yalnız bu öğretmen notunda tutulur; öğrenci metninin sonunda yorum verilmez.';text.preparationNotes.teacherApproved=false;});
samples.forEach(sample=>{const originalId=sample.id.replace(/-v2$/,'');sample.evidence=evidence[originalId];sample.id=originalId+'-v2';sample.teacherApproved=false;});
write('app/sinavlar/regional-legend-texts.json',texts);write('app/sinavlar/regional-legend-samples.json',samples);
const local=read('local-learning/teacher-examples.json');
for(const sample of samples){const text=texts.find(t=>t.id===sample.readingTextId);const old=local.examples.find(e=>e.id===sample.id.replace(/-v2$/,''));if(old&&!old.review?.questionApproved&&!old.review?.answerApproved&&!old.review?.scoringApproved)old.supersededBy=sample.id;if(local.examples.some(e=>e.id===sample.id))continue;local.examples.push({...sample,sourceGroup:text.id,split:old?.split||'train',source:text.source,text:text.text,grade:5,taskTitle:sample.taskId,scope:'Metnin bütünü',supported:true,rejectedQuestion:'',correctionReason:'Öğretmen metnin daha doğal hikâye diliyle anlatılmasını ve sonundaki ana fikir açıklamalarının kaldırılmasını istedi. Metin ve soru dayanakları yenilendi.',review:{questionApproved:false,answerApproved:false,scoringApproved:false,approvedBy:'',note:'Yeni metin sürümüne bağlı taslak; öğretmen incelemesi bekleniyor.'}});}
write('local-learning/teacher-examples.json',local);
console.log('Üç anlatı yeniden yazıldı; altı soru dayanağı ve yerel öğrenme taslakları yeni sürüme taşındı.');
