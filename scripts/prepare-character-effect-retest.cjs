const fs=require('node:fs'),path=require('node:path');
const original=require('../app/sinavlar/character-effect-evaluation.json');
const repeated=['ce-01','ce-02','ce-03','ce-04','ce-07','ce-08','ce-18','ce-19'].map(id=>({...original.cases.find(c=>c.id===id),previouslyTested:true}));
const fresh=[
 {id:'new-01',title:'Kapanan Pencere',sentences:['Rana masasında çizim yapıyordu; açık pencereden gelen rüzgâr kâğıdını sürekli kaldırıyordu.','Dedesi pencereyi kapattı.','Kâğıt artık yerinden oynamadığı için Rana çizimini sürdürebildi.'],provisionalDecision:'candidate',reference:{actor:'Dedesi',action:'Pencereyi kapatması',affected:'Rana',effect:'Kâğıdı oynamadan çizimini sürdürebilmesi',sentenceIds:['s1','s2','s3']}},
 {id:'new-02',title:'Silinen Dosya',sentences:['Eren bilgisayarda Ada’nın hazırladığı dosyayı yanlışlıkla sildi.','Ada dosyayı bulamadığı için sunumunu yapamadı.'],provisionalDecision:'candidate',reference:{actor:'Eren',action:'Dosyayı silmesi',affected:'Ada',effect:'Sunumunu yapamaması',sentenceIds:['s1','s2']}},
 {id:'new-03',title:'İki Masa',sentences:['Sinem bir masada kartları sıraladı.','Umut başka bir masada defterine tarih yazdı.'],provisionalDecision:'unsupported',reference:null},
 {id:'new-04',title:'Sessiz Bekleyiş',sentences:['Oya arkadaşına bir not uzattı.','Dışarıda yüksek bir ses duyuldu.','Arkadaşı başını kaldırdı; anlatıcı bunun nedenini söylemedi.'],provisionalDecision:'review',reference:null}
].map(c=>({...c,previouslyTested:false}));
fs.writeFileSync(path.join(__dirname,'../app/sinavlar/character-effect-retest.json'),JSON.stringify({version:'character-effect-retest-v1',taskId:original.taskId,teacherApproved:false,cases:[...repeated,...fresh]},null,2)+'\n');
console.log('8 önceki + 4 yeni metin hazırlandı.');
