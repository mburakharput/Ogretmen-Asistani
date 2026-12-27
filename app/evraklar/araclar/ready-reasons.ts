// Her dilekçe (48) ve tutanak (15) türü için Türkçe ek ve cümle birleşimine uygun hazır seçenekler.
// Öğretmen yazmak zorunda kalmadan açılır menüden seçtiğinde doğal Türkçe metne doğrudan oturur.

export type ReadyReasonMap = Record<string, Record<string, string[]>>;

export const petitionReasonOptions: ReadyReasonMap = {
  mazeret: {
    detail0: ["bugün", "yarın", "bu hafta Cuma günü", "önümüzdeki Pazartesi ve Salı günleri"],
    detail1: [
      "ailevi sebepler",
      "birinci derece yakınımın sağlık problemi",
      "resmî bir kurumda tamamlanması gereken zorunlu işlemim",
      "ikametgahımla ilgili acil bir durum",
      "çocuğumun sağlık kontrolü",
    ],
  },
  yillik: {
    detail0: ["yarıyıl tatili döneminde", "yaz tatili döneminde", "belirttiğim tarihler"],
    detail1: [
      "Ailevi işlerimi ve kişisel planlarımı düzenlemek istiyorum.",
      "Sağlık ve dinlenme ihtiyacım bulunmaktadır.",
      "Şehir dışındaki ailemi ziyaret etmem gerekiyor.",
    ],
  },
  ayliksiz: {
    detail0: ["6 ay süreyle", "1 yıl süreyle", "bir eğitim öğretim yılı boyunca"],
    detail1: [
      "ailevi sebepler",
      "bakıma muhtaç yakınımın bakımı",
      "kişisel ve mesleki planlamam",
      "sağlık sürecimin takibi",
    ],
  },
  refakat: {
    detail0: [
      "Eşimin tedavisi nedeniyle refakatime ihtiyaç duyulmaktadır.",
      "Annemin tedavisi nedeniyle refakatime ihtiyaç duyulmaktadır.",
      "Babamın tedavisi nedeniyle refakatime ihtiyaç duyulmaktadır.",
      "Çocuğumun tedavisi nedeniyle refakatime ihtiyaç duyulmaktadır.",
    ],
    detail1: ["önümüzdeki 10 gün", "raporda belirtilen süre", "belirtilen tarih aralığı"],
    detail2: ["ekli sağlık kurulu raporu", "hastane tarafından verilen refakat belgesi"],
  },
  dogum: {
    detail0: ["doğum öncesi analık izni", "doğum sonrası analık izni", "babalık izni"],
    detail1: ["raporda belirtilen süre", "10 gün süreyle", "yasal izin süresi"],
    detail2: ["İlgili sağlık raporu ekte sunulmuştur.", "Doğum belgesi ekte sunulmuştur."],
  },
  sut: {
    detail0: ["günün ilk saatlerinde", "günün son saatlerinde", "öğle arasından sonraki ilk saatlerde"],
    detail1: ["doğum iznimin bitişinden itibaren", "önümüzdeki hafta başından itibaren", "bugün"],
    detail2: ["Ders programımın buna göre planlanmasını talep ediyorum."],
  },
  evlilik: {
    detail0: ["hafta sonu", "önümüzdeki ay", "belirlenen nikâh tarihi"],
    detail1: ["nikâh tarihinden itibaren 7 gün", "evlilik tarihini takip eden 1 hafta"],
  },
  vefat: {
    detail0: [
      "Yakınım vefat etmiştir.",
      "Birinci derece yakınım vefat etmiştir.",
      "Eşimin birinci derece yakını vefat etmiştir.",
    ],
    detail1: ["vefat tarihinden itibaren 7 gün", "defin işlemlerini kapsayan 7 gün"],
  },
  rapor: {
    detail0: ["bugün", "bugün ve yarın", "belirtilen istirahat tarihleri"],
    detail1: ["aile hekimliğince düzenlenen sağlık raporu", "devlet hastanesince düzenlenen istirahat raporu", "e-Rapor sistemi üzerinden alınan barkodlu rapor"],
  },
  program: {
    detail0: [
      "ders saatlerimin öğleden önceye alınması",
      "ders saatlerimin öğleden sonraya alınması",
      "haftanın bir gününün boşaltılması",
      "aynı güne yoğunlaşan derslerimin dengelenmesi",
    ],
    detail1: [
      "lisansüstü derslerime katılmam gerekiyor",
      "süt izni düzenlemem gerekiyor",
      "ulaşım ve ailevi sebepler",
      "sağlık durumum nedeniyle tedavi saatlerimle çakışmaması gerekiyor",
    ],
  },
  nobet: {
    detail0: ["Pazartesi", "Salı", "Çarşamba", "Perşembe", "Cuma"],
    detail2: ["Pazartesi", "Salı", "Çarşamba", "Perşembe", "Cuma"],
    detail1: [
      "lisansüstü derslerime katılmam gerekiyor",
      "ailevi sebepler",
      "düzenli sağlık kontrollerim bulunmaktadır",
      "aynı gün yürütmem gereken kulüp / egzersiz çalışması bulunmaktadır",
      "ulaşım şartları nedeniyle güçlük yaşamaktayım",
    ],
  },
  "nobet-muaf": {
    detail0: ["nöbet görevinden muaf tutulma", "nöbet yerimin kolay erişilebilir bir katta planlanması"],
    detail1: [
      "sağlık durumuma ilişkin rapor",
      "gebelik durumuma ilişkin doktor raporu",
      "engellilik durumuma ilişkin belge",
      "süt izni kullanımım",
    ],
  },
  gorev: {
    detail0: ["sınav komisyonu", "eğitim programı", "proje koordinasyon çalışması", "kurs / seminer"],
    detail1: ["belirtilen tarih aralığı", "bu dönem boyunca", "bir sonraki ay"],
    detail2: ["Çalışmaya katkı sunmak istiyorum.", "Alanımdaki deneyimim doğrultusunda görev almak istiyorum."],
  },
  "gorev-degis": {
    detail0: ["ilgili görevlendirme yazısı", "kulüp / komisyon görevlendirmesi", "sınav görevlendirmesi"],
    detail1: [
      "Ders programımla zaman çakışması bulunmaktadır.",
      "Sağlık durumum nedeniyle görevimi sağlıklı biçimde sürdüremiyorum.",
      "Ailevi sorumluluklarım nedeniyle değişiklik gerekmektedir.",
    ],
  },
  sinav: {
    detail0: ["LGS ortak sınavı", "açık öğretim sınavı", "bursluluk sınavı", "okul ortak yazılı sınavı"],
    detail1: ["gözetmenlik", "salon başkanlığı", "yedek gözetmenlik", "komisyon üyeliği"],
  },
  "sinav-mazeret": {
    detail0: ["yaklaşan ortak sınav görevi", "hafta sonu sınav görevi"],
    detail1: [
      "sağlık raporum bulunmaktadır",
      "ailevi acil bir durumum vardır",
      "aynı tarihte şehir dışında bulunmam gerekiyor",
    ],
  },
  kurs: {
    detail0: ["Türkçe DYK kursu", "okuma-yazma ve anlama atölyesi", "yazarlık ve ifade becerileri çalışması", "akıl ve zekâ oyunları egzersizi"],
    detail1: ["1. dönem boyunca", "2. dönem boyunca", "hafta sonu programı"],
    detail2: ["5. sınıf öğrencileri", "6. sınıf öğrencileri", "7. sınıf öğrencileri", "8. sınıf öğrencileri"],
  },
  seminer: {
    detail0: ["hizmet içi eğitim semineri", "Maarif Modeli uygulama eğitimi", "ölçme ve değerlendirme atölyesi", "dijital içerik geliştirme kursu"],
    detail1: ["Millî Eğitim Bakanlığı tarafından düzenlenen program", "İl / İlçe MEM tarafından bildirilen takvim"],
    detail2: ["Eğitim sonucunda kazanımlarımı derslerimde uygulamayı hedefliyorum."],
  },
  lisansustu: {
    detail0: ["yüksek lisans programı", "doktora programı"],
    detail1: [
      "Haftanın belirli günlerinde zorunlu derslere devam etmem gerekiyor.",
      "Tez danışmanlığı ve seminer oturumlarına katılmam gerekiyor.",
    ],
  },
  kulup: {
    detail0: ["mevcut sosyal kulüp danışmanlığı", "okul komisyon üyeliği"],
    detail1: [
      "Alanım ve ilgi duyduğum çalışmalar doğrultusunda farklı bir kulüpte daha verimli olacağımı düşünüyorum.",
      "Ders programımla kulüp saatleri çakışmaktadır.",
    ],
  },
  gezi: {
    detail0: ["ilçe kütüphanesi kültür gezisi", "müze ve tarihî alan gezisi", "kitap fuarı ziyareti", "doğa ve çevre gözlem etkinliği"],
    detail1: ["sınıf öğrencilerinin kültürel ve eğitsel gelişimi"],
  },
  materyal: {
    detail0: ["yazıcı toneri ve A4 fotokopi kâğıdı", "akıllı tahta kalemi ve silgi", "sınıf kitaplığı için okuma kitapları", "etkinlik ve pano kırtasiye malzemeleri"],
    detail1: ["ders içi etkinlikler ve sınav kâğıdı çoğaltımı", "sınıf içi okuma ve yazma çalışmaları"],
  },
  onarim: {
    detail0: ["Sınıf kapı kilidinde arıza bulunmaktadır.", "Akıllı tahta bağlantısında sorun yaşanmaktadır.", "Sınıf aydınlatma armatürü çalışmamaktadır.", "Sınıf sırası / pencere kolu hasar görmüştür."],
    detail1: ["ders işlenişi ve öğrenci güvenliği açısından öncelikli olarak incelenmesi gereken bir durumdur"],
  },
  hizmet: {
    detail0: ["görev yeri belgesi", "hizmet döküm belgesi", "eğitim / öğrenim durumu için görev belgesi"],
    detail1: ["banka işlemleri", "lisansüstü kayıt işlemleri", "resmî kurum başvurusu", "pasaport / vize işlemleri"],
  },
  bordro: {
    detail0: ["son 3 aya ait maaş bordrosu", "ek ders ücret dökümü", "yıllık gelir durum belgesi"],
    detail1: ["banka / kredi işlemleri", "resmî kurum başvurusu", "kira / sözleşme işlemleri"],
  },
  ozluk: {
    detail0: ["atama kararnamesi", "hizmet cetveli", "başarı belgesi örneği", "son terfi onayı"],
    detail1: ["resmî başvuru", "kişisel arşivim", "kurum içi değerlendirme"],
  },
  ekders: {
    detail0: ["geçen aya ait ek ders", "bu aya ait ek ders", "kurs / egzersiz ek ders"],
    detail1: ["eksik hesaplandığını düşündüğüm saatler", "nöbet ücretinin yansımaması", "sınav görevi ücretinin kontrolü"],
  },
  bilgi: {
    detail0: ["ders programı değişikliği", "nöbet çizelgesi", "norm kadro bilgileri", "hizmet puanı hesabı"],
    detail1: ["Konuya ilişkin güncel bilginin yazılı olarak tarafıma bildirilmesini istiyorum."],
  },
  itiraz: {
    detail0: ["ek ders çizelgesi", "görevlendirme işlemi", "sınav görev dağıtımı", "norm kadro güncellemesi"],
    detail1: ["İlgili kayıtlarla mevcut belgelerim arasında uyumsuzluk bulunmaktadır."],
  },
  aciklama: {
    detail0: ["kurum tarafından tebliğ edilen yazı"],
    detail1: ["Belirtilen tarihte görevimin başındaydım ve konuya ilişkin açıklama ile ekler sunulmuştur."],
  },
  durum: {
    detail0: ["Görevime ilişkin kişisel durumumda değişiklik meydana gelmiştir."],
    detail1: ["İlgili belgeler ekte sunulmuştur."],
  },
  sevk: {
    detail0: ["ilçe devlet hastanesi", "aile sağlığı merkezi", "göz / KBB / ortopedi polikliniği"],
    detail1: ["Muayene ve tetkik işlemlerim için gerekli izin düzenlemesinin yapılmasını istiyorum."],
  },
  engel: {
    detail0: ["güncel engelli sağlık kurulu raporu"],
    detail1: ["nöbet, ders programı ve görev düzenlemelerinde dikkate alınması"],
  },
  "dogum-ayliksiz": {
    detail0: ["doğum izninin bitiminden itibaren 12 ay", "doğum izninin bitiminden itibaren 24 ay"],
    detail1: ["Bebeğimin bakımı nedeniyle aylıksız izin kullanmak istiyorum."],
  },
  "yer-degis": {
    detail0: ["Mevcut görev yerimden ilçe içi / il içi farklı bir okula geçiş talebim bulunmaktadır."],
    detail1: ["aile birliği", "sağlık durumu", "ulaşım ve ikamet kolaylığı"],
  },
  "es-durumu": {
    detail0: ["ilgili il / ilçede kamu kurumunda"],
    detail1: ["Aile bütünlüğümüzün korunması açısından görev yerimin eşimin bulunduğu yere alınması önem taşımaktadır."],
  },
  norm: {
    detail0: ["okul norm kadro tespiti"],
    detail1: ["ders yükü ve şube sayısı hesabının yeniden kontrol edilmesi"],
  },
  cekilme: {
    detail0: ["belirttiğim tarih"],
    detail1: ["Kişisel sebeplerle görevimden ayrılmak istiyorum."],
  },
  emeklilik: {
    detail0: ["belirttiğim tarih"],
    detail1: ["hizmet süremi tamamladığımı gösteren kayıtlar"],
  },
  terfi: {
    detail0: ["derece / kademe ilerlemesi"],
    detail1: ["eksik veya hatalı işlendiğini değerlendirdiğim hizmet süresi"],
  },
  "hizmet-birlestirme": {
    detail0: ["SGK / özel okul hizmetlerim"],
    detail1: ["ekli hizmet dökümü ve onaylı çalışma belgeleri"],
  },
  askerlik: {
    detail0: ["terhis belgesi bilgileri"],
    detail1: ["askerlik süresinin hizmetten sayılması"],
  },
  intibak: {
    detail0: ["yüksek lisans mezuniyeti", "doktora mezuniyeti", "yeni bir lisans programı mezuniyeti"],
    detail1: ["e-Devlet mezuniyet belgesi / diploma örneği"],
  },
  "aile-yardimi": {
    detail0: ["evlilik", "çocuk doğumu", "eşin çalışma durumundaki değişiklik"],
    detail1: ["aile durum bildirimi formu ve nüfus kayıt örneği"],
  },
  "odeme-iade": {
    detail0: ["son maaş / ek ders ödemesi"],
    detail1: ["Kesinti veya fark tutarının yeniden incelenmesini talep ediyorum."],
  },
  banka: {
    detail0: ["önümüzdeki maaş dönemi"],
    detail1: ["yeni banka IBAN bilgisini gösteren onaylı belge"],
  },
  zimmet: {
    detail0: ["teslim edilen tablet / bilgisayar / ders materyali"],
    detail1: ["Ürünün kullanım dışı kaldığı veya bakım gerektirdiği tespit edilmiştir."],
  },
  serbest: {
    detail0: ["Konuya ilişkin açıklamalarımı bilgilerinize sunuyorum."],
    detail1: ["Gereğinin yapılmasını talep ediyorum."],
  },
};

