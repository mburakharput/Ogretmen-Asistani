const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const dir=path.join(__dirname,'../app/sinavlar');
const files=['prepared-reading-text-data.json','regional-legend-texts.json','turkish-myth-texts.json'];
const revisions={...require('../app/sinavlar/bank-language-revisions.json'),...require('../app/sinavlar/fable-language-revisions.json'),...require('../app/sinavlar/koroglu-language-revision.json')};
const read=name=>JSON.parse(fs.readFileSync(path.join(dir,name),'utf8'));
const write=(name,data)=>fs.writeFileSync(path.join(dir,name),JSON.stringify(data,null,2)+'\n');
const wordCount=text=>text.trim().split(/\s+/u).filter(Boolean).length;
const collections=files.map(file=>({file,texts:read(file)})),patches=read('folklore-editorial-patches.json');
const auditFile=path.join(__dirname,'../docs/metin-havuzu-dil-incelemesi.json');
const previous=fs.existsSync(auditFile)?JSON.parse(fs.readFileSync(auditFile,'utf8')):null;
const effective=new Map();for(const group of collections)for(const text of group.texts)effective.set(text.id,text);
const reviewed=[];
for(const original of effective.values()){
 const revision=revisions[original.id],oldReview=previous?.texts.find(t=>t.id===original.id);
 const beforeWords=oldReview?.beforeWords??wordCount(original.text);
 let next=original;
 if(revision&&original.text!==revision.text){
  assert.equal(original.genre==='poem',false,'Şiir uyarlanmaz.');assert.ok(revision.vocabulary.length>=5);
  const notes={...original.preparationNotes,...revision.notesOverrides,vocabulary:revision.vocabulary,wordCount:wordCount(revision.text),teacherApproved:false,candidates:[],readiness:'Dil ve uzunluk incelemesi tamamlandı. Yeni metin sürümünün çıktı–alt bileşen–kurgu eşleşmeleri sonraki aşamada hazırlanacak.',limits:(revision.notesOverrides?.limits||original.preparationNotes.limits)+' Dil düzenlemesi: '+revision.note};
  next={...original,text:revision.text,preparationNotes:notes};
  patches.push({id:original.id,previousText:original.text,text:next.text,subtype:original.subtype,genre:original.genre,preparationNotes:notes});
 }
 for(const group of collections){const index=group.texts.findIndex(t=>t.id===original.id);if(index>=0&&group.texts[index].text===original.text)group.texts[index]=next;}
 const unchanged=original.genre==='poem'?'Şiirin dizeleri, ritmi ve özgün söyleyişi korundu; seçme bölüm zaten kısa.':original.subtype==='Efsane'||original.subtype==='Destan'?'Önceki doğal anlatım uygun; kısa olay zincirini bozacak kesinti yapılmadı.':'Dili ve uzunluğu incelendi; olay veya tür için gerekli ayrıntılar korunarak metin bırakıldı.';
 reviewed.push({id:original.id,title:original.title,genre:original.genre,subtype:original.subtype,beforeWords,afterWords:wordCount(next.text),decision:revision?'Düzenlendi':'Korundu',note:revision?.note||unchanged,vocabulary:next.preparationNotes.vocabulary,layout:'A4 için kısa ortak metin; kesin sayfa yerleşimi soru, cevap alanı ve görsele bağlıdır.'});
}
for(const group of collections)write(group.file,group.texts);write('folklore-editorial-patches.json',patches);
const audit={version:'bank-language-review-2026-10-14',coverage:'Hazırlanmış havuzun etkin, tekil metin sürümleri. Kullanıcının başlık değişiklikleri korunur.',texts:reviewed,summary:{total:reviewed.length,revised:reviewed.filter(t=>t.decision==='Düzenlendi').length,retained:reviewed.filter(t=>t.decision==='Korundu').length,poems:reviewed.filter(t=>t.genre==='poem').length,beforeWords:reviewed.reduce((n,t)=>n+t.beforeWords,0),afterWords:reviewed.reduce((n,t)=>n+t.afterWords,0)}};
fs.writeFileSync(auditFile,JSON.stringify(audit,null,2)+'\n');
const lines=['# Metin havuzu — dil ve A4 uzunluk incelemesi','','Bütün etkin metin sürümleri tek tek okundu. Her metni kısaltmak amaçlanmadı: kısa ve doğal metinler bırakıldı, resmî/tekrarlı açıklamalar düzenlendi. Anlatıdaki olay bağlantıları korundu. Şiirlerin özgün dizelerine dokunulmadı. Başlık değişiklikleri kullanıcıya ait olduğu için kaydedilmiş başlıkların üzerine yazılmaz.','','11 punto, 1,25 satır aralığı ve A4 sınavın 180 mm metin genişliği esas alındı. Tek metnin uzunluğu, bütün sınavın tek sayfaya sığacağı anlamına gelmez; soru sayısı, cevap alanı ve görsellerle birlikte yerleşim kontrol edilmelidir.','','| Metin | Önce / sonra sözcük | İşlem | İnceleme |','|---|---:|---|---|',...reviewed.map(t=>`| ${t.title} | ${t.beforeWords} / ${t.afterWords} | ${t.decision} | ${t.note} |`),'','## Sonraki aşama','','Düzenlenen metinlerin eski aday çıktı notları yeni sürüm için kesin uygunluk gibi kullanılmasın diye temizlendi. Yeni sorular üretilmedi. Sonraki çalışma, güncel havuzda ilk okuma çıktısının alt bileşenleri ve her bileşenin beş kurgusu için uygunluk, dayanak, soru, cevap ve puanlamayı tek tek hazırlamaktır.','','Güncelleme yalnız bilinen önceki metin gövdesine uygulanır; kullanıcının başlığı ve kaynak bilgileri korunur. Eski soruların ve sınavların metin kopyaları değişmez. Orijinal gövdeler geçiş kayıtlarında korunur.'];
fs.writeFileSync(path.join(__dirname,'../docs/metin-havuzu-dil-incelemesi.md'),lines.join('\n')+'\n');console.log(audit.summary);
