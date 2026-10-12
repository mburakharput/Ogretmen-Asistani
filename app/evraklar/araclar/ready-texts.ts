import {naturalMinuteBody} from "./minute-texts";
import {naturalPetitionBody} from "./petition-texts";
export type ReadyText = {id:string; title:string; group:string; request:string; fields:{key:string;label:string;required?:boolean;placeholder?:string;suggestions?:string[]}[]; sectionLabels?:string[]; suggestions?:Record<string,string[]>};
const details=(...labels:string[])=>labels.map((label,i)=>({key:`detail${i}`,label}));
// Original drafting prompts. They do not assert leave entitlement, a legal deadline or an official decision.
export const petitionTemplates:ReadyText[]=[
 {id:"mazeret",title:"Mazeret izni talebi",group:"İzin ve bildirim",request:"Belirttiğim mazeret nedeniyle belirtilen tarihler için izin talebimin değerlendirilmesini arz ederim.",fields:details("İstenen tarih aralığı","Mazeret ve açıklama")},
 {id:"yillik",title:"Yıllık izin talebi",group:"İzin ve bildirim",request:"Belirtilen tarihler arasında izin kullanma talebimin durumuma uygun olarak değerlendirilmesini arz ederim.",fields:details("İstenen tarih aralığı","Açıklama")},
 {id:"ayliksiz",title:"Aylıksız izin talebi",group:"İzin ve bildirim",request:"Açıklanan gerekçeyle aylıksız izin başvurumun değerlendirilmesini arz ederim.",fields:details("Başlangıç ve istenen süre","Gerekçe")},
 {id:"refakat",title:"Refakat izni talebi",group:"İzin ve bildirim",request:"Belirtilen yakınımın bakımı için refakat izni talebimin, sunduğum belgelerle birlikte değerlendirilmesini arz ederim.",fields:details("Yakınlık ve ihtiyaç açıklaması","Tarih aralığı","Dayanak belge")},
 {id:"dogum",title:"Doğum ve bakım izni başvurusu",group:"İzin ve bildirim",request:"Doğum ve bakım nedeniyle belirttiğim izin talebimin değerlendirilmesini arz ederim.",fields:details("Talep edilen izin türü","Tarih / süre","Açıklama ve belgeler")},
 {id:"sut",title:"Süt izni düzenlemesi talebi",group:"İzin ve bildirim",request:"Süt iznimin belirtilen zaman aralıklarında kullanılmasına ilişkin talebimin değerlendirilmesini arz ederim.",fields:details("İstenen saat aralıkları","Başlangıç tarihi","Açıklama")},
 {id:"evlilik",title:"Evlilik nedeniyle izin başvurusu",group:"İzin ve bildirim",request:"Evlilik nedeniyle belirttiğim tarihlerde izin talebimin değerlendirilmesini arz ederim.",fields:details("Evlilik tarihi","İstenen izin aralığı")},
 {id:"vefat",title:"Vefat nedeniyle izin başvurusu",group:"İzin ve bildirim",request:"Yakınımın vefatı nedeniyle belirttiğim izin başvurusunun değerlendirilmesini arz ederim.",fields:details("Yakınlık ve vefat tarihi","İstenen izin aralığı")},
 {id:"rapor",title:"Sağlık raporu bildirimi",group:"İzin ve bildirim",request:"Ekli sağlık raporumun ilgili işlemlerde değerlendirilmesi için bilgilerinize sunarım.",fields:details("Raporun tarih aralığı","Düzenleyen kurum ve belge bilgisi")},
 {id:"program",title:"Ders programı düzenlemesi",group:"Görev ve eğitim",request:"Ders programımda açıklanan düzenlemenin değerlendirilmesini arz ederim.",fields:details("İstenen düzenleme","Gerekçe")},
 {id:"nobet",title:"Nöbet günü değişikliği",group:"Görev ve eğitim",request:"Nöbet görevime ilişkin belirtilen değişikliğin değerlendirilmesini arz ederim.",fields:[{key:"detail0",label:"Mevcut nöbet gününüz",suggestions:["Pazartesi","Salı","Çarşamba","Perşembe","Cuma"]},{key:"detail2",label:"İstediğiniz nöbet günü",suggestions:["Pazartesi","Salı","Çarşamba","Perşembe","Cuma"]},{key:"detail1",label:"Değişiklik gerekçeniz",placeholder:"Örneğin: Salı günleri lisansüstü derslerime katılmam gerekiyor."}]},
 {id:"nobet-muaf",title:"Nöbet görevine ilişkin talep",group:"Görev ve eğitim",request:"Nöbet göreviyle ilgili talebimin sunduğum gerekçe ve belgeler doğrultusunda değerlendirilmesini arz ederim.",fields:details("Talep","Gerekçe ve belge bilgisi")},
 {id:"gorev",title:"Görevlendirme talebi",group:"Görev ve eğitim",request:"Belirtilen görev için başvurumun değerlendirilmesini arz ederim.",fields:details("Görev / kurum","Tarih aralığı","Açıklama")},
 {id:"gorev-degis",title:"Görevlendirme değişikliği",group:"Görev ve eğitim",request:"Mevcut görevlendirmemin belirtilen gerekçeyle yeniden değerlendirilmesini arz ederim.",fields:details("Görevlendirme yazısı ve görev","İstenen değişiklik ve gerekçe")},
 {id:"sinav",title:"Sınav görevi başvurusu",group:"Görev ve eğitim",request:"Belirtilen sınavdaki görev başvurumun değerlendirilmesini arz ederim.",fields:details("Sınav adı ve tarihi","Görev talebi")},
 {id:"sinav-mazeret",title:"Sınav görevi mazereti",group:"Görev ve eğitim",request:"Sınav görevlendirmeme ilişkin mazeretimin değerlendirilmesini arz ederim.",fields:details("Sınav / görev / tarih","Mazeret")},
 {id:"kurs",title:"Kurs / ders dışı çalışma görevi",group:"Görev ve eğitim",request:"Belirtilen kurs veya ders dışı çalışma için görevlendirme talebimin değerlendirilmesini arz ederim.",fields:details("Çalışmanın adı ve amacı","Tarih / takvim","Hedef grup")},
 {id:"seminer",title:"Seminer / eğitim katılımı",group:"Görev ve eğitim",request:"Belirtilen eğitime katılım talebimin değerlendirilmesini arz ederim.",fields:details("Eğitim adı ve düzenleyen kurum","Tarih / yer","Açıklama")},
 {id:"lisansustu",title:"Lisansüstü öğrenim için düzenleme",group:"Görev ve eğitim",request:"Öğrenimime devam edebilmem için belirtilen düzenleme talebimin değerlendirilmesini arz ederim.",fields:details("Üniversite / program","Ders günleri ve istenen düzenleme")},
 {id:"kulup",title:"Kulüp / komisyon görevi değişikliği",group:"Görev ve eğitim",request:"Kulüp veya komisyon görevime ilişkin değişiklik talebimin değerlendirilmesini arz ederim.",fields:details("Mevcut görev","İstenen değişiklik ve gerekçe")},
 {id:"gezi",title:"Gezi / etkinlik onayı talebi",group:"Görev ve eğitim",request:"Ekteki plan doğrultusunda düzenlemek istediğim etkinliğe ilişkin onay talebimin değerlendirilmesini arz ederim.",fields:details("Etkinlik / gezi adı, yer ve tarih","Katılımcılar ve amaç")},
 {id:"materyal",title:"Materyal ve araç gereç talebi",group:"Okul ve belgeler",request:"Belirtilen eğitim materyallerinin temin edilmesi talebimin değerlendirilmesini arz ederim.",fields:details("İhtiyaç listesi ve miktarlar","Kullanım amacı")},
 {id:"onarim",title:"Bakım / onarım talebi",group:"Okul ve belgeler",request:"Belirtilen sorunla ilgili bakım ve onarım ihtiyacını bilgilerinize sunar, gerekli işlemin değerlendirilmesini arz ederim.",fields:details("Yer ve sorun","Tespit tarihi ve açıklama")},
 {id:"hizmet",title:"Hizmet / görev belgesi talebi",group:"Okul ve belgeler",request:"Belirtilen amaç için görevime ilişkin belgenin tarafıma verilmesini arz ederim.",fields:details("İstenen belge","Kullanım amacı")},
 {id:"bordro",title:"Bordro / gelir belgesi talebi",group:"Okul ve belgeler",request:"Belirtilen döneme ilişkin bordro veya gelir belgesinin tarafıma verilmesini arz ederim.",fields:details("Belge ve dönem","Kullanım amacı")},
 {id:"ozluk",title:"Dosyadan belge örneği talebi",group:"Okul ve belgeler",request:"Özlük dosyamda bulunan belirtilen belge örneğinin tarafıma verilmesini arz ederim.",fields:details("Belge adı ve tarihi","Kullanım amacı")},
 {id:"ekders",title:"Ek ders / ücret inceleme talebi",group:"Okul ve belgeler",request:"Açıklanan ücret hesabının incelenmesini ve sonucunun tarafıma bildirilmesini arz ederim.",fields:details("Dönem ve ilgili ödeme","Fark / açıklama")},
 {id:"bilgi",title:"Bilgi / belge talebi",group:"Okul ve belgeler",request:"Açıklanan konuda bilgi veya belgenin tarafıma verilmesini arz ederim.",fields:details("İstenen bilgi / belge","Açıklama")},
 {id:"itiraz",title:"İşlemin yeniden incelenmesi",group:"Durum bildirimi",request:"Belirtilen işlemin sunduğum açıklama ve belgeler çerçevesinde yeniden incelenmesini arz ederim.",fields:details("İşlem tarihi ve referansı","İtiraz gerekçesi ve talep")},
 {id:"aciklama",title:"Açıklama / savunma sunma",group:"Durum bildirimi",request:"İlgili yazıda belirtilen konuya ilişkin açıklamamı ve ekli belgeleri değerlendirilmek üzere sunarım.",fields:details("İlgili yazının tarih ve sayısı","Olay ve açıklamalar")},
 {id:"durum",title:"Durum bildirimi / başvuru",group:"Durum bildirimi",request:"Açıklanan durumun incelenmesini ve talebimin değerlendirilmesini arz ederim.",fields:details("Durum / olay ve tarih","Başvuru ve talep")},
 {id:"sevk",title:"Sağlık başvurusuna ilişkin talep",group:"İzin ve bildirim",request:"Açıkladığım sağlık başvurusuyla ilgili talebimin yetkili birimce değerlendirilmesini arz ederim.",fields:details("Başvuru yapılan kurum / birim","Talep ve açıklama")},
 {id:"engel",title:"Engel durumuna ilişkin belge bildirimi",group:"İzin ve bildirim",request:"Sunduğum belgenin görevime ilişkin işlemlerde değerlendirilmesini arz ederim.",fields:details("Belgenin tarih ve referansı","Talep edilen işlem")},
 {id:"dogum-ayliksiz",title:"Doğum sonrası aylıksız izin talebi",group:"İzin ve bildirim",request:"Belirttiğim başlangıç ve süre için doğum sonrası aylıksız izin talebimin değerlendirilmesini arz ederim.",fields:details("İstenen başlangıç tarihi ve süre","Dayanak belgeler ve açıklama")},
 {id:"yer-degis",title:"Görev yeri değişikliği talebi",group:"Görev ve eğitim",request:"Açıkladığım gerekçelerle görev yeri değişikliği talebimin değerlendirilmesini arz ederim.",fields:details("Mevcut ve talep edilen görev yeri","Gerekçe")},
 {id:"es-durumu",title:"Eş durumu başvurusu",group:"Görev ve eğitim",request:"Belirttiğim aile ve görev bilgileri kapsamında başvurumun değerlendirilmesini arz ederim.",fields:details("Eşin görev yaptığı kurum / yer","Talep edilen değişiklik ve gerekçe")},
 {id:"norm",title:"Norm kadro işleminin incelenmesi",group:"Durum bildirimi",request:"Belirtilen norm kadro işleminin sunduğum bilgi ve belgeler doğrultusunda yeniden incelenmesini arz ederim.",fields:details("İşlem ve tarih / sayı","İnceleme gerekçesi")},
 {id:"cekilme",title:"Görevden çekilme talebi",group:"Durum bildirimi",request:"Belirttiğim tarih için görevden çekilme başvurumun değerlendirilmesini arz ederim.",fields:details("Talep edilen tarih","Açıklama")},
 {id:"emeklilik",title:"Emeklilik başvurusu",group:"Durum bildirimi",request:"Emeklilik talebimin hizmet kayıtlarım ve ilgili koşullar çerçevesinde değerlendirilmesini arz ederim.",fields:details("Talep edilen tarih","Hizmet / belge bilgileri")},
 {id:"terfi",title:"Derece / kademe işlemi inceleme talebi",group:"Okul ve belgeler",request:"Belirttiğim derece ve kademe işlemine ilişkin kayıtlarımın incelenmesini arz ederim.",fields:details("İlgili tarih ve işlem","Talep ve dayanak belgeler")},
 {id:"hizmet-birlestirme",title:"Hizmet birleştirme talebi",group:"Okul ve belgeler",request:"Belirttiğim önceki hizmetlerin kayıtlarımda değerlendirilmesi talebimi arz ederim.",fields:details("Kurum ve hizmet tarih aralığı","Hizmet belgeleri")},
 {id:"askerlik",title:"Askerlik hizmetine ilişkin başvuru",group:"Okul ve belgeler",request:"Askerlik hizmetime ilişkin belirttiğim işlemin değerlendirilmesini arz ederim.",fields:details("Hizmet tarih aralığı ve belge","Talep edilen işlem")},
 {id:"intibak",title:"Öğrenim değişikliği / intibak talebi",group:"Okul ve belgeler",request:"Öğrenim durumumdaki değişikliğin kayıtlarımda ve ilgili işlemlerde değerlendirilmesini arz ederim.",fields:details("Program ve mezuniyet tarihi","Diploma / belge bilgisi")},
 {id:"aile-yardimi",title:"Aile yardımı durum değişikliği bildirimi",group:"Okul ve belgeler",request:"Aile durumuna ilişkin bildirdiğim değişikliğin ilgili kayıtlarda değerlendirilmesini arz ederim.",fields:details("Değişiklik ve geçerlilik tarihi","Bildirim ve belge bilgileri")},
 {id:"odeme-iade",title:"Ödeme hesabının incelenmesi / iade talebi",group:"Okul ve belgeler",request:"Belirttiğim ödeme hesabının incelenmesini ve talebimin sonucunun bildirilmesini arz ederim.",fields:details("Ödeme dönemi ve tutar","Talep edilen işlem ve açıklama")},
 {id:"banka",title:"Banka hesabı değişikliği bildirimi",group:"Okul ve belgeler",request:"Sunduğum yeni hesap belgesi doğrultusunda ödeme kayıtlarının güncellenmesini arz ederim.",fields:details("Değişikliğin geçerli olacağı dönem","Ekli hesap belgesinin bilgisi")},
 {id:"zimmet",title:"Zimmet / demirbaş durum bildirimi",group:"Durum bildirimi",request:"Belirttiğim demirbaş durumunun incelenmesini ve ilgili kayıtlarda değerlendirilmesini arz ederim.",fields:details("Demirbaş adı ve numarası","Tespit ve talep edilen işlem")},
 {id:"serbest",title:"Serbest dilekçe",group:"Diğer",request:"Talebimin değerlendirilmesini arz ederim.",fields:details("Açıklama","Talep")},
];
export const minuteTemplates:ReadyText[]=[
 ...[
  ["davranis","Öğrenciler arası olay","Öğrenci ve sınıf"],["ders","Ders düzenine ilişkin tespit","Öğrenci ve sınıf"],["cihaz","Cihaz kullanımına ilişkin tespit","Öğrenci ve sınıf"],["ayrilma","Okuldan ayrılmaya ilişkin tespit","Öğrenci ve sınıf"],["esya-zarar","Eşyaya ilişkin hasar tespiti","Okul düzeni"],["kopya","Sınav uygulamasında olay tespiti","Sınav"],["sinava-girmeme","Sınava katılmama tespiti","Sınav"],["sinav-teslim","Sınav evrakı teslimi","Sınav"],["veli-gelmeme","Veli görüşmesine katılım tespiti","Veli iletişimi"],["ulasamama","Veliye ulaşma girişimleri","Veli iletişimi"],["bildirim","Bildirim / tebligat girişimi","Veli iletişimi"],["teslim","Malzeme teslim / tesellüm","Kurum işlemleri"],["kayip","Kayıp / bulunan eşya","Kurum işlemleri"],["ariza","Arıza / güvenlik ihtiyacı tespiti","Kurum işlemleri"],["serbest","Serbest tespit tutanağı","Diğer"],
 ].map(([id,title,group])=>({id,title,group,request:"",fields:[]})),
];
export function petitionBody(template:ReadyText,values:Record<string,string>){
 return naturalPetitionBody(template,values);
}
export function minuteBody(title:string,date:string,values:Record<string,string>){
 const template=minuteTemplates.find(t=>t.id===values.templateId)||minuteTemplates.find(t=>t.title===title);
 return naturalMinuteBody(template,title,date,values);
}

