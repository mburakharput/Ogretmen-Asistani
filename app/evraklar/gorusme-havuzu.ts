import { connectSpeeches } from "./konusma-gecisleri";
import { speakerName } from "./konusmaci-adi";
type Template = {
  speeches: string[];
  decision: string;
};

const common: Record<string, Template> = {
  "Açılış ve yoklama": {
    speeches: [
      "toplantının amacını açıklayarak gündem maddelerinin sırasıyla ele alınmasını önerdi.",
      "görüşmelerde ortak uygulamalara ve öğrencilerin ihtiyaçlarına odaklanılmasının önemini belirtti.",
      "katılımcıların önerilerinin gündem kapsamında değerlendirilmesini istedi.",
    ],
    decision:
      "Toplantının belirlenen gündem sırasıyla yürütülmesi ve önerilerin ilgili maddelerde değerlendirilmesi kararlaştırıldı.",
  },

  "Önceki toplantıda alınan kararların değerlendirilmesi": {
    speeches: [
      "önceki kararların uygulama sürecinin ders ve sınıf çalışmalarına yansımalarıyla birlikte ele alınmasını önerdi.",
      "uygulamada karşılaşılan güçlüklerin paylaşılmasının ortak çözümler geliştirmeye katkı sağlayacağını belirtti.",
      "devam ettirilmesi gereken çalışmaların mevcut öğrenci ihtiyaçlarına göre yeniden düzenlenmesini önerdi.",
    ],
    decision:
      "Önceki kararların uygulama durumunun değerlendirilmesi, gerekli çalışmaların sürdürülmesi ve ihtiyaç duyulan düzenlemelerin yapılması kararlaştırıldı.",
  },

  "Dilek, temenniler ve kapanış": {
    speeches: [
      "eğitim çalışmalarının iş birliği içinde yürütülmesine yönelik iyi dileklerini ifade etti.",
      "uygulama sürecinde ortaya çıkan ihtiyaçların öğretmenler arasında paylaşılmasını önerdi.",
      "ortak çalışmaların öğrenci ihtiyaçlarına göre gözden geçirilmesinin yararlı olacağını belirtti.",
    ],
    decision:
      "Görüşülen konulara ilişkin çalışmaların iş birliği içinde yürütülmesi ve uygulama ihtiyaçlarının paylaşılması kararlaştırıldı.",
  },
};

