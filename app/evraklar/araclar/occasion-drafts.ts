import type {ToolDocument} from "./tool-model";
import {categoryOf,occasionProfiles,type OccasionCategory,type OccasionProfile} from "./occasion-profiles";
import {officialDays} from "../../data/social-activities";
// Original, editable school activity texts; quoted works and third-party images are not bundled.
export type OccasionDetails={time?:string;place?:string;presenter1?:string;presenter2?:string;speaker?:string;poemReader?:string;coordinator?:string};
type Fallback=Omit<OccasionProfile,"category">;
const categoryFallback:Record<OccasionCategory,Fallback>={
 milli:{focus:"Ortak tarihimiz, bağımsızlığımız ve birlikte yaşama sorumluluğumuz",meaning:["Bu gün, millî tarihimizin önemli bir olayını hatırlamak için anılır.","Olayı kaynağı belli bilgilerle anlatmak ve değerleri günlük yaşama bağlamak programın amacıdır."],poem:"Geçmişten bir ışık taşırız,\nYan yana geleceğe bakarız.\nEmekle, bilgiyle, umutla,\nBirlikte yarınlar kurarız.",reference:"Konuya uygun, kaynağı belli ve yayımlanmış bir şiir veya nutuk bölümü.",activity:"Olayı kaynakla anlatan kısa yazı ve sınıf panosu çalışması.",slogans:["Geçmişimizi öğreniyor, geleceğimizi birlikte kuruyoruz.","Ortak değerlerimizle yan yanayız."]},
 ogretmen:{focus:"Öğrenme, katılım ve okul topluluğu",meaning:["Bu gün, eğitim ve öğrenme topluluğunun değerini hatırlatır.","Öğrenciler programda görüşlerini paylaşarak sorumluluk alır."],poem:"Bir ses duyulur sınıfımızdan,\nBir düşünce çıkar aklımızdan.\nDinler, öğrenir, paylaşırız,\nBirlikte güzel işler yaparız.",reference:"Öğrenci özgün metinleri veya izinli yayımlanmış şiirler.",activity:"Kısa tanıtım, teşekkür veya öneri kartı hazırlama.",slogans:["Sor, araştır, öğren, paylaş.","Birlikte düşünelim, birlikte üretelim."]},
 okuma:{focus:"Okuma, düşünme, kendini ifade etme ve kültürümüzü paylaşma",meaning:["Bu gün, kitap ve kültür aracılığıyla düşünme ve ifade etme becerisini güçlendirmeyi hedefler.","Okunan metin ve ürünler birlikte paylaşılarak okuma kültürü yaygınlaşır."],poem:"Bir sözcükle açılır yol,\nBir sayfada çoğalır soru.\nOkudukça düşüncem büyür,\nKendi sesim dünyaya yürür.",reference:"Okul kitaplığından öğrenci seçimi; telifli şiirlerin tamamı kullanılmaz.",activity:"Okuduğu bir metni tanıtma ve öneri kartı yazma.",slogans:["Bir sayfa aç, yeni bir düşünceye ulaş.","Oku, düşün, kendi sözünü söyle."]},
 cevre:{focus:"Doğayı korumak, kaynakları özenli kullanmak ve çevreye karşı sorumluluk almak",meaning:["Bu gün, çevreyi korumanın küçük davranışlarla başladığını hatırlatır.","Öğrenciler okul ve evde uygulayacakları somut bir davranış seçer."],poem:"Bir yaprakta yarının sesi,\nBir damlada yaşamın nefesi.\nÖzenle koruruz çevremizi,\nBirlikte büyütürüz umudumuzu.",reference:"Çevre, Şehircilik ve İklim Değişikliği Bakanlığı materyalleri.",activity:"Okul çevresi gözlemi ve çözüm önerisi kartı.",slogans:["Küçük bir adım, daha temiz bir çevre.","Kaynakları koru, geleceğe katkı sun."]},
 toplum:{focus:"Birbirimizi dinleme, dayanışma, eşit katılım ve saygı",meaning:["Bu gün, toplumsal bir konuya dikkat çekerek saygı ve dayanışmayı güçlendirmeyi amaçlar.","Öğrenciler kendi çevrelerinde yapabilecekleri küçük katkıları belirler."],poem:"Bir ses duyulur sınıfımızdan,\nBir düşünce çıkar aklımızdan.\nDinler, öğrenir, paylaşırız,\nBirlikte güzel işler yaparız.",reference:"Güvenilir kamu kurumu materyalleri.",activity:"Konuya ilişkin empati kartı veya kısa canlandırma.",slogans:["Herkes için yer, herkes için söz.","Birbirimizi duyalım, birlikte güçlenelim."]},
 saglik:{focus:"Sağlıklı alışkanlıklar, güvenilir bilgi ve gerektiğinde uzmanlardan yardım isteme",meaning:["Bu gün, sağlık ve güvenlik konusunda doğru bilgiyi hatırlatır.","Öğrenciler yaşa uygun, güvenli davranışları belirler; tıbbi uygulama anlatılmaz."],poem:"Sağlık bir hazine, bilgi bir kalkan,\nDoğru bilgiyle yaşam yön alır.\nSormak bir cesaret, bakım bir özen,\nSağlıklı yarınlar birlikte kurulur.",reference:"Sağlık Bakanlığı ve ilgili kurum materyalleri.",activity:"Güvenilir bilgi kartı ve kısa sağlık yoklama listesi.",slogans:["Güvenilir bilgi, bilinçli seçim.","Sağlıklı alışkanlıklar birlikte gelişir."]},
 bilim:{focus:"Merak, araştırma, güvenli teknoloji ve üretme",meaning:["Bu gün, bilgiyi sorgulayarak ve güvenle kullanarak üretmeyi hatırlatır.","Öğrenciler kısa bir araştırma veya tasarım çalışması hazırlar."],poem:"Bir soru bir deneyle yola çıkar,\nGözlem, düşün, yeniden dene.\nMerakla büyür bilgi,\nPaylaştıkça çoğalır.",reference:"TÜBİTAK ve ilgili kurum materyalleri.",activity:"Mini proje kartı: soru, yöntem ve kaynak.",slogans:["Merak et, araştır, üret.","Bilgi paylaşıldıkça çoğalır."]},
};
const months=["Ocak","Şubat","Mart","Nisan","Mayıs","Haziran","Temmuz","Ağustos","Eylül","Ekim","Kasım","Aralık"];
export function occasionDefaultDate(context:string,academicYear:string):string{
 const date=officialDays.find(day=>String(day.id)===context)?.date||"";
 const match=date.match(/^(\d{1,2})(?:[–-]\d{1,2})?\s+([^\s]+)/);
 const month=match?months.findIndex(m=>m.toLocaleLowerCase("tr-TR")===match[2].toLocaleLowerCase("tr-TR")):-1;
 const start=Number(academicYear.match(/\d{4}/)?.[0]);
 if(match&&month>=0&&start){const year=start+(month<8?1:0);return `${year}-${String(month+1).padStart(2,"0")}-${match[1].padStart(2,"0")}`;}
 return new Intl.DateTimeFormat("sv-SE",{timeZone:"Europe/Istanbul"}).format(new Date());
}
export const longDate=(iso:string)=>/^\d{4}-\d{2}-\d{2}$/.test(iso)?`${Number(iso.slice(8,10))} ${months[Number(iso.slice(5,7))-1]} ${iso.slice(0,4)}`:iso;
const clock=(start:string,add:number)=>{if(!/^\d{2}:\d{2}$/.test(start))return "";const t=Number(start.slice(0,2))*60+Number(start.slice(3))+add;return `${String(Math.floor(t/60)%24).padStart(2,"0")}.${String(t%60).padStart(2,"0")}`;};
export function resolveProfile(id:number,name:string):OccasionProfile{
 if(Object.hasOwn(occasionProfiles,id))return occasionProfiles[id];
 const category=Number.isInteger(id)&&id>0?categoryOf(id):"toplum",base=categoryFallback[category];
 return {...base,category,meaning:[`${name}: ${base.meaning[0]}`,base.meaning[1]]};
}
export function occasionDraft(d:ToolDocument,name:string,details:OccasionDetails={}):ToolDocument{
 const id=Number(d.context),profile=resolveProfile(id,name),focusLower=profile.focus.toLocaleLowerCase("tr-TR");
 const purpose=`${name}: ${profile.focus}. Çalışma, öğrencilerin konuya ilişkin düşüncelerini özgün ürünlerle paylaşmasını amaçlar.`;
 const fields={...d.fields,purpose,poem:profile.poem};
 if(d.kind==="pano")return {...d,title:name+" · Pano",fields:{...fields,poem:profile.poem,slogans:profile.slogans.join("\n"),activity:profile.activity,sources:profile.reference},rows:[["Bugün neyi düşünüyoruz?",profile.focus+"."],["Günün anlamı",profile.meaning[0]],["Neden önemli?",profile.meaning[1]],["Ben ne yapabilirim?",profile.slogans[0]],["Söz sende",profile.activity]]};
 const hasSpeaker=Boolean(details.speaker?.trim()),hasReader=Boolean(details.poemReader?.trim());
 const p1=details.presenter1?.trim()||"1. sunucu",p2=details.presenter2?.trim()||"2. sunucu",speaker=details.speaker?.trim()||"Konuşmacı",reader=details.poemReader?.trim()||"Şiir okuyan öğrenci",coordinator=details.coordinator?.trim()||"Görevli öğretmen",place=details.place?.trim()||"",start=details.time||"";
 const placeClause=place?(/\b(da|de|ta|te)$/i.test(place)?` ${place}`:` ${place} alanında`):"";
 const speakerInvite=hasSpeaker?`${speaker} adlı konuşmacımızı`:"görevli konuşmacımızı";
 const readerInvite=hasReader?`${reader} adlı arkadaşımızı`:"şiirimizi okuyacak arkadaşımızı";
 const tone=profile.ceremony==="anma"||profile.ceremony==="saygi";
 const opening=`${p1}: Değerli öğretmenlerimiz ve sevgili arkadaşlarımız, okulumuzda düzenlenen ${name} programına hoş geldiniz. Bu anlamlı günde${placeClause} ${tone?"bir aradayız.":"bir arada olmaktan mutluluk duyuyoruz."}\n${p2}: Bugün ${focusLower} üzerine birlikte düşüneceğiz.`;
 const speech=`Değerli öğretmenlerimiz, sevgili arkadaşlarımız,

${profile.meaning.join("\n\n")}

Bugün ${focusLower} üzerine düşünmek için bir aradayız. Bu konuyu yalnızca bir günün başlığı olarak hatırlamakla yetinmeyelim. Söylediklerimizin günlük yaşamda bir karşılığı olsun: bir bilgiyi öğrenirken soralım, karar verirken düşünelim, birlikte çalışırken birbirimizi dinleyelim. Okulumuzda başlayan küçük bir davranış, ailemizde ve çevremizde de güzel bir örneğe dönüşebilir.

${profile.slogans[0]} Hepinize teşekkür ederim.`;
 const ceremony=profile.ceremony,stages:string[][]=[];let offset=0;
 const add=(minutes:number,item:string,role:string,text:string,label?:string)=>{const t=label||(start?clock(start,offset):"");stages.push([`${t?t+" · ":""}${minutes} dk`,item,role,text]);if(label&&start){const fixed=Number(label.slice(0,2))*60+Number(label.slice(3)),begin=Number(start.slice(0,2))*60+Number(start.slice(3));offset=Math.max(offset,fixed-begin);}offset+=minutes;};

 add(2,"Açılış ve karşılama",`${p1} ve ${p2}`,`${opening}\n${p1}: Programımızda günün anlamını anlatan konuşmayı, şiiri ve arkadaşlarımızın hazırladığı paylaşımı dinleyeceğiz.\n${p2}: ${tone?"Anma programımızı saygı ve dikkatle takip etmenizi rica ediyoruz.":"Bu özel günü birlikte paylaşırken görev alan arkadaşlarımıza desteğiniz için teşekkür ediyoruz."}`);
 if(ceremony)add(3,"Saygı duruşu ve İstiklal Marşı",coordinator,`${p1}: ${id===19?"Saat 09.05. Cumhuriyetimizin kurucusu Gazi Mustafa Kemal Atatürk'ü saygıyla anıyoruz.":"Gazi Mustafa Kemal Atatürk ve aziz şehitlerimizin anısına saygı duruşuna, ardından İstiklal Marşı'mızı söylemeye davet ediyoruz."}\n${p2}: Saygı duruşu ve İstiklal Marşı için ayağa kalkmanızı rica ediyoruz.\n${p1}: Teşekkür ederiz, yerlerinize oturabilirsiniz.`,id===19?"09.05":undefined);
 add(5,"Günün anlam ve önemi konuşması",speaker,`${p2}: ${name} dolayısıyla hazırlanan konuşmayı sunmak üzere ${speakerInvite} davet ediyoruz.\n\n${speech}\n\n${p1}: Bu anlamlı konuşma için teşekkür ederiz.`);
 add(3,"Günün hikâyesi",`${p1} ve ${p2}`,`${p1}: ${profile.meaning[0]}\n${p2}: ${profile.meaning[1]||profile.focus+"."}\n${p1}: Bugünün bize hatırlattığı sorumluluğu düşünürken, yalnızca geçmişi veya büyük olayları değil, kendi davranışlarımızı da gözden geçirebiliriz.\n${p2}: ${profile.slogans[0]} Şimdi bu düşünceyi şiirin diliyle dinleyeceğiz.`);
 add(3,"Şiir dinletisi",reader,`${p1}: Günün duygusunu anlatan şiiri okumak üzere ${readerInvite} davet ediyoruz.\n\n${profile.poem}\n\n${p2}: Şiiri içtenlikle okuyan arkadaşımıza teşekkür ederiz.`);
 add(6,"Öğrenci paylaşımı: "+profile.focus.split(",")[0],speaker,`${p1}: Şimdi arkadaşlarımızın ${name} için hazırladığı çalışmayı paylaşacağız.\n${p2}: ${profile.activity}\n${p1}: Paylaşım sırasında her arkadaşımızdan kendi düşüncesini, seçtiği örneği ve bu örneğin günün anlamıyla ilişkisini anlatmasını bekliyoruz.\n${speaker}: ${profile.meaning[1]||profile.meaning[0]} Bu düşünceden hareketle kendi çevremizde yapabileceğimiz bir katkıyı seçebiliriz.\n${p2}: Çalışmalarını paylaşan arkadaşlarımıza teşekkür ederiz.`);
 const scenes:Record<OccasionCategory,[string,string,string]>={
 milli:["Bir sorumluluk, bir söz","Tarihimizi bilmek, bize bırakılan sorumluluğu anlamanın başlangıcıdır.","Ben de öğrendiğim bir bilgiyi doğru anlatacak, ortak değerlerimize özen göstereceğim."],
 ogretmen:["Bir öğrenme anı","Bir soruyu anlayamadığımda yeniden sormaktan çekinmiyorum. Öğrenmek bazen denemek, yanılmak ve tekrar çalışmaktır.","Bana yol gösteren öğretmenime teşekkür etmek için öğrendiğimi özenle kullanacağım."],
 okuma:["Bir metin, iki okur","Ben bu metinde bir sorunun cevabını aradım. Okurken anlamadığım kelimeleri not ettim; metni yeniden okuyunca bazı ayrıntıları fark ettim.","Ben de arkadaşımın dikkatini çeken bölümü dinledim. Aynı metinden farklı düşünceler çıkarabileceğimizi gördüm."],
 cevre:["Günlük bir seçim","Bazen tek kişinin davranışının önemsiz olduğunu düşünüyoruz. Oysa ortak kullandığımız bir yeri temiz bırakmak ve gereksiz tüketimden kaçınmak bizim elimizde.","Ben bugün bir alışkanlığımı gözden geçireceğim. Yapabileceğim küçük bir adımı seçip sürdürmeye çalışacağım."],
 toplum:["Birbirimizi duymak","Arkadaşımın ne düşündüğünü sormadan onun yerine karar verirsem, ihtiyacını anlayamayabilirim.","Önce dinleyelim. Birlikte çözüm ararken herkesin sözünü duyabileceği bir ortam oluşturalım."],
 saglik:["Doğru bilgiyi ararken","İnternette gördüğüm her sağlık bilgisini doğru kabul etmemeliyim. Anlamadığım bir konuda güvendiğim bir yetişkine ve sağlık uzmanına danışabilirim.","Bir arkadaşımın sağlık durumuyla ilgili tahminde bulunmak yerine ona saygı göstereceğim. Günlük yaşamda güvenli ve sağlıklı alışkanlıkları önemseyeceğim."],
 bilim:["Bir sorunun peşinde","Bir fikri duyunca nasıl ve neden sorularını sorabilirim. Cevap ararken bilgiyi nereden öğrendiğime dikkat etmeliyim.","Bir düşünceyi arkadaşlarımla tartışıp örneklerle açıklayacağım. İlk denemem istediğim gibi olmazsa yeniden düşünmekten vazgeçmeyeceğim."]
 };
 const scene=scenes[profile.category];
 add(4,scene[0],`${speaker} ve ${reader}`,`${p1}: ${name} dolayısıyla iki arkadaşımızın kısa paylaşımını dinliyoruz.\n${speaker}: ${scene[1]}\n${reader}: ${scene[2]}\n${speaker}: ${profile.slogans[0]}\n${reader}: ${profile.slogans[1]||profile.slogans[0]}\n${p2}: Bu düşünceleri bizimle paylaşan arkadaşlarımıza teşekkür ederiz.`);
 add(3,"Birlikte düşünelim",`${p1} ve ${p2}`,`${p1}: Bugünkü paylaşımın sonunda şu soruyu düşünelim: ${focusLower} konusunda okulda veya evde nasıl bir adım atabiliriz?\n${p2}: Yanımızdaki kişiyi dinlemek, bir bilgiyi sorgulamak veya başladığımız işi özenle tamamlamak küçük ama değerli bir başlangıçtır.\n${p1}: ${profile.slogans[0]}\n${p2}: ${profile.slogans[1]||profile.slogans[0]}`);
 add(2,"Kapanış ve teşekkür",`${p1} ve ${p2}`,`${p1}: ${name} programımızın sonuna geldik. Konuşmayı ve şiiri hazırlayan, çalışmasını paylaşan arkadaşlarımıza, bize rehberlik eden öğretmenlerimize ve programı takip eden herkese teşekkür ederiz.\n${p2}: ${tone?"Saygıyla anıyor, bize bırakılan sorumluluğu çalışarak yaşatıyoruz.":profile.slogans[1]||profile.slogans[0]}\n${p1}: Hepinize iyi günler diliyoruz.`);

 const materials=`Ses sistemi ve alan kontrolü; ${ceremony?"bayrak ve İstiklal Marşı düzeni; ":""}öğrenci ürünleri; şiir ve konuşma metinlerinin kaynaklarının gözden geçirilmesi.\nHazırlık ve prova: görev dağılımı, bir ön okuma ve bir tam prova; toplam süre yaklaşık ${offset} dakika.`;
 // All known detail fields are explicitly written to fields so EditableTool round-trips work
 const detailFields:Record<string,string>={};
 for(const key of ["presenter1","presenter2","speaker","poemReader","coordinator"] as const)if(details[key]!==undefined)detailFields[key]=details[key]||"";
 if(details.time!==undefined)detailFields.time=details.time;
 if(details.place!==undefined)detailFields.place=details.place;
 return {...d,title:`${name} ${tone?"Anma Töreni":"Kutlama Töreni"}`,fields:{...fields,speech,materials,evaluation:"",...detailFields},rows:stages};
}