// Type-specific prompts are suggestions, never automatically asserted facts.
const minuteDetails:Record<string,{labels:string[];sections:string[];suggestions:string[][]}>={
 davranis:{labels:["İlgili sınıf / ders veya teneffüs","Olayın gözlenme biçimi"],sections:["Doğrudan gözlenen davranış ve olay sırası","Tarafların kendi ifadeleri","Gerçekleşen destek ve bildirimler"],suggestions:[["Ders sırasında","Teneffüste","Okul bahçesinde"],["Doğrudan gözlem","Görevli öğretmenin bildirimi"]]},
 ders:{labels:["Ders ve sınıf","Dersin ilgili bölümü"],sections:["Ders düzenine ilişkin somut gözlem","Öğrenci / öğretmen açıklaması","Gerçekleşen sınıf içi düzenlemeler"],suggestions:[["Türkçe dersi"],["Ders başlangıcı","Bireysel çalışma","Grup çalışması"]]},
 cihaz:{labels:["Cihaz türü","Kullanımın görüldüğü ders / alan"],sections:["Cihaz kullanımına ilişkin doğrudan tespit","İlgili kişinin açıklaması","Gerçekleşen bilgilendirme / teslim işlemi"],suggestions:[["Cep telefonu","Tablet","Akıllı saat"],["Derslik","Koridor","Okul bahçesi"]]},
 ayrilma:{labels:["Tespit edilen saat aralığı","Yoklamanın / tespitin kaynağı"],sections:["Okuldan ayrılmaya ilişkin doğrulanmış tespit","Öğrenci / veli açıklaması","Gerçekleşen iletişim ve izleme"],suggestions:[[],["Ders yoklaması","Nöbetçi öğretmen gözlemi"]]},
 "esya-zarar":{labels:["Eşya / demirbaş ve konumu","Varsa kayıt / demirbaş numarası"],sections:["Hasarın gözlenen niteliği","Bilgi veren kişinin açıklaması","Gerçekleşen güvenlik / onarım bildirimi"],suggestions:[["Sıra / masa","Kapı / pencere","Eğitim materyali"],[]]},
 kopya:{labels:["Sınavın adı, sınıfı ve oturumu","İlgili soru / evrak bilgisi"],sections:["Sınav sırasında doğrudan gözlenen durum","Öğrencinin açıklaması","Gerçekleşen sınav işlemleri ve ekler"],suggestions:[["Türkçe yazılı sınavı"],[]]},
 "sinava-girmeme":{labels:["Sınavın adı ve tarihi","Yoklama / katılım kaydı"],sections:["Sınava katılım tespiti","Bildirilen mazeret ve bilgi kaynağı","Gerçekleşen bilgilendirme / sonraki işlem"],suggestions:[["Türkçe yazılı sınavı","Dinleme sınavı","Konuşma sınavı"],[]]},
 "sinav-teslim":{labels:["Teslim edilen sınav / oturum","Evrak türü ve adedi","Teslim eden ve teslim alan"],sections:["Teslim edilen evrakın durumu","","Varsa teslim sırasında belirlenen eksikler"],suggestions:[[],["Soru kâğıdı","Cevap kâğıdı","Yoklama listesi"],[]]},
 "veli-gelmeme":{labels:["Planlanan görüşmenin tarihi ve saati","Davetin yöntemi ve kayıt bilgisi"],sections:["Görüşmeye katılım kaydı","Varsa velinin bildirdiği açıklama","Gerçekleşen yeniden iletişim / planlama"],suggestions:[[],["Telefon","Yazılı davet","Yüz yüze bilgilendirme"]]},
 ulasamama:{labels:["İletişim girişimlerinin tarih ve saatleri","Kullanılan iletişim kanalı"],sections:["Her iletişim girişiminin doğrulanmış sonucu","Varsa alınan yanıt ve kaynağı","Gerçekleşen sonraki iletişim adımı"],suggestions:[[],["Telefon","Okulun resmî iletişim kanalı","Yazılı davet"]]},
 bildirim:{labels:["Bildirimin konusu / belge referansı","Muhatap ve kullanılan yöntem"],sections:["Bildirim girişiminin somut sonucu","Muhatabın varsa açıklaması","Gerçekleşen kayıt / sonraki işlem"],suggestions:[[],["Yüz yüze","Yazılı teslim","Resmî iletişim kanalı"]]},
 teslim:{labels:["Malzeme adı, miktarı ve varsa numarası","Teslim eden","Teslim alan"],sections:["Teslim edilen malzemenin durumu","","Varsa eksik / hasar ve gerçekleşen işlemler"],suggestions:[["Kitap / eğitim materyali","Araç gereç","Demirbaş"],[],[]]},
 kayip:{labels:["Eşyanın ayırt edici özellikleri","Son görüldüğü / bulunduğu yer ve zaman"],sections:["Kayıp / bulunma tespiti","Bilgi veren kişinin beyanı","Gerçekleşen saklama / teslim / bildirim"],suggestions:[["Kitap","Çanta","Giysi","Kişisel eşya"],[]]},
 ariza:{labels:["Etkilenen alan / araç","İhtiyacın türü"],sections:["Gözlenen arıza / güvenlik ihtiyacı","Varsa teknik açıklama ve kaynağı","Gerçekleşen önlem / teknik birime bildirim"],suggestions:[[],["Elektrik / aydınlatma","Su / tesisat","Kapı / pencere","Teknik donanım"]]},
 serbest:{labels:["Tespitin konusu"],sections:["Doğrudan tespitler","Açıklamalar ve kaynaklar","Gerçekleşen işlemler"],suggestions:[[]]},
};
for(const template of minuteTemplates){
 const config=minuteDetails[template.id];
 template.fields=config.labels.map((label,i)=>({key:`detail${i}`,label,required:i===0,suggestions:config.suggestions[i],placeholder:label}));
 template.sectionLabels=config.sections;
 const prompts:Record<string,string>={
  davranis:"[Saat] sırasında [yer] alanında [kişinin adı] tarafından [doğrudan gözlenen davranış] gözlenmiştir. Olay sırası: [somut gözlem].",
  ders:"[Ders / sınıf] kapsamında [etkinlik] sırasında doğrudan gözlenen durum: [gözlem]. Ders akışına etkisi: [somut tespit].",
  cihaz:"[Kişi] tarafından [cihaz] kullanımına ilişkin gözlenen durum: [kullanım ve zaman]. Tespitin kaynağı: [kaynak].",
  ayrilma:"[Saat] yoklamasında / tespitinde [öğrenci] için belirlenen durum: [kayıt]. Ayrılmaya ilişkin doğrulanmış bilgi: [bilgi ve kaynağı].",
  "esya-zarar":"[Eşya] üzerinde [hasarın yeri ve niteliği] tespit edilmiştir. Hasarın ne zaman / nasıl oluştuğuna ilişkin bilinen bilgi: [bilgi ve kaynak].",
  kopya:"[Sınav / oturum] sırasında [saat] itibarıyla doğrudan gözlenen durum: [somut gözlem]. İlgili evrak / materyal: [referans].",
  "sinava-girmeme":"[Sınav] katılım listesinde [öğrenci] için belirlenen durum: [yoklama kaydı]. Kayıt saati / kaynağı: [bilgi].",
  "sinav-teslim":"[Evrak türü] toplam [adet] olarak sayılmıştır. Teslim sırasında belirlenen durum: [durum / eksik varsa açıklama].",
  "veli-gelmeme":"[Tarih ve saat] için planlanan görüşmeye ilişkin katılım kaydı: [doğrulanmış durum]. Davet kaydı: [kaynak].",
  ulasamama:"İletişim denemesi: [tarih / saat], [kanal]. Görüşmenin doğrulanmış sonucu: [sonuç].",
  bildirim:"[Belge / konu] için [muhatap] ile gerçekleştirilen bildirim girişimi: [tarih / yöntem]. Sonuç: [doğrulanmış sonuç].",
  teslim:"[Malzeme] toplam [adet] olarak sayılmıştır. Fiziksel durumu: [tespit]. Teslim işleminin gerçekleşme bilgisi: [somut kayıt].",
  kayip:"[Eşya] için doğrudan tespit edilen durum: [kayıp / bulunma bilgisi]. Tespit yeri ve saati: [bilgi].",
  ariza:"[Alan / araç] için gözlenen belirti: [somut belirti]. Kullanıma etkisi: [gözlem]. Teknik neden: [uzman bilgisi varsa kaynağı].",
  serbest:"Doğrudan gözlenen durum: [gözlem]. Tespit zamanı ve bilgi kaynağı: [bilgi].",
 };
 template.suggestions={facts:[prompts[template.id]],statements:["[Ad soyad / unvan] açıklaması: [kişinin kendi ifadesi]. Bilginin alındığı tarih: [tarih]."],actions:["Gerçekleştirilen işlem: [işlem]. İşlemi yapan / bildirilen kişi veya birim: [kişi / birim]. Tarih / saat: [bilgi].","Bu kayıt tarihinde ek işlem veya bildirim bulunmamaktadır."]};
}