export const minuteReasonOptions: ReadyReasonMap = {
  davranis: {
    detail0: ["teneffüs", "ders arası", "öğle arası", "ders"],
    detail1: ["doğrudan gözlem", "nöbetçi öğretmenin bildirimi", "sınıf başkanının bildirimi"],
    facts: [
      "Öğrenciler arasında sözlü tartışma yaşandığı ve yüksek sesle karşılıklı uygunsuz ifadeler kullanıldığı tespit edilmiştir.",
      "Öğrencinin sınıf arkadaşının eşyasını izinsiz aldığı ve aralarında gerginlik oluştuğu görülmüştür.",
      "Öğrenciler arasında itişme yaşandığı ve görevli öğretmen tarafından tarafların derhal ayrıldığı tespit edilmiştir.",
    ],
    statements: [
      "Taraflar ayrı ayrı dinlenmiş, yaşanan durum hakkında kendi ifadeleri alınmıştır.",
      "Olayı gören sınıf arkadaşlarının açıklamaları not edilmiştir.",
    ],
    actions: [
      "Öğrenciler rehberlik servisine yönlendirilmiş ve okul idaresine bilgi verilmiştir.",
      "Öğrenci velilerine telefonla bilgi verilmiş, sakinleşmeleri sağlandıktan sonra derslerine devam etmeleri sağlanmıştır.",
    ],
  },
  ders: {
    detail0: ["Türkçe dersi", "sınıf rehberlik dersi", "seçmeli ders"],
    detail1: ["ders", "etkinlik", "değerlendirme çalışması"],
    facts: [
      "Öğrencinin yapılan uyarılara rağmen konuşmayı sürdürerek dersin işlenişini olumsuz etkilediği tespit edilmiştir.",
      "Öğrencinin ders materyallerini yanında bulundurmadığı ve etkinliğe katılmayı reddettiği görülmüştür.",
    ],
    statements: [
      "Öğrenciye davranışının sınıf arkadaşlarının öğrenme hakkını etkilediği hatırlatılmıştır.",
    ],
    actions: [
      "Durum sınıf rehber öğretmenine ve okul idaresine bildirilmiştir.",
      "Veli ile iletişime geçilmesi planlanmıştır.",
    ],
  },
  cihaz: {
    detail0: ["cep telefonu", "akıllı saat", "tablet / taşınabilir oyun cihazı"],
    detail1: ["sınıf", "koridor", "sınav salonu"],
    facts: [
      "Öğrencinin ders sırasında izin almaksızın cihazı kullandığı tespit edilmiştir.",
      "Öğrencinin cihazı kapalı tutma kuralına uymadığı ve uyarıya rağmen kullanmaya devam ettiği görülmüştür.",
    ],
    statements: [
      "Öğrenciye okul içi cihaz kullanım kuralları tekrar hatırlatılmıştır.",
    ],
    actions: [
      "Cihaz tutanak karşılığında veliye teslim edilmek üzere okul idaresine teslim edilmiştir.",
    ],
  },
  ayrilma: {
    detail0: ["ders giriş yoklamasında", "teneffüs sonrası", "öğleden sonraki ilk derste"],
    detail1: ["yoklama defteri", "nöbetçi öğrenci bildirimi", "kamera ve kapı kontrolü"],
    facts: [
      "Öğrencinin okul idaresi ve öğretmen bilgisinden habersiz olarak okuldan ayrıldığı tespit edilmiştir.",
      "Öğrencinin ilk derslerde mevcut olduğu hâlde sonraki derse katılmadığı belirlenmiştir.",
    ],
    actions: [
      "Veli telefonla aranarak durum derhal bildirilmiş ve okul idaresine tutanakla bilgi verilmiştir.",
    ],
  },
  "esya-zarar": {
    detail0: ["sınıf sırası", "sınıf kapı kolu", "pencere camı", "pano / tahta", "akıllı tahta"],
    detail1: ["demirbaş numarası okul kayıtlarındadır", "demirbaş numarası ayrıca kontrol edilecektir"],
    facts: [
      "Yapılan kontrolde ilgili okul eşyasının kırık / hasarlı olduğu tespit edilmiştir.",
      "Öğrencinin dikkatsiz davranışı sonucu ilgili eşyada hasar oluştuğu gözlemlenmiştir.",
    ],
    actions: [
      "Durum fotoğraflanarak okul idaresine bildirilmiş, güvenlik açısından gerekli önlem alınmıştır.",
    ],
  },
  kopya: {
    detail0: ["yazılı sınav sırasında", "ortak sınav sırasında", "dinleme sınavı sırasında"],
    detail1: ["sınav kâğıdı ve ek not kâğıdı", "cevap kâğıdı ve kullanılan materyal"],
    facts: [
      "Öğrencinin sınav kurallarına aykırı olarak kopya çekmeye teşebbüs ettiği tespit edilmiştir.",
      "Öğrencinin yanında sınavla ilgili izinsiz not bulundurduğu görülmüştür.",
    ],
    statements: [
      "Öğrencinin açıklaması sınav sonrasında ayrı olarak alınmıştır.",
    ],
    actions: [
      "İlgili evraklar toplanarak okul idaresine ve zümre başkanlığına teslim edilmiştir.",
    ],
  },
  "sinava-girmeme": {
    detail0: ["1. dönem 1. yazılı", "1. dönem 2. yazılı", "2. dönem 1. yazılı", "2. dönem 2. yazılı", "dinleme sınavı"],
    detail1: ["sınav yoklama listesi", "sınıf yoklama defteri"],
    facts: [
      "Öğrencinin duyurulan tarih ve saatte sınava katılmadığı tespit edilmiştir.",
    ],
    actions: [
      "Durum kayıt altına alınmış olup geçerli mazeret belgesi sunulması hâlinde telafi sınavı planlanacaktır.",
    ],
  },
  "sinav-teslim": {
    detail0: ["1. dönem 1. yazılı", "1. dönem 2. yazılı", "2. dönem 1. yazılı", "2. dönem 2. yazılı"],
    detail1: ["öğrenci sınav kâğıtları ve cevap anahtarı", "puan çizelgesi ve analiz dosyası"],
    detail2: ["ders öğretmeni ve müdür yardımcısı"],
    facts: [
      "Belirtilen sınava ait evrakların eksiksiz ve sayılarak teslim edilip teslim alındığı tespit edilmiştir.",
    ],
  },
  "veli-gelmeme": {
    detail0: ["veli görüşmesi", "bireysel değerlendirme görüşmesi", "rehberlik yönlendirme görüşmesi"],
    detail1: ["yazılı davet mektubu", "telefon araması", "SMS / mesaj bildirimi"],
    facts: [
      "Önceden bildirilen tarih ve saatte öğrenci velisinin görüşmeye katılım sağlamadığı tespit edilmiştir.",
    ],
    actions: [
      "Yeni bir görüşme tarihi belirlenerek veliye tekrar ulaşılması planlanmıştır.",
    ],
  },
  ulasamama: {
    detail0: ["bugün", "son iki iş günü", "belirtilen tarihler"],
    detail1: ["telefon araması", "kısa mesaj (SMS)", "e-Okul iletişim bilgileri"],
    facts: [
      "Kayıtlı iletişim numaralarından veliye ulaşmak için farklı saatlerde arama yapılmış ancak yanıt alınamamıştır.",
    ],
    actions: [
      "Durum kayıt altına alınarak okul idaresi bilgilendirilmiştir.",
    ],
  },
  bildirim: {
    detail0: ["sınav tarihi / sonucu", "devamsızlık durumu", "rehberlik görüşme daveti", "davranış bildirimi"],
    detail1: ["telefon araması", "yazılı tebligat", "öğrenci aracılığıyla zarf teslimi"],
    facts: [
      "İlgili bildirimin veliye iletilmesi amacıyla gerekli girişim yapılmış ancak teslim / dönüş teyidi alınamamıştır.",
    ],
  },
  teslim: {
    detail0: ["ders kitabı / okuma kitabı", "tablet / teknik cihaz", "öğrenciye ait cep telefonu", "evrak / belge zarfı"],
    detail1: ["okul idaresi", "ders öğretmeni"],
    detail2: ["öğrenci velisi", "ilgili personel"],
    facts: [
      "İlgili malzeme eksiksiz ve çalışır / sağlam durumda kontrol edilerek teslim edilmiştir.",
    ],
  },
  kayip: {
    detail0: ["siyah renkli çanta / kalemlik", "spor / okul kıyafeti", "anahtarlık / cüzdan", "gözlük / kişisel eşya"],
    detail1: ["sınıf içi / koridor / bahçe"],
    facts: [
      "Belirtilen eşya bulunarak kayıt altına alınmış ve sahibine teslim edilmek üzere okul idaresine bırakılmıştır.",
    ],
  },
  ariza: {
    detail0: ["akıllı tahta", "elektrik prizi / aydınlatma", "sınıf kapısı / pencere", "ısıtma / petek"],
    detail1: ["güvenlik ve ders işlenişi"],
    facts: [
      "İlgili donanımda arıza olduğu tespit edilmiş, öğrencilerin güvenliği için geçici uyarı yapılmıştır.",
    ],
    actions: [
      "Arızanın giderilmesi için okul idaresine ve teknik birime bilgi verilmiştir.",
    ],
  },
  serbest: {
    detail0: ["tespit edilen durum"],
    facts: [
      "Aşağıda açıklanan durum yerinde incelenerek kayıt altına alınmıştır.",
    ],
  },
};

