const fs=require('node:fs');const path=require('node:path');
const file=path.join(__dirname,'../app/sinavlar/prepared-reading-text-data.json');
const data=JSON.parse(fs.readFileSync(file,'utf8'));
const text='Bir akrep, ırmağın kıyısında karşıya geçmenin bir yolunu arıyormuş. Suda yüzen bir kurbağa görünce seslenmiş:\n— Beni sırtına alıp karşı kıyıya götürür müsün?\n\nKurbağa akrebe yaklaşmış ama onu sırtına almaya çekinmiş:\n— Ya beni sokarsan?\n— Seni sokarsam seninle birlikte ben de boğulurum. Yüzme bilmiyorum ki, demiş akrep.\n\nKurbağa biraz düşünmüş. Akrebin söyledikleri aklına yatmış. Onu sırtına alıp karşı kıyıya doğru yüzmeye başlamış. Irmağın ortasına geldiklerinde sırtında keskin bir acı duymuş. Akrep onu sokmuş. Zehir vücuduna yayılırken kurbağanın gücü azalmış.\n\n— Ne yaptın sen? Şimdi ikimiz de boğulacağız! diye seslenmiş kurbağa.\nAkrep, suya batmaya başlarken cevap vermiş:\n— Kendime engel olamadım. Benim huyum böyle.\n\nKurbağa artık yüzemiyormuş. Akreple birlikte suyun altında kaybolmuşlar.';
const entry={
 id:'prepared-fable-scorpion-frog-v1',title:'Akrep ile Kurbağa',text,
 source:'American Literature · The Scorpion and the Frog · https://americanliterature.com/author/aesop/short-story/the-scorpion-and-the-frog',
 author:'Anonim; yaygın fablın Türkçe yeniden anlatımı',grade:5,genre:'story',subtype:'Fabl',tags:'Fabl; hayvan anlatısı; güven; söz ve davranış',createdAt:'2026-10-14T12:00:00.000Z',
 preparationNotes:{
  treatment:'Kaynak sürümün olay örgüsü temel alınarak doğal Türkçe ve karşılıklı konuşmalarla yeniden anlatıldı. Birebir çeviri değildir. Kaynaktaki açıklayıcı ders cümlesi öğrenci metnine alınmadı.',
  sourceTitle:'The Scorpion and the Frog',sourcePublisher:'American Literature',sourceUrl:'https://americanliterature.com/author/aesop/short-story/the-scorpion-and-the-frog',sourceDate:'',
  sourceInspection:'Kaynak anlatının tamamı okundu: karşıya geçme isteği, kurbağanın kaygısı, akrebin gerekçesi, yolun ortasında sokması ve birlikte batmaları korundu. Sayfanın Ezop başlığı kesin yazarlık bilgisi sayılmadı; anlatı için anonim kaydı kullanıldı. Köken ve ilk yayın tarihi hakkında kesin iddia eklenmedi.',
  vocabulary:['ırmak','kıyı','çekinmek','keskin','zehir','yayılmak','engel','huy'],
  structure:'Karşıya geçme isteği ve kurbağanın kaygısı → akrebin gerekçesi ve kurbağanın kabulü → ırmak ortasında sokma → son konuşma ve birlikte batma.',
  candidates:[
   {component:'T.O.5.5/a',evidence:'Çekinmek, kurbağanın sırtına almadan önce sorduğu soruyla; zehir ve yayılmak, sokulmanın ardından gücünün azalmasıyla; engel ve huy, akrebin son sözüyle ilişkilendirilebilir. Irmak ve kıyı için karşıya geçme ve yüzme bağlamı vardır.'},
   {component:'T.O.5.5/b',evidence:'Bu ipuçlarından hareketle seçilen sözcüğün anlamı tahmin edilebilir. Keskin sözcüğünün acıyla kullanımında, bıçak keskinliği yerine acının şiddeti bağlamı değerlendirilir. Yalnız sözlük tanımını ezberden istemek bu bileşeni ölçmez.'},
   {component:'T.O.5.6/b',evidence:'Akrebin kurbağadan ne istediği, yüzme bilmediği için ne olacağını söylediği, sokmanın nerede gerçekleştiği ve son sözleri doğrudan metinden bulunabilir. “Akrebin huyu neden değişmez?” gibi metinde açıklanmayan nedenler açık bilgi diye sorulmaz.'},
   {component:'T.O.5.8/b',evidence:'Kurbağanın “Ya beni sokarsan?” sorusundan başlangıçtaki kaygısı; akrebin gerekçesinin ardından onu sırtına almasından ikna oluşu yakın bağlamla çıkarılabilir.'},
   {component:'T.O.5.9/b',evidence:'Akrebin birlikte boğulacaklarını söylemesi ile yine de kurbağayı sokması bütün metin üzerinden karşılaştırılarak söz ve davranış arasındaki çelişki yorumlanabilir. Ana düşünce yorumları olaylarla desteklenmeli; yalnız tek bir ahlâk cümlesi kabul edilmemelidir.'},
   {component:'T.O.5.13/a',evidence:'Kişiler akrep ve kurbağa; yer ırmak kıyısı ve ırmağın ortası; olay karşıya geçme sırasında sokma ve birlikte batmadır. Belirli gün veya tarih yoktur; zaman uydurulmaz.'},
   {component:'T.O.5.13/b',evidence:'Yüzme bilmeyen akrebin kurbağaya ihtiyaç duyması, kurbağanın kabulüyle yolculuğun başlaması ve sokulmanın yüzememe ile batmaya yol açması arasında ilişkiler kurulabilir.'},
   {component:'T.O.5.15/a',evidence:'Irmak, güven, sokmak ve boğulmak gibi içeriği karşılayan anahtar sözcükler seçilebilir. Güven sözcüğü metinde aynen geçmese de kurbağanın kabul etmesiyle ilişkilendirilebilir.'},
   {component:'T.O.5.15/b',evidence:'Seçilen anahtar sözcüklerin karşıya geçme, kabul etme, sokulma ve birlikte batma olaylarıyla ilişkisi açıklanabilir.'},
   {component:'T.O.5.16/a',evidence:'Başlangıçta akrebin karşıya geçme isteği; gelişmede kaygı, gerekçe ve yolculuk; sonuçta sokma, son konuşma ve batma ayırt edilebilir.'},
   {component:'T.O.5.16/b',evidence:'Başlangıçtaki boğulma gerekçesinin sonuçta gerçekleşmesi ve son konuşmanın önceki sözle çelişmesi bölümler arası bağlantı olarak açıklanabilir.'},
   {component:'T.O.5.21/a',evidence:'Özet öncesinde istek, kaygı, gerekçe, kabul, sokma ve sonuç bilgileri incelenebilir.'},
   {component:'T.O.5.21/c',evidence:'Öğrenci olayları kendi cümleleriyle sıralayarak özetleyebilir; akrebin başlangıçtaki gerekçesi ile son davranışı arasındaki çelişki özette korunmalıdır.'}
  ],
  limits:'Hayvanlara insan davranışı yükleyen fabldır; akreplerin biyolojisi veya insanların kişiliğinin hiç değişmeyeceği yönünde bilimsel kanıt sayılmaz. Anlatıcının hazır ana fikir cümlesi yoktur; ana düşünce açık bilgi gibi sorulmamalıdır. Tam sonuç gösteriliyorsa sonraki olayı tahmin görevi verilmez. Ölüm sonucu yumuşatılıp farklı son eklenmedi. Söz varlığı adaylarının bağlam ipuçları aynı güçte değildir; soru seçilen sözcüğün yakın bağlamına dayanmalıdır.',
  readiness:'Kaynak, anlatı bütünlüğü, söz varlığı ve çıktı adayları incelendi; öğretmen onayı bekleniyor. Aynı cevap farklı çıktılar için ayrı başarı kanıtı sayılmamalıdır.',
  wordCount:text.trim().split(/\s+/u).length,teacherApproved:false
 }
};
const existing=data.findIndex(t=>t.id===entry.id);if(existing>=0)data[existing]=entry;else data.push(entry);
fs.writeFileSync(file,JSON.stringify(data,null,2)+'\n');
console.log(entry.title+' · Öyküleyici → Fabl · '+entry.preparationNotes.wordCount+' sözcük');
