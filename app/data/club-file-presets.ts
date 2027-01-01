import { clubThemes, officialClubs, type ClubThemeId, type OfficialClub } from "./social-activities";

export type ClubFilePreset = {
  fields: {
    purpose: string;
    roles: string;
    rules: string;
    decisions: string;
    resources: string;
    result: string;
  };
  rows: string[][];
};

const THEME_OUTCOMES: Record<ClubThemeId, { code: string; value: string; activities: string[] }> = {
  bilim: {
    code: "B.1–B.5",
    value: "Merak, araştırma sorumluluğu, dijital etik ve analitik düşünme",
    activities: [
      "Bilim etiği ve güvenli araştırma tanıtım etkinliği",
      "Problem belirleme ve soru geliştirme atölyesi",
      "Veri toplama, gözlem ve küçük deney çalışması",
      "Dijital okuryazarlık ve güvenli teknoloji farkındalık sunumu",
      "Proje taslağı geliştirme ve akran değerlendirmesi",
      "Okul içi bilim/proje sergisi hazırlığı",
      "Uzman / bilim insanı çevrimiçi veya yüz yüze söyleşisi",
      "Yıl sonu ürün paylaşımı ve değerlendirme panosu",
    ],
  },
  "doga-cevre-toplum": {
    code: "DÇT.1–DÇT.6",
    value: "Merhamet, yardımlaşma, doğaya saygı ve toplumsal sorumluluk",
    activities: [
      "Okul ve çevre ihtiyaç analizi ile farkındalık panosu",
      "Toplumsal sorumluluk ve gönüllülük tanıtım buluşması",
      "Geri dönüşüm, tasarruf veya güvenlik farkındalık kampanyası",
      "Akran dayanışması ve bilgilendirici afiş çalışması",
      "Kurum / aile iş birliğiyle saha veya okul içi uygulama",
      "Belirli gün ve haftalara özel farkındalık etkinliği",
      "Öğrenci ürünlerinin sergilenmesi ve yaygınlaştırma",
      "Yıl sonu etki değerlendirmesi ve teşekkür etkinliği",
    ],
  },
  "kultur-dunyamiz": {
    code: "KD.1–KD.5",
    value: "Vatanseverlik, kültürel miras bilinci, dil duyarlılığı ve düşünme",
    activities: [
      "Kültürel miras ve yerel değerler tanışma oturumu",
      "Türkçenin doğru ve etkili kullanımı / kavram sohbeti",
      "Örnek ve öncü şahsiyetler okuma ve tanıtım etkinliği",
      "Okul içi pano, bülten veya kısa sunum hazırlığı",
      "Yerel tarih / kültür noktası inceleme veya sanal gezi",
      "Münazara, hitabet veya düşünme atölyesi",
      "Kültür şenliği / okuma paylaşımı etkinliği",
      "Yıl sonu kültür dosyası derlemesi ve değerlendirme",
    ],
  },
  sanat: {
    code: "S.1–S.5",
    value: "Estetik duyarlılık, özgün üretim, sabır ve kültürel ifade",
    activities: [
      "Sanat alanı tanıtımı ve öğrencilerin ilgi alanlarının belirlenmesi",
      "Temel teknikler ve malzeme kullanım atölyesi",
      "Tema odaklı özgün öğrenci eseri geliştirme",
      "Kültürel / geleneksel sanat örneklerini inceleme",
      "Okul panosu veya koridor sergisi hazırlığı",
      "Akran geri bildirimi ve eser geliştirme oturumu",
      "Tören ve anma programlarına sanatsal katkı",
      "Yıl sonu sanat sergisi / dinletisi ve değerlendirme",
    ],
  },
  spor: {
    code: "SP.1–SP.5",
    value: "Sağlıklı yaşam, centilmenlik, takım ruhu ve öz disiplin",
    activities: [
      "Sağlıklı yaşam ve düzenli hareket bilgilendirme buluşması",
      "Temel ısınma, güvenlik ve kurallar uygulaması",
      "Okul içi dostluk karşılaşmaları / oyun etkinliği",
      "Takım çalışması ve fair-play değer etkinlikleri",
      "Geleneksel oyun veya doğa yürüyüşü çalışması",
      "Beslenme, uyku ve ekran dengesi farkındalık panosu",
      "Dönem içi mini turnuva / hareket şenliği",
      "Yıl sonu katılım sertifikası ve değerlendirme toplantısı",
    ],
  },
};