export const activityReasonOptions: ReadyReasonMap = {
  kutlama: {
    place: ["Okul bahçesi", "Okul konferans salonu", "Okul çok amaçlı salonu", "Sınıf içi"],
    purpose: [
      "Belirli gün ve haftanın anlam ve önemini öğrencilere kavratmak, millî ve kültürel değerleri pekiştirmek.",
      "Öğrencilerin tarihî ve toplumsal farkındalığını artırmak, birlik ve beraberlik duygusunu güçlendirmek.",
      "Öğrencilerin sunum, hitabet ve şiir okuma becerilerini desteklemek.",
    ],
    materials: [
      "Türk bayrağı, ses sistemi, mikrofon, kürsü, pano görselleri ve program akış kâğıtları.",
      "Projeksiyon cihazı, sunum bilgisayarı, şiir metinleri ve öğrenci yaka kartları.",
    ],
    evaluation: [
      "Program planlanan saatte başlamış, görevli öğrenciler sorumluluklarını başarıyla yerine getirmiş ve öğrencilerin ilgisi yüksek olmuştur.",
      "Tören / anma programı amacına uygun biçimde tamamlanmış; bir sonraki etkinlikte ses düzeni ve prova süresinin artırılması planlanmıştır.",
    ],
  },
  pano: {
    purpose: [
      "Belirli gün ve haftaya ilişkin öğrencilerin bilgi düzeyini artırmak ve görsel farkındalık oluşturmak.",
      "Okul koridorunu haftanın temasına uygun bilgilendirici kartlar, sloganlar ve öğrenci çalışmalarıyla zenginleştirmek.",
    ],
    activity: [
      "Öğrencilerin konuyla ilgili kısa mesaj, slogan veya resim hazırlayarak pano köşesine eklemesi.",
      "Haftanın anlamına uygun atasözü, özdeyiş veya kısa şiir yazma etkinliği yapılması.",
    ],
    sources: [
      "MEB Belirli Gün ve Haftalar Çizelgesi, TDK sözlüğü ve okul kütüphanesi kaynakları.",
      "Resmî kamu kurumlarının eğitim ve bilgilendirme yayınları.",
    ],
  },
  gezi: {
    destination: [
      "İlçe Halk Kütüphanesi ve Kültür Merkezi",
      "İl / İlçe Arkeoloji ve Etnografya Müzesi",
      "Bilim ve Deney Merkezi",
      "Kitap Fuarı / Sanat Galerisi",
      "Doğa Parkı ve Çevre Gözlem Alanı",
    ],
    purpose: [
      "Öğrencilerin ders kazanımlarını yerinde gözlemleyerek pekiştirmelerini ve kültürel farkındalık kazanmalarını sağlamak.",
      "Okuma kültürünü desteklemek, öğrencilerin araştırma ve gözlem becerilerini geliştirmek.",
      "Sınıf içi birlik ve sorumluluk bilincini artırmak.",
    ],
    transport: [
      "Okul idaresi tarafından onaylanan servis / otobüs aracı; görevli sınıf ve branş öğretmenleri eşliğinde.",
      "Yürüyüş mesafesinde öğretmen gözetiminde toplu hareket edilecektir.",
    ],
    safety: [
      "Öğrencilerden imzalı veli izin belgeleri alınmış, acil durum iletişim listesi ve ilk yardım çantası görevli öğretmende bulundurulacaktır.",
      "Gidiş ve dönüşte yoklama alınacak, öğrenciler gruplar hâlinde öğretmen gözetiminde hareket edecektir.",
    ],
    cost: [
      "Gezi ücretsizdir; herhangi bir katılım ücreti talep edilmemektedir.",
      "Ulaşım ve giriş giderleri okul / veli iş birliği kapsamında gönüllülük esasıyla karşılanacaktır.",
    ],
    approval: [
      "İl / İlçe Millî Eğitim Müdürlüğü ve okul müdürlüğü onayı ile yürütülecektir.",
    ],
  },
  kulup: {
    purpose: [
      "Öğrencilerin sosyal, kültürel ve iletişim becerilerini geliştirmek; sorumluluk ve iş birliği alışkanlığı kazandırmak.",
      "Okul içi etkinlik ve belirli gün/hafta çalışmalarında aktif rol almalarını sağlamak.",
    ],
    roles: [
      "Kulüp Başkanı, Başkan Yardımcısı, Yazman ve sınıf temsilcileri öğrenciler arasından seçimle belirlenmiştir.",
    ],
    rules: [
      "Üyeler toplantılara zamanında katılır, görev dağılımına uyar ve ekip çalışması ilkelerini gözetir.",
    ],
    decisions: [
      "Yıllık çalışma takvimi onaylanmış, görev paylaşımı yapılmış ve ilk ay etkinliği planlanmıştır.",
    ],
    resources: [
      "Okul kütüphanesi, kırtasiye malzemeleri, pano alanı ve akıllı tahta olanaklarından yararlanılacaktır.",
    ],
    result: [
      "Planlanan etkinlikler zamanında tamamlanmış, öğrencilerin katılımı ve ürün kalitesi olumlu değerlendirilmiştir.",
    ],
  },
  "sosyal-etkinlik": {
    activity: [
      "Okul ve Çevre Temizliği / Sıfır Atık Farkındalık Etkinliği",
      "Kitap Toplama ve Kardeş Okul Paylaşım Kampanyası",
      "Yaşlılar / Sevgi Evleri Ziyaret ve Kart Hazırlama Etkinliği",
      "Türkçe Okuma ve Anlatma Şenliği",
    ],
    purpose: [
      "Öğrencilerde empati, yardımlaşma, çevre bilinci ve toplumsal sorumluluk değerlerini güçlendirmek.",
      "Maarif Modeli kapsamında sosyal-duygusal öğrenme becerilerini desteklemek.",
    ],
    partners: [
      "Okul idaresi, rehberlik servisi, okul aile birliği ve ilgili kamu kurumları.",
    ],
    resources: [
      "Veli izin belgeleri, afiş/pano materyalleri ve gönüllü öğrenci çalışmaları.",
    ],
    result: [
      "Etkinlik planlandığı şekilde tamamlanmış, öğrencilerin aktif katılımıyla hedeflenen farkındalık sağlanmıştır.",
    ],
  },
  "maarif-aylik": {
    methods: [
      "Temalar metin inceleme, soru-cevap, grup çalışması, drama ve uygulama temelli etkinliklerle işlenmiştir.",
      "Öğrencilerin aktif katılımını esas alan dinleme, okuma, konuşma ve yazma atölyeleri yürütülmüştür.",
    ],
    assessment: [
      "Süreç odaklı gözlem formları, kontrol listeleri, performans görevleri ve kısa yazılı etkinlikler kullanılmıştır.",
      "Akran değerlendirme, öz değerlendirme ve öğretmen geri bildirimi ile öğrenme kanıtları kayıt altına alınmıştır.",
    ],
    support: [
      "Ek desteğe ihtiyaç duyan öğrenciler için kademeli ipuçları, basitleştirilmiş metinler ve birebir rehberlik uygulanmıştır.",
      "Anlamada güçlük çekilen kavramlar görsel şemalar ve örnek metinler üzerinden tekrar edilmiştir.",
    ],
    enrichment: [
      "İleri düzeyde ilerleyen öğrencilere yaratıcı yazma, metin karşılaştırma ve araştırma görevleri verilmiştir.",
      "Kitap önerileri ve sınıf içi sunum etkinlikleri ile üst düzey düşünme becerileri desteklenmiştir.",
    ],
    schoolBased: [
      "Okul kütüphanesi kullanımı, kitap okuma saatleri ve disiplinler arası etkinliklerle planlama desteklenmiştir.",
    ],
    values: [
      "Sorumluluk, saygı, yardımlaşma, dürüstlük ve millî/kültürel duyarlılık değerleri etkinliklerle ilişkilendirilmiştir.",
    ],
    family: [
      "Veli bilgilendirme notları ve zümre öğretmenleri ile düzenli paylaşım yapılmıştır.",
    ],
    challenges: [
      "Bazı öğrencilerin kelime dağarcığı ve okuduğunu yorumlama hızında farklılıklar gözlemlenmiştir.",
      "Zaman yönetimi ve metin uzunluğu bakımından bazı etkinliklerde ek süre ihtiyacı oluşmuştur.",
    ],
    next: [
      "Önümüzdeki ay kelime çalışmaları ve okuduğunu anlama etkinliklerinin çeşitlendirilmesi planlanmaktadır.",
      "Süreç değerlendirme kanıtlarının düzenli takibi ve bireysel destek uygulamalarının sürdürülmesi hedeflenmektedir.",
    ],
  },
  "yil-sonu": {
    outcomes: [
      "Yıllık planda yer alan öğrenme çıktıları büyük ölçüde işlenmiş, destek gerektiren beceriler tekrar çalışmalarıyla pekiştirilmiştir.",
    ],
    methods: [
      "Aktif öğrenme, iş birlikli çalışma, metin temelli uygulamalar ve farklılaştırma etkinlikleri yıl boyunca uygulanmıştır.",
    ],
    assessment: [
      "Yazılı sınavlar, dinleme/konuşma uygulamaları, performans görevleri ve süreç gözlem formlarıyla bütüncül değerlendirme yapılmıştır.",
    ],
    social: [
      "Belirli gün ve haftalar, okul kütüphanesi etkinlikleri, kitap okuma çalışmaları ve sosyal sorumluluk faaliyetleri yürütülmüştür.",
    ],
    challenges: [
      "Öğrenciler arasındaki hazırbulunuşluk farklılıkları ve bazı temalarda ek uygulama süresi ihtiyacı öne çıkmıştır.",
    ],
    suggestions: [
      "Gelecek eğitim öğretim yılında okuma-anlama atölyelerinin dönem başından itibaren düzenli yürütülmesi önerilmektedir.",
      "Zümre içi materyal paylaşımının ve süreç odaklı değerlendirme araçlarının artırılması faydalı olacaktır.",
    ],
  },
  egzersiz: {
    activity: [
      "Okuma, Anlama ve Yaratıcı Yazarlık Ders Dışı Çalışması",
      "Diksiyon, Hitabet ve Şiir Okuma Çalışması",
      "Tiyatro / Drama ve Sahne Sanatları Çalışması",
      "Akıl ve Zekâ Oyunları Çalışması",
    ],
    outcomes: [
      "Öğrencilerin okuduğunu anlama, sözlü/yazılı ifade ve öz güven becerilerini geliştirmek.",
    ],
    place: ["Türkçe sınıfı / Z-Kütüphane", "Okul çok amaçlı salonu", "Sınıf içi"],
    approval: ["Okul müdürlüğü ve İlçe MEM onayı doğrultusunda yürütülmektedir."],
    materials: ["Okuma metinleri, etkinlik kâğıtları, akıllı tahta ve sınıf kütüphanesi kaynakları."],
    assessment: ["Gözlem formu, öğrenci ürünleri ve dönem sonu sergisi / sunumu ile değerlendirilecektir."],
  },
};