const zumre: Record<string, Template> = {
  "Türkçe dersi öğretim programı ve yıllık planların değerlendirilmesi": {
    speeches: [
      "yıllık planların Türkçe öğretim programındaki öğrenme çıktıları ve tema bütünlüğü dikkate alınarak yürütülmesini önerdi.",
      "planlamada okulun koşulları, ders süreleri ve öğrencilerin öğrenme ihtiyaçlarının birlikte değerlendirilmesi gerektiğini belirtti.",
      "program bileşenlerinin metin işleme süreçlerine ve sınıf içi etkinliklere yansıtılmasını önerdi.",
    ],
    decision:
      "Yıllık planların öğretim programı esas alınarak yürütülmesi ve uygulama düzenlemelerinde öğrenci ihtiyaçları ile okul koşullarının dikkate alınması kararlaştırıldı.",
  },

  "Dinleme, konuşma, okuma ve yazma becerilerine yönelik çalışmalar": {
    speeches: [
      "dört temel dil becerisinin birbirini destekleyen etkinliklerle geliştirilmesini önerdi.",
      "metinlerden hareketle dinleme, sözlü anlatım, okuduğunu anlama ve yazılı anlatım çalışmalarının ilişkilendirilmesi gerektiğini belirtti.",
      "öğrencilere farklı anlatım fırsatları sunulmasının ve çalışmaların anlaşılır geri bildirimlerle desteklenmesinin önemini vurguladı.",
    ],
    decision:
      "Dinleme, konuşma, okuma ve yazma çalışmalarının bütünlük içinde yürütülmesi ve öğrencilere farklı uygulama fırsatları sunulması planlandı.",
  },

  "Ölçme ve değerlendirme uygulamaları": {
    speeches: [
      "değerlendirmede öğrenme çıktılarıyla uyumlu araçların kullanılmasını ve süreç boyunca öğrenme kanıtlarının izlenmesini önerdi.",
      "yazılı çalışmaların yanında dinleme ve konuşma becerilerinin uygun ölçütlerle değerlendirilmesinin önemini belirtti.",
      "değerlendirme ölçütlerinin öğrencilerle paylaşılmasını ve sonuçların sonraki öğretim çalışmalarına yön vermesini önerdi.",
    ],
    decision:
      "Öğrenme çıktılarıyla uyumlu değerlendirme araçlarından yararlanılması, ölçütlerin paylaşılması ve değerlendirme sonuçlarına göre öğretim çalışmalarının düzenlenmesi kararlaştırıldı.",
  },

  "Öğrenci ihtiyaçlarına göre destekleme ve zenginleştirme çalışmaları": {
    speeches: [
      "öğrenme ihtiyaçlarının sınıf içi gözlemler ve öğrenci çalışmaları üzerinden belirlenmesini önerdi.",
      "destekleme çalışmalarında aşamalı yönergeler ve uygun örneklerden yararlanılabileceğini belirtti.",
      "zenginleştirme çalışmalarında araştırma, farklı metinler ve üretime yönelik etkinliklere yer verilmesini önerdi.",
    ],
    decision:
      "Öğrenci ihtiyaçlarına göre destekleme ve zenginleştirme etkinliklerinin düzenlenmesi ve çalışmaların öğrenme sürecine göre gözden geçirilmesi planlandı.",
  },

  "Okuma kültürü ve okul temelli etkinlikler": {
    speeches: [
      "okuma çalışmalarında öğrencilerin yaşına, ilgisine ve dil gelişimine uygun eserlerin seçilmesini önerdi.",
      "kitap tanıtımı, okuma paylaşımı ve kütüphane kullanımını destekleyen etkinliklerin yararlı olacağını belirtti.",
      "okul temelli çalışmaların dersin öğrenme çıktıları ve okulun olanaklarıyla ilişkilendirilmesini önerdi.",
    ],
    decision:
      "Okuma kültürünü destekleyen etkinliklere yer verilmesi ve okul temelli çalışmaların öğrenci ihtiyaçları ile okulun olanaklarına göre planlanması kararlaştırıldı.",
  },

  "Ders araçları, materyaller ve teknoloji kullanımı": {
    speeches: [
      "materyallerin öğrenme amacına, öğrenci düzeyine ve erişilebilirlik ihtiyaçlarına uygun seçilmesini önerdi.",
      "görsel ve işitsel kaynakların metin çalışmalarını desteklemek amacıyla kullanılabileceğini belirtti.",
      "dijital kaynak kullanımında içerik güvenilirliğinin ve kişisel bilgilerin korunmasının dikkate alınmasını önerdi.",
    ],
    decision:
      "Derslerde uygun basılı ve dijital materyallerden yararlanılması, kaynakların güvenilirlik ve erişilebilirlik bakımından değerlendirilmesi kararlaştırıldı.",
  },

  "Diğer zümrelerle iş birliği": {
    speeches: [
      "Türkçe çalışmalarının diğer derslerdeki okuma, anlama ve anlatım etkinlikleriyle ilişkilendirilmesini önerdi.",
      "ortak etkinliklerde derslerin amaçlarıyla uyumlu görevler belirlenmesinin önemini ifade etti.",
      "etkinlik ve materyal örneklerinin zümreler arasında paylaşılmasını önerdi.",
    ],
    decision:
      "Uygun konularda diğer zümrelerle ortak çalışmalar yapılması ve etkinlik ile materyal örneklerinin paylaşılması planlandı.",
  },
};