const SPECIAL_ACTIVITIES: Record<string, string[]> = {
  "kizilay-kulubu": [
    "Kızılay'ın tarihçesi, ilkeleri ve insani yardım çalışmaları tanıtımı",
    "Kızılay Haftası pano ve sınıf bilgilendirme etkinliği",
    "Temel ilk yardım ve acil durum bilgilendirme söyleşisi",
    "Kan ve kök hücre bağışının önemi üzerine aile bilgilendirme broşürü",
    "Afet sonrası yardımlaşma ve dayanışma atölyesi",
    "Okul içi iyilik ve paylaşma kampanyası",
    "Toplum hizmeti gönüllülük günü uygulaması",
    "Yıl sonu Kızılay faaliyet raporu ve teşekkür belgesi sunumu",
  ],
  "yesilay-kulubu": [
    "Sağlıklı yaşam ve bağımlılıkla mücadele tanışma oturumu",
    "Teknoloji ve ekran dengesi farkındalık atölyesi",
    "Yeşilay Haftası afiş, slogan ve pano yarışması",
    "Tütün, alkol ve zararlı alışkanlıklara karşı sınıf sunumları",
    "Sağlıklı beslenme ve hareketli yaşam günü etkinliği",
    "Ailelere yönelik dijital denge bilgilendirme notu hazırlığı",
    "Spor ve sanat etkinlikleriyle 'Sağlıklı Yaşıyorum' buluşması",
    "Yıl sonu Yeşilay değerlendirme toplantısı ve sergi",
  ],
  "beyazay-kulubu": [
    "Erişilebilirlik, empati ve kapsayıcı dil tanışma çalışması",
    "Engelliler Haftası ve Dünya Engelliler Günü farkındalık panosu",
    "Okul içi fiziksel ve sosyal erişilebilirlik gözlem turu",
    "Empati ve birlikte yaşam temalı drama / kısa film incelemesi",
    "İşaret dili temel kelimeleri tanıtım etkinliği",
    "Kapsayıcı oyun ve spor etkinliği planlaması",
    "Farklılıklara saygı temalı öğrenci ürünleri sergisi",
    "Yıl sonu Beyazay değerlendirme ve kapanış etkinliği",
  ],
  "siberay-kulubu": [
    "Güvenli internet ve güçlü parola oluşturma atölyesi",
    "Siber zorbalıkla mücadele ve dijital empati sunumu",
    "Kişisel verilerin korunması ve gizlilik ayarları kontrol günü",
    "Güvenilir bilgi kaynağı ayırt etme (dezenformasyon) çalışması",
    "Dijital ayak izi farkındalık panosu ve sınıf broşürü",
    "Sağlıklı oyun ve ekran süresi planlama etkinliği",
    "Güvenli İnternet Günü okul içi bilgilendirme kampanyası",
    "Yıl sonu Siberay farkındalık sergisi ve raporlama",
  ],
  "tabiat-ve-yasanabilir-cevre-kulubu": [
    "Doğa bir emanettir: okul çevresi gözlem ve temizlik yürüyüşü",
    "Sıfır atık ve atık ayrıştırma kutularının tanıtımı",
    "Su ve enerji tasarrufu okul içi izleme çalışması",
    "Okul bahçesinde fidan / bitki bakım ve yeşillendirme etkinliği",
    "İklim değişikliği ve biyoçeşitlilik pano sunumu",
    "Atık malzemelerden ileri dönüşüm tasarım atölyesi",
    "Çevre Günü farkındalık etkinliği ve afiş sergisi",
    "Yıl sonu çevre kazanımları değerlendirme raporu",
  ],
  "tarih-ve-kulturel-miras-kulubu": [
    "Yaşadığımız şehirde tarihî ve kültürel miras tanışma sunumu",
    "Millî bayramlar ve önemli tarihî olaylar pano çalışması",
    "Büyüklerimizin sözlü tarih anlatıları ve röportaj çalışması",
    "Müze, kütüphane veya tarihî mekân inceleme gezisi / sanal tur",
    "Geleneksel el sanatları ve yöresel kültür tanıtım günü",
    "Tarihî şahsiyetler ve bilim insanları köşesi hazırlığı",
    "Kültürel miras temalı kısa sunum ve sergi etkinliği",
    "Yıl sonu kültürel miras albümü ve değerlendirme",
  ],
  "saglikli-yasam-ve-fiziksel-aktivite-kulubu": [
    "Günlük hareket ve düzenli uyku alışkanlıkları tanışma oturumu",
    "Okul bahçesinde sabah / teneffüs aktif oyun saatleri",
    "Dengeli beslenme ve sağlıklı beslenme çantası farkındalığı",
    "Doğru duruş, ergonomi ve göz sağlığı bilgilendirmesi",
    "Sınıflar arası dostluk ve centilmenlik spor etkinlikleri",
    "Hijyen ve mevsimsel hastalıklardan korunma panosu",
    "Bahar hareket ve doğa yürüyüşü şenliği",
    "Yıl sonu sağlıklı yaşam günlüğü değerlendirmesi",
  ],
  "yasam-becerileri-kulubu": [
    "Zaman yönetimi, planlı çalışma ve sorumluluk atölyesi",
    "Etkili iletişim, nezaket ve dinleme becerileri uygulaması",
    "Bütçe bilinci ve tasarruf alışkanlığı etkinliği",
    "Problem çözme ve karar verme grup çalışması",
    "Temel düzen, öz bakım ve güvenli yaşam alışkanlıkları",
    "Çatışma çözme ve akran arabuluculuğu canlandırması",
    "Meslekleri tanıma ve kişisel hedef belirleme buluşması",
    "Yıl sonu yaşam becerileri portfolyo paylaşımı",
  ],
  "afet-farkindaligi-kulubu": [
    "Afet öncesi hazırlık ve okul afet planı bilgilendirmesi",
    "Deprem anında Çök–Kapan–Tutun uygulama çalışması",
    "Ev ve okul için örnek afet çantası kontrol listesi hazırlığı",
    "Toplanma alanı ve güvenli tahliye güzergâhı yürüyüşü",
    "Yangın ve sel güvenliği farkındalık panosu",
    "Acil durum numaraları ve aile buluşma planı broşürü",
    "Afet Haftası okul içi bilgilendirme tatbikatı",
    "Yıl sonu afet bilinci değerlendirme raporu",
  ],
  "iyilik-hareketi-kulubu": [
    "Okul içi nezaket ve günlük iyilik hedefleri başlatılması",
    "Kütüphaneye kitap ve eğitim materyali paylaşma çalışması",
    "Huzurevi / komşuluk / yaşlılara vefa farkındalık etkinliği",
    "Geri dönüşümden veya emekten destek kampanyası planlaması",
    "İyilik ağacı / teşekkür notları panosu uygulaması",
    "Engelsiz yaşam ve akran dayanışması ortak etkinliği",
    "Çevre ve sokak hayvanlarına yönelik duyarlılık çalışması",
    "Yıl sonu iyilik günlüğü paylaşımı ve teşekkür töreni",
  ],
  "medeniyet-ve-dusunce-kulubu": [
    "Medeniyet, değer ve erdem kavramları üzerine tanışma sohbeti",
    "Türk-İslam ve dünya düşünce dünyasından öncü isimlerin tanıtımı",
    "Okul içi kavram köşesi ve haftalık düşünce sorusu panosu",
    "Kitap tahlili ve okuma halkası buluşması",
    "Adalet, merhamet ve sorumluluk temalı münazara çalışması",
    "Kültürümüzden deyimler, atasözleri ve hikmetli sözler derlemesi",
    "Kısa deneme / konuşma paylaşım günü",
    "Yıl sonu düşünce bülteni ve değerlendirme toplantısı",
  ],
};