export const readySubReasonOptions: Record<string, string[]> = {
  "ailevi sebepler": [
    "Ailevi bir meselem nedeniyle şehir dışına çıkmam gerekiyor.",
    "Ailemle ilgili acil ve bizzat ilgilenmem gereken bir durum oluşmuştur.",
    "Aile içi önemli bir toplantı / organizasyona katılmam gerekiyor.",
    "Aile büyüklerimin bakımıyla ilgilenmem gerekiyor.",
  ],
  "birinci derece yakınımın sağlık problemi": [
    "Birinci derece yakınımın hastane muayenesi ve tetkikleri sırasında yanında bulunmam gerekiyor.",
    "Birinci derece yakınımın tedavi ve kontrol sürecine eşlik etmem gerekiyor.",
    "Birinci derece yakınımın acil sağlık müdahalesi nedeniyle yanında bulunmam gerekiyor.",
  ],
  "resmî bir kurumda tamamlanması gereken zorunlu işlemim": [
    "Noter / tapu işleminin bizzat tamamlanması gerekiyor.",
    "Adliye / resmî kurum çağrısı nedeniyle bizzat hazır bulunmam gerekiyor.",
    "Nüfus müdürlüğü / emniyet biriminde şahsen yapılması gereken işlemim bulunmaktadır.",
    "Banka veya vergi dairesinde şahsi başvurumun tamamlanması gerekiyor.",
  ],
  "ikametgahımla ilgili acil bir durum": [
    "İkametgahımda meydana gelen su / elektrik / doğalgaz arızası nedeniyle evde bulunmam gerekiyor.",
    "Ev taşınma / teslim alma işleminin tamamlanması gerekiyor.",
    "İkametgahımla ilgili acil tamirat ve kontrol süreci nedeniyle izin kullanmam gerekiyor.",
  ],
  "çocuğumun sağlık kontrolü": [
    "Çocuğumun hastane muayenesi ve doktor kontrolüne eşlik etmem gerekiyor.",
    "Çocuğumun diş / göz / uzman hekim randevusuna katılmam gerekiyor.",
    "Çocuğumun ani rahatsızlığı nedeniyle bakım ve takibiyle ilgilenmem gerekiyor.",
  ],
  "lisansüstü derslerime katılmam gerekiyor": [
    "Haftanın ilgili gününde zorunlu yüksek lisans derslerime devam etmem gerekiyor.",
    "Doktora seminer ve tez izleme toplantılarına katılmam gerekiyor.",
    "Üniversite sınav / uygulama oturumlarına bizzat katılmam gerekiyor.",
  ],
  "ulaşım şartları nedeniyle güçlük yaşamaktayım": [
    "Görev yerine geliş-gidişte servis / toplu taşıma saatleri mevcut programımla uyuşmamaktadır.",
    "Şehirler arası ulaşım nedeniyle ilk / son ders saatlerine yetişmekte güçlük yaşamaktayım.",
  ],
  "sağlık raporum bulunmaktadır": [
    "İlgili tarihte geçerli istirahat raporum bulunmaktadır.",
    "Sağlık kurulu raporum doğrultusunda görev yapmam uygun değildir.",
  ],
  "ailevi acil bir durumum vardır": [
    "Birinci derece yakınımın sağlık durumu nedeniyle yanında bulunmam gerekiyor.",
    "Aile içi acil ve ertelenemez bir sorumluluğum bulunmaktadır.",
  ],
  "cep telefonu": [
    "ders sırasında cep telefonu ile mesajlaştığı",
    "ders sırasında cep telefonu ile video/fotoğraf çekmeye çalıştığı",
    "ders sırasında izinsiz oyun oynadığı",
  ],
};

export function getReadySubOptions(selectedValue: string | undefined): string[] {
  if (!selectedValue) return [];
  const key = selectedValue.trim();
  return readySubReasonOptions[key] ?? [];
}

export function getReadyFieldOptions(kind: string, templateId: string | undefined, fieldKey: string): string[] {
  if (kind === "dilekce" && templateId) return petitionReasonOptions[templateId]?.[fieldKey] ?? [];
  if (kind === "tutanak" && templateId) return minuteReasonOptions[templateId]?.[fieldKey] ?? [];
  return activityReasonOptions[kind]?.[fieldKey] ?? [];
}