const sok: Record<string, Template> = {
  "Sınıfın akademik durumunun değerlendirilmesi": {
    speeches: [
      "sınıfın öğrenme ihtiyaçlarının derslere ilişkin gözlemler ve değerlendirme kayıtları birlikte ele alınarak belirlenmesini önerdi.",
      "öğrencilerin çalışma alışkanlıkları ve derse katılım süreçlerinin akademik değerlendirmeye dahil edilmesi gerektiğini belirtti.",
      "dersler arasında ortak destek alanlarının belirlenmesini ve öğrencilere uygulanabilir çalışma önerileri sunulmasını önerdi.",
    ],
    decision:
      "Sınıfın akademik ihtiyaçlarının değerlendirilmesi ve belirlenen ihtiyaçlara yönelik ortak destek çalışmalarının düzenlenmesi kararlaştırıldı.",
  },

  "Öğrencilerin devam ve devamsızlık durumları": {
    speeches: [
      "devam durumlarının okul kayıtları üzerinden takip edilmesini ve ihtiyaç halinde devamsızlık nedenlerinin araştırılmasını önerdi.",
      "devamsızlık nedeniyle öğrenme sürecinden uzaklaşan öğrenciler için uygun destek yollarının değerlendirilmesi gerektiğini belirtti.",
      "veli iletişiminin okul yönetimi ve ilgili öğretmenlerle koordineli yürütülmesini önerdi.",
    ],
    decision:
      "Devam durumlarının izlenmesi, ihtiyaç halinde veli iletişimi kurulması ve öğrenme eksikliklerine yönelik destek çalışmalarının planlanması kararlaştırıldı.",
  },

  "Sınıf içi iletişim ve davranışların değerlendirilmesi": {
    speeches: [
      "sınıf içinde saygılı iletişimi ve ortak kuralları destekleyen uygulamalara yer verilmesini önerdi.",
      "davranışların öğrencileri etiketlemeden, gözlenen durumlar ve ihtiyaçlar üzerinden ele alınmasının önemini belirtti.",
      "olumlu davranışların desteklenmesini ve derslerde tutarlı yaklaşımlar benimsenmesini önerdi.",
    ],
    decision:
      "Sınıf içi iletişimi destekleyen ortak yaklaşımların benimsenmesi ve davranışların öğrenci ihtiyaçları dikkate alınarak değerlendirilmesi kararlaştırıldı.",
  },

  "Öğrencilerin sosyal ve duygusal ihtiyaçları": {
    speeches: [
      "öğrencilerin aidiyet, iletişim ve kendini ifade etme ihtiyaçlarının sınıf gözlemleriyle takip edilmesini önerdi.",
      "grup çalışmalarında kapsayıcı görev dağılımına ve öğrencilerin kendilerini güvende hissetmelerine dikkat edilmesi gerektiğini belirtti.",
      "gerektiğinde okul rehberlik hizmetleriyle iş birliği yapılmasını önerdi.",
    ],
    decision:
      "Sosyal ve duygusal ihtiyaçları destekleyen sınıf etkinliklerine yer verilmesi ve gerektiğinde rehberlik hizmetleriyle iş birliği yapılması planlandı.",
  },

  "Öğrenme ihtiyaçlarına yönelik destek çalışmaları": {
    speeches: [
      "destek çalışmalarının öğrencilerin derslere göre değişebilen öğrenme ihtiyaçlarına dayanması gerektiğini belirtti.",
      "kısa tekrarlar, aşamalı görevler ve uygun geri bildirimlerden yararlanılmasını önerdi.",
      "çalışmaların öğrencilerin iş yükü ve okul olanakları dikkate alınarak koordine edilmesini önerdi.",
    ],
    decision:
      "Öğrenme ihtiyaçlarına uygun destek çalışmalarının düzenlenmesi ve dersler arasında koordinasyon sağlanması kararlaştırıldı.",
  },

  "Rehberlik çalışmaları ve veli iş birliği": {
    speeches: [
      "veli iletişiminde öğrencinin eğitim sürecini destekleyen somut ve anlaşılır bilgiler paylaşılmasını önerdi.",
      "rehberlik çalışmalarının sınıf ihtiyaçlarıyla ilişkilendirilmesinin önemini belirtti.",
      "öğrenciye ait özel bilgilerin gizliliğine dikkat edilerek ilgili birimlerle iş birliği yapılmasını önerdi.",
    ],
    decision:
      "Rehberlik çalışmalarının sınıf ihtiyaçlarına göre yürütülmesi ve veli iş birliğinin gizlilik ilkeleri gözetilerek sürdürülmesi kararlaştırıldı.",
  },

  "Okuma alışkanlığı ve sosyal etkinlikler": {
    speeches: [
      "okuma alışkanlığını destekleyen çalışmaların öğrencilerin ilgi ve yaş düzeylerine uygun düzenlenmesini önerdi.",
      "sosyal etkinliklerde farklı öğrencilere katılım fırsatı sunulmasının önemini belirtti.",
      "etkinliklerin dersler ve okul çalışmaları arasında koordinasyonla planlanmasını önerdi.",
    ],
    decision:
      "Okuma alışkanlığını ve sosyal katılımı destekleyen etkinliklerin öğrenci ihtiyaçları ve okul olanakları dikkate alınarak planlanmasına karar verildi.",
  },
};