const MONTHS = [
  "Ekim",
  "Kasım",
  "Aralık",
  "Ocak",
  "Şubat",
  "Mart",
  "Nisan",
  "Mayıs",
];

function resolveClub(context: string): OfficialClub | undefined {
  const cleanId = context.replace(/-rapor$/u, "").trim();
  return officialClubs.find((c) => c.id === cleanId);
}

export function isClubReportContext(context: string): boolean {
  return context.endsWith("-rapor");
}

export function getClubFilePreset(context: string, clubTitleFallback?: string): ClubFilePreset | null {
  const club = resolveClub(context);
  if (!club && !clubTitleFallback) return null;
  const themeId: ClubThemeId = club?.theme || "doga-cevre-toplum";
  const theme = clubThemes.find((t) => t.id === themeId)!;
  const themeMeta = THEME_OUTCOMES[themeId];
  const title = club?.title || clubTitleFallback || "Sosyal Kulüp";
  const isReport = isClubReportContext(context);
  const activities = SPECIAL_ACTIVITIES[club?.id || ""] || themeMeta.activities;
  const mandatoryNote = club?.mandatory
    ? "Bu kulüp, MEB Türkiye Yüzyılı Maarif Modeli kapsamında tüm okullarda kurulması zorunlu kulüpler arasındadır."
    : "Bu kulüp, Türkiye Yüzyılı Maarif Modeli 5 tema yapısına uygun olarak öğrencilerin ilgi ve okul imkânları doğrultusunda açılmaktadır.";

  const rows = MONTHS.map((month, idx) => [
    month,
    activities[idx] || `${title} dönem çalışması`,
    "Danışman öğretmen ve kulüp öğrencileri",
    idx % 2 === 0 ? "Pano / afiş / bilgilendirme ürünü" : "Uygulama kaydı ve gözlem notu",
    isReport ? "Planlandığı biçimde yürütüldü; e-Okul'a işlenecek." : "",
  ]);

  return {
    fields: {
      purpose: `${title}, Türkiye Yüzyılı Maarif Modeli Sosyal Etkinlikler Politika Belgesi kapsamında "${theme.title}" (${theme.code}) ana teması ve ${themeMeta.code} alt hedefleri doğrultusunda faaliyet gösterir. ${mandatoryNote} Odak değer ve beceriler: ${themeMeta.value}.`,
      roles:
        "Kulüp Başkanı: Öğrenci temsilcileri arasından seçimle belirlenir.\nBaşkan Yardımcısı: Toplantı ve etkinlik takibinde başkana destek olur.\nYazman: Karar defteri ve toplantı notlarını tutar.\nEtkinlik ve Pano Sorumluları: Aylık çalışmalarda dönüşümlü görev alır.\nDanışman Öğretmen: Rehberlik eder, onay ve e-Okul kayıt süreçlerini yürütür.",
      rules:
        "1. Her öğrenci eğitim öğretim yılı boyunca en az bir sosyal kulüpte aktif görev alır.\n2. Kararlar demokratik katılım, saygı ve iş birliği ilkeleriyle alınır.\n3. Tüm etkinlikler öğrencilerin yaş düzeyine, güvenlik kurallarına ve erdem-değer-eylem yaklaşımına uygun planlanır.\n4. Gerçekleşen çalışmalar ve öğrenci katılımları e-Okul Sosyal Etkinlikler Modülü'ne düzenli işlenir.",
      decisions:
        `1. ${title} yıllık çalışma planının Türkiye Yüzyılı Maarif Modeli "${theme.title}" (${theme.code}) hedefleriyle uyumlu biçimde uygulanmasına karar verildi.\n2. Belirli gün ve haftalar dışında da yıl geneline yayılan özgün etkinliklerin yürütülmesi benimsendi.\n3. Kulüp görev dağılımının öğrenciler arasında dönüşümlü yapılması ve dönemsel değerlendirme toplantılarının düzenlenmesi kararlaştırıldı.`,
      resources:
        "Okul panoları, sınıf içi materyaller, afiş/kâğıt/kırtasiye malzemeleri, e-Okul Sosyal Etkinlikler Modülü, gerektiğinde ilgili kamu kurumları ve veli/okul aile birliği iş birliği.",
      result: isReport
        ? `${title} kapsamında yıl boyunca planlanan çalışmalar "${theme.title}" (${theme.code}) teması doğrultusunda yürütülmüştür. Öğrencilerin aktif katılımı, iş birliği ve sorumluluk bilincinde olumlu gelişim gözlenmiştir. Etkinliklere ait kanıtlar ve öğrenci katılım bilgileri e-Okul Sosyal Etkinlikler Modülü'ne işlenmiş olup bir sonraki eğitim öğretim yılı için öneriler eklenmiştir.`
        : "Dönem ve yıl sonu değerlendirmesinde gerçekleşen etkinlikler, öğrenci katılım oranları, ortaya çıkan ürünler ve iyileştirme önerileri bu bölümde özetlenecektir.",
    },
    rows,
  };
}
