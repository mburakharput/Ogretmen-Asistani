const fs=require('node:fs');const path=require('node:path');
const root=path.join(__dirname,'../app/sinavlar');
const read=name=>JSON.parse(fs.readFileSync(path.join(root,name),'utf8'));
const write=(name,data)=>fs.writeFileSync(path.join(root,name),JSON.stringify(data,null,2)+'\n');
const revisions={
 'maarif-local-text-v1-O009':{
  text:'Nasreddin Hoca bir gün komşusundan bir kazan ödünç almış. Geri götürürken içine küçük bir tencere koymuş. Komşusu tencereyi görünce sormuş:\n— Hoca, bu da nereden çıktı?\n— Senin kazan doğurdu, demiş Hoca.\nKomşusu bir şey demeden kazanı da tencereyi de almış.\n\nBir süre sonra Hoca kazanı yine ödünç istemiş. Komşusu da vermiş. Bir gün geçmiş, beş gün geçmiş; kazan bir türlü geri gelmemiş. Sonunda komşu Hoca’nın kapısını çalmış:\n— Hoca, bizim kazan nerede kaldı?\n— Başın sağ olsun komşu, kazan öldü.\n\nKomşusu öfkelenip itiraz etmiş:\n— Hiç kazan ölür mü?\nHoca da cevap vermiş:\n— Kazanın doğurduğuna inandın da öldüğüne niye inanmıyorsun?',
  vocabulary:['kazan','tencere','ödünç','öfkelenmek','itiraz','inanmak'],
  words:'Ödünç almak geri götürmekle; itiraz etmek “Hiç kazan ölür mü?” sorusuyla; öfkelenmek komşunun tepkisiyle açıklanabilir. Kazan ile tencere aynı olayda iki ayrı kap olarak kullanılır.',
  elements:'Hoca ve komşusu; Hoca’nın kapısı; kazanı ödünç alma, tencereyle geri verme ve ikinci alışta geri vermeme olayları. Zaman belirli bir tarih değil, “bir süre sonra” ve günlerin geçmesiyle anlatılır.',
  relations:'İlk alışta tencerenin kabul edilmesi, son konuşmadaki doğurma ve ölme karşılaştırmasının dayanağıdır.',
  inference:'Komşunun kazanın doğurduğuna itiraz etmeyip öldüğüne itiraz etmesi iki karşılaşma birlikte okunarak yorumlanabilir. Hoca’nın son sorusunun hangi tutarsızlığı gösterdiği metne dayandırılmalıdır.',
  sequence:'İlk ödünç alış → küçük tencereyle geri verme → ikinci ödünç alış → bekleme → kapıda son konuşma.',
  keywords:'Kazan, doğurmak ve ölmek sözcükleri fıkranın iki karşılaşmasını ve son cevabını birbirine bağlar.',
  limits:'Komşunun açgözlülüğü ya da Hoca’nın amacı metinde açık bilgi gibi sorulmamalıdır; yorum iki konuşmaya dayandırılmalıdır. Son sözden sonra hazır ders veya ana fikir eklenmedi. Ödünç ve itiraz bağlamdan anlam tahminine uygundur; kazan ve tencere için ipuçları daha sınırlıdır.'
 },
 'maarif-local-literature-v2-N006':{
  text:'Nasreddin Hoca bir gün elinde yoğurt mayasıyla gölün kıyısına gitmiş. Kaşığı mayaya daldırıp gölün suyuna dökmeye başlamış. Hoca’yı görenler hayretle durmuşlar:\n— Ne yapıyorsun Hoca?\n— Göle maya çalıyorum.\n\nİçlerinden biri dayanamayıp sormuş:\n— Koca göl maya tutar mı hiç?\nHoca gülümseyerek cevap vermiş:\n— Ya tutarsa?',
  vocabulary:['maya','kıyı','kaşık','hayret','çalmak','tutmak'],
  words:'Maya çalmak, mayayı kaşıkla suya dökmekle birlikte verilir; çalmak burada hırsızlık anlamında değildir. Maya tutmak, gölün mayalanması sorusuyla ilişkilidir. Hayret çevredekilerin durup soru sormasıyla gösterilir; kıyı ve kaşık için bağlam ipuçları sınırlıdır.',
  elements:'Hoca, onu görenler ve soru soran kişi; göl kıyısı; mayayı suya dökme ve karşılıklı konuşma. Belirli tarih veya ayrıntılı zaman bilgisi yoktur.',
  relations:'Hoca’nın göle maya dökmesi çevredekilerin sorularını doğurur; son cevap “maya tutar mı?” sorusuna karşılık gelir.',
  inference:'Soru soran kişinin bunun olmayacağını düşündüğü, “Koca göl maya tutar mı hiç?” sözüne dayandırılabilir. Hoca’nın “Ya tutarsa?” cevabının bu beklentiyle karşıtlığı yorumlanabilir; tek bir zorunlu ahlâk sonucu aranmaz.',
  sequence:'Göl kıyısına geliş → mayayı dökme → ne yaptığına ilişkin soru → mayanın tutmasına ilişkin soru → beklenmeyen son cevap.',
  keywords:'Göl, maya ve tutmak sözcüklerinin Hoca’nın yaptığı iş ve son cevapla ilişkisi açıklanabilir.',
  limits:'Kısa fıkra söz varlığını artırmak için uzatılmadı. Maya çalmak ve maya tutmak anlamları bağlamla sorulabilir; bilimsel mayalanma bilgisi istenmez. Son cevap tek bir doğru nasihate indirgenmez. Kaynak sayfasının dayandığı tez ayrıca doğrulanmadı; kullanılan sayfa kaynak olarak korundu.'
 }
};
const data=read('prepared-reading-text-data.json'),patches=read('folklore-editorial-patches.json');
const historical=[...read('reading-review-patches.json'),...read('narrative-text-corrections.json')];
for(const t of data){const r=revisions[t.id];if(!r)continue;
 const previous=t.text;t.text=r.text;t.tags='Türk edebiyatı; Nasreddin Hoca; Fıkra';
 t.preparationNotes={...t.preparationNotes,
  treatment:'Kaynak olay örgüsü ve son cevap korunarak konuşmalarla doğal Türkçe yeniden anlatım hazırlandı. Birebir çeviri değildir; açıklayıcı ders cümlesi öğrenci metnine eklenmedi.',
  vocabulary:r.vocabulary,structure:r.sequence,limits:r.limits,wordCount:t.text.trim().split(/\s+/u).length,teacherApproved:false,
  readiness:'Metne dayalı soru hazırlama adayları incelendi; öğretmen onayı bekleniyor. Sözcük adaylarının bağlam ipuçları aynı güçte değildir. Aynı yanıt farklı çıktılar için ayrı başarı kanıtı sayılmamalıdır.',
  candidates:[
   {component:'T.O.5.5/a',evidence:r.words},
   {component:'T.O.5.5/b',evidence:'Belirtilen bağlam ipuçlarından anlam tahmin edilebilir. '+r.words},
   {component:'T.O.5.6/b',evidence:'Kişilerin yaptıkları ve söyledikleri açık bilgi olarak sorulabilir. '+r.elements},
   {component:'T.O.5.9/b',evidence:r.inference},
   {component:'T.O.5.13/a',evidence:r.elements},
   {component:'T.O.5.13/b',evidence:r.relations},
   {component:'T.O.5.15/a',evidence:r.keywords},
   {component:'T.O.5.15/b',evidence:'Seçilen anahtar sözcüklerin olay ve son konuşmayla bağlantısı açıklanabilir. '+r.keywords},
   {component:'T.O.5.16/a',evidence:'Kısa başlangıç, konuşmaların gelişimi ve beklenmeyen son cevap ayırt edilebilir. '+r.sequence},
   {component:'T.O.5.16/b',evidence:'Son cevabın önceki olay veya soruyla bağlantısı açıklanabilir. '+r.relations},
   {component:'T.O.5.21/c',evidence:'Son cevabın etkisini koruyarak olaylar kendi cümleleriyle kısaca özetlenebilir. '+r.sequence}
  ]};
 const versions=new Set([previous,t.text,...historical.filter(p=>p.id===t.id).flatMap(p=>[p.previousText,p.text])]);
 for(const old of versions){const p={id:t.id,previousText:old,text:t.text,subtype:t.subtype,preparationNotes:t.preparationNotes};const i=patches.findIndex(p=>p.id===t.id&&p.previousText===old);if(i>=0)patches[i]=p;else patches.push(p);}
}
write('prepared-reading-text-data.json',data);write('folklore-editorial-patches.json',patches);