Object.assign(zumre, {
  "Türkçe dersi öğretim programı ve yıllık planların değerlendirilmesi": {
    speeches: [
      "tema çalışmalarında metinlerin yıllık plandaki sırayla ele alınmasını, ihtiyaç halinde ek tekrar etkinlikleriyle öğrenme sürecinin desteklenmesini önerdi.",
      "derslerin işlenişinde dinleme, konuşma, okuma ve yazma etkinliklerinin birbirini tamamlamasını; örneğin okunan metin üzerine kısa konuşma ve ardından yazma çalışması yapılmasını önerdi.",
      "tema sonunda öğrenci çalışmalarından örnekler incelenerek sonraki temada desteklenmesi gereken becerilerin belirlenmesini önerdi.",
    ],
    decision:
      "Tema çalışmalarının yıllık plan doğrultusunda yürütülmesi, dil becerilerini ilişkilendiren etkinliklere yer verilmesi ve tema sonlarında öğrenci çalışmalarından yararlanılarak destek ihtiyaçlarının belirlenmesi kararlaştırıldı.",
  },

  "Dinleme, konuşma, okuma ve yazma becerilerine yönelik çalışmalar": {
    speeches: [
      "dinlenen veya okunan bir metnin ana düşüncesinin belirlenmesinden sonra öğrencilerin kısa sözlü özet sunmaları ve kendi cümleleriyle yazılı özet hazırlamaları şeklinde bağlantılı etkinlikler yapılmasını önerdi.",
      "konuşma çalışmalarında kitap tanıtımı, hazırlıklı kısa konuşma ve karşılıklı konuşma etkinliklerine yer verilmesini; dinleyici öğrencilerin de konuya uygun soru hazırlamasını önerdi.",
      "yazma çalışmalarında taslak oluşturma, arkadaş geri bildirimi ve metni yeniden düzenleme aşamalarının kullanılmasını; destek ihtiyacı olan öğrencilere kelime havuzu ve başlangıç cümleleri sunulmasını önerdi.",
    ],
    decision:
      "Metinlerden hareketle sözlü ve yazılı özet çalışmaları yapılması, kısa konuşma etkinliklerine yer verilmesi ve yazma çalışmalarının taslak, geri bildirim ve düzenleme aşamalarıyla yürütülmesi planlandı.",
  },

  "Ölçme ve değerlendirme uygulamaları": {
    speeches: [
      "konuşma çalışmalarında konuya bağlılık, anlaşılır anlatım ve dinleyiciyle iletişim gibi ölçütleri içeren kısa bir değerlendirme formu kullanılmasını önerdi.",
      "yazılı anlatım çalışmalarında içerik, metnin düzeni ve dil kullanımı ölçütlerinin öğrencilerle önceden paylaşılmasını; geri bildirimde geliştirilmesi gereken noktaların örneklerle gösterilmesini önerdi.",
      "tema sonunda kısa okuduğunu anlama ve dinleme etkinlikleriyle öğrenme ihtiyaçlarının belirlenmesini; sonuçların öğrencilere not vermenin yanında sonraki çalışmaları düzenlemek için kullanılmasını önerdi.",
    ],
    decision:
      "Konuşma ve yazma çalışmalarında anlaşılır değerlendirme ölçütleri kullanılması, öğrencilere örneklerle geri bildirim verilmesi ve kısa değerlendirme etkinliklerinin sonuçlarına göre destek çalışmalarının düzenlenmesi kararlaştırıldı.",
  },

  "Öğrenci ihtiyaçlarına göre destekleme ve zenginleştirme çalışmaları": {
    speeches: [
      "okuduğunu anlamada destek ihtiyacı olan öğrenciler için metinlerin kısa bölümlere ayrılmasını, anahtar kelimelerin açıklanmasını ve soruların kolaydan karmaşığa sıralanmasını önerdi.",
      "yazma çalışmalarında ihtiyaç duyan öğrencilere kelime havuzu, paragraf planı ve örnek başlangıç cümleleri sunulmasını; verilen desteğin öğrencinin ihtiyacına göre azaltılmasını önerdi.",
      "zenginleştirme çalışmalarında aynı konudaki iki metnin karşılaştırılması, hikâyeye farklı son yazılması ve kitaplar hakkında gerekçeli değerlendirme metni hazırlanması gibi etkinlikler kullanılmasını önerdi.",
    ],
    decision:
      "Destekleme çalışmalarında bölümlenmiş metinler, aşamalı sorular ve yazma yardımcıları kullanılması; zenginleştirme çalışmalarında karşılaştırmalı okuma ve özgün yazma etkinliklerine yer verilmesi planlandı.",
  },

  "Okuma kültürü ve okul temelli etkinlikler": {
    speeches: [
      "öğrencilerin yaş ve ilgilerine uygun kitaplardan seçim yaparak kısa kitap tanıtımları hazırlamalarını ve tanıtımlarda kitabı önerme gerekçelerini açıklamalarını önerdi.",
      "sınıfta kitap öneri panosu oluşturulmasını; panoda öğrencilerin kısa tanıtım yazılarına yer verilmesini ve okul kütüphanesinden yararlanma olanaklarının değerlendirilmesini önerdi.",
      "okuma çalışmalarının yalnızca okunan kitap sayısıyla sınırlanmamasını; metin hakkında soru üretme, karakterleri karşılaştırma ve okuma deneyimini paylaşma etkinlikleriyle desteklenmesini önerdi.",
    ],
    decision:
      "Kısa kitap tanıtımları yapılması, sınıf kitap öneri panosu oluşturulması ve okuma çalışmalarının soru üretme ile paylaşım etkinlikleriyle desteklenmesi; okulun olanaklarına göre kütüphane kullanımının planlanması kararlaştırıldı.",
  },

  "Ders araçları, materyaller ve teknoloji kullanımı": {
    speeches: [
      "metinlerdeki bilinmeyen kelimeler için sınıf kelime panosu hazırlanmasını; kelimelerin anlamlarıyla birlikte öğrencilerin oluşturduğu örnek cümlelere yer verilmesini önerdi.",
      "uygun dinleme kayıtları ve görsellerden yararlanılmasını; teknolojik araçların kullanılamadığı durumlar için basılı etkinlik veya öğretmen tarafından okunacak metin gibi alternatiflerin hazırlanmasını önerdi.",
      "hazırlanan çalışma kâğıtları ve değerlendirme formlarının zümre içinde paylaşılmasını; materyallerin okunaklılık, öğrenci düzeyi ve kaynak güvenilirliği bakımından gözden geçirilmesini önerdi.",
    ],
    decision:
      "Kelime panosu ve uygun işitsel-görsel materyallerden yararlanılması, dersler için basılı alternatifler hazırlanması ve çalışma materyallerinin zümre içinde paylaşılması kararlaştırıldı.",
  },

  "Diğer zümrelerle iş birliği": {
    speeches: [
      "diğer derslerde kullanılan metinlerden hareketle ana düşünce bulma, yönerge anlama ve kısa özet çıkarma gibi ortak becerilerin desteklenmesini önerdi.",
      "uygun konularda diğer branş öğretmenleriyle birlikte öğrencilerin araştırma sonuçlarını kısa sunum veya bilgilendirici metin olarak paylaşabilecekleri çalışmalar planlanmasını önerdi.",
      "ortak çalışmalarda öğrencilerden aynı konuda tekrarlanan görevler istenmemesi için etkinlik kapsamının ve öğrenci iş yükünün öğretmenler arasında görüşülmesini önerdi.",
    ],
    decision:
      "Diğer zümrelerle okuma, anlama ve anlatım becerilerini destekleyen ortak etkinlikler planlanması ve öğrenci görevlerinin iş yükü dikkate alınarak koordine edilmesi kararlaştırıldı.",
  },
});

Object.assign(sok, {
  "Sınıfın akademik durumunun değerlendirilmesi": {
    speeches: [
      "öğretmenlerin derslerinde karşılaştıkları öğrenme güçlüklerini öğrenci çalışmaları üzerinden paylaşmalarını; özellikle yönerge anlama, düzenli çalışma ve verilen görevleri tamamlama ihtiyaçlarının birlikte ele alınmasını önerdi.",
      "derslerde kısa tekrar etkinlikleri ve anlaşılır görev basamakları kullanılmasını; öğrencilerin eksik çalışmalarını tamamlamalarına yardımcı olacak uygulanabilir öneriler sunulmasını önerdi.",
      "öğrencilerin farklı derslerden gelen görevleri takip edebilmeleri için haftalık çalışma çizelgesi kullanımının teşvik edilmesini ve görevlerin dengeli dağıtılmasının öğretmenler arasında görüşülmesini önerdi.",
    ],
    decision:
      "Ortak öğrenme ihtiyaçlarının öğrenci çalışmaları üzerinden belirlenmesi, kısa tekrar etkinlikleri ve aşamalı görevlerden yararlanılması; öğrencilerin çalışma düzeninin haftalık çizelge gibi araçlarla desteklenmesi kararlaştırıldı.",
  },

  "Öğrencilerin devam ve devamsızlık durumları": {
    speeches: [
      "devamsızlık durumlarının okul kayıtları üzerinden izlenmesini ve ihtiyaç halinde veli görüşmeleriyle devamsızlığın nedenlerinin anlaşılmaya çalışılmasını önerdi.",
      "devamsızlık nedeniyle derslerden uzak kalan öğrenciler için kaçırılan temel çalışmaların belirlenmesini; öğrencinin durumuna uygun kısa tamamlama görevleri hazırlanmasını önerdi.",
      "okula dönüş sürecinde öğrencinin sınıfa katılımını destekleyen bir yaklaşım benimsenmesini ve gerekli durumlarda okul yönetimi ile rehberlik hizmetlerinden destek alınmasını önerdi.",
    ],
    decision:
      "Devamsızlık durumlarının izlenmesi, ihtiyaç halinde veli iletişimi kurulması ve derslerden uzak kalan öğrenciler için uygun tamamlama çalışmalarının planlanması kararlaştırıldı.",
  },

  "Sınıf içi iletişim ve davranışların değerlendirilmesi": {
    speeches: [
      "söz alma, birbirini dinleme, ortak araçları kullanma ve grup çalışmasına katılma kurallarının öğrencilerle birlikte belirlenerek sınıfta görünür bir yerde bulundurulmasını önerdi.",
      "grup etkinliklerinde görevlerin açıkça paylaşılmasını ve farklı öğrencilerin görev almasına fırsat verilmesini; anlaşmazlıklarda öğrencilerin birbirini dinleyerek çözüm üretmelerinin desteklenmesini önerdi.",
      "derslerde olumlu davranışların somut örneklerle fark edilmesini ve öğretmenlerin ortak kurallara ilişkin tutarlı bir yaklaşım benimsemesini önerdi.",
    ],
    decision:
      "Ortak sınıf kurallarının öğrencilerle oluşturulması ve görünür tutulması, grup çalışmalarında görevlerin dengeli dağıtılması ve olumlu iletişimin derslerde tutarlı yaklaşımlarla desteklenmesi kararlaştırıldı.",
  },

  "Öğrencilerin sosyal ve duygusal ihtiyaçları": {
    speeches: [
      "öğrencilerin kendilerini ifade edebilecekleri kısa sınıf paylaşımı etkinliklerine yer verilmesini ve katılımda gönüllülüğün gözetilmesini önerdi.",
      "eşli ve grup çalışmalarında öğrencilerin farklı arkadaşlarıyla çalışma fırsatı bulmalarını; hiçbir öğrencinin dışlanmamasına dikkat edilmesini önerdi.",
      "süreklilik gösteren uyum veya iletişim güçlüklerinin öğrencileri etiketlemeden ele alınmasını ve gerekli durumlarda rehberlik hizmetleriyle görüşülmesini önerdi.",
    ],
    decision:
      "Gönüllü sınıf paylaşımı etkinliklerine yer verilmesi, kapsayıcı eşli ve grup çalışmalarının düzenlenmesi ve ihtiyaç halinde rehberlik hizmetleriyle iş birliği yapılması planlandı.",
  },

  "Öğrenme ihtiyaçlarına yönelik destek çalışmaları": {
    speeches: [
      "zorlanılan konular için ders içinde kısa tekrarlar yapılmasını ve görevlerin anlaşılır basamaklara ayrılmasını önerdi.",
      "öğrencilere tamamlanan çalışmalar üzerinden kısa ve somut geri bildirim verilmesini; gerektiğinde örnek çözüm veya örnek ürün üzerinden açıklama yapılmasını önerdi.",
      "destek çalışmalarının öğrencinin diğer derslerdeki görevleriyle birlikte değerlendirilmesini ve çok sayıda ek görev yerine ihtiyaca yönelik kısa çalışmalar seçilmesini önerdi.",
    ],
    decision:
      "Destek çalışmalarında kısa tekrarlar, aşamalı görevler ve örneklerden yararlanılması; ek çalışmaların öğrenci ihtiyacı ve toplam iş yükü dikkate alınarak düzenlenmesi kararlaştırıldı.",
  },

  "Rehberlik çalışmaları ve veli iş birliği": {
    speeches: [
      "veli görüşmelerinde öğrencinin çalışma ortamı, görev takibi ve okul yaşamına katılımının ele alınmasını; aileye uygulanabilir kısa öneriler sunulmasını önerdi.",
      "evde okuma zamanı oluşturma, çalışma araçlarını hazırlama ve görevleri bir çizelge üzerinden takip etme gibi önerilerin öğrencinin koşullarına göre paylaşılmasını önerdi.",
      "veli iletişiminde öğrenciye ait özel bilgilerin toplu iletişim gruplarında paylaşılmamasını ve özel durumların bireysel görüşmelerde ele alınmasını önerdi.",
    ],
    decision:
      "Veli görüşmelerinde çalışma düzeni, okuma alışkanlığı ve görev takibine yönelik uygulanabilir öneriler paylaşılması; özel öğrenci bilgilerinin bireysel görüşmelerde gizlilik gözetilerek ele alınması kararlaştırıldı.",
  },

  "Okuma alışkanlığı ve sosyal etkinlikler": {
    speeches: [
      "öğrencilerin seçtikleri kitaplar hakkında kısa tanıtımlar yapmalarını ve sınıf içinde kitap önerilerini paylaşmalarını önerdi.",
      "sosyal etkinliklerde sunum, afiş hazırlama, düzenleme ve grup sözcülüğü gibi farklı görevler sunularak çeşitli öğrencilerin katılımının desteklenmesini önerdi.",
      "etkinliklerin okul olanaklarına göre belirlenmesini ve gerekli araçlara erişimde güçlük yaşayan öğrenciler için sınıf içinde kullanılabilecek alternatifler hazırlanmasını önerdi.",
    ],
    decision:
      "Kitap tanıtımı ve paylaşım çalışmalarına yer verilmesi, sosyal etkinliklerde farklı görevlerle katılım fırsatı sunulması ve etkinliklerin okul olanaklarına göre düzenlenmesi planlandı.",
  },
});
export function createMeetingText(
  type: string,
  agenda: string,
  speakers: { id: string; full_name: string; branch: string; role?: string }[],
  chairId: string
): { discussion: string; decision: string; matched: boolean } {
  const normalized = agenda.trim().toLocaleLowerCase("tr-TR");
  const pool = { ...common, ...(type === "sok" ? sok : zumre) };
  const entry = Object.entries(pool).find(
    ([title]) => title.toLocaleLowerCase("tr-TR") === normalized
  );

  // Özel gündemlere ilgisiz hazır metin bağlama.
  if (!entry) {
    return { discussion: "", decision: "", matched: false };
  }

  const template = entry[1];
  return {
    discussion: connectSpeeches(
  agenda,
  speakers.map(
    (person, index) =>
      `${speakerName(person, type, chairId)}, ${
        template.speeches[index % template.speeches.length]
      }`
  )
).join("\n\n"),
    decision: template.decision,
    matched: true,
  };
}