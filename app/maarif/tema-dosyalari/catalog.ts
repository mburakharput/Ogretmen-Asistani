export type MaarifThemePack = {
  id: string;
  number: number;
  title: string;
  subtitle: string;
  zipHref: string;
  zipName: string;
  sizeLabel: string;
  fileCount: number;
  groups: Array<{
    title: string;
    items: string[];
  }>;
};

const commonStudentItems = [
  "01 — Ön Değerlendirme Uygulaması (Öğrenci).docx",
  "02 — Dinleme / İzleme Uygulaması (Öğrenci).docx",
  "03 — Okuma Uygulaması (Öğrenci).docx",
  "04 — Konuşma Uygulaması (Öğrenci).docx",
  "05 — Yazma Uygulaması (Öğrenci).docx",
  "06 — Konuşma Atölyesi Uygulaması (Öğrenci).docx",
  "07 — Yazma Atölyesi Uygulaması (Öğrenci).docx",
  "08 — Performans Görevi Uygulaması (Öğrenci).docx",
  "09 — Tema Sonu Değerlendirmesi Uygulaması (Öğrenci).docx",
  "11 — Destekleme Uygulaması (Öğrenci).docx",
  "12 — Zenginleştirme Uygulaması (Öğrenci).docx",
];

const commonTeacherItems = [
  "01 — Ön Değerlendirme Uygulaması (Öğretmen).docx",
  "02 — Dinleme / İzleme Uygulaması (Öğretmen).docx",
  "03 — Okuma Uygulaması (Öğretmen).docx",
  "04 — Konuşma Uygulaması (Öğretmen).docx",
  "05 — Yazma Uygulaması (Öğretmen).docx",
  "06 — Konuşma Atölyesi Uygulaması (Öğretmen).docx",
  "07 — Yazma Atölyesi Uygulaması (Öğretmen).docx",
  "08 — Performans Görevi Uygulaması (Öğretmen).docx",
  "09 — Tema Sonu Değerlendirmesi Uygulaması (Öğretmen).docx",
  "10 — Öğretmen Yansıtması Formu (Öğretmen).docx",
  "11 — Destekleme Uygulaması (Öğretmen).docx",
  "12 — Zenginleştirme Uygulaması (Öğretmen).docx",
];

export const maarifThemePacks: MaarifThemePack[] = [
  {
    id: "tema-1",
    number: 1,
    title: "1. Tema: Oyun Dünyası",
    subtitle: "2026–2027 · 5. Sınıf Türkçe Maarif Modeli",
    zipHref: "/maarif-tema/tema-1-oyun-dunyasi.zip",
    zipName: "5-Sinif-Turkce-1-Tema-Oyun-Dunyasi.zip",
    sizeLabel: "4,05 MB",
    fileCount: 29,
    groups: [
      { title: "Öğrenci Çalışma Kâğıtları (11)", items: commonStudentItems },
      { title: "Öğretmen Formları (12)", items: commonTeacherItems },
      {
        title: "Değerlendirme, Takip ve Örnek Evraklar (6)",
        items: [
          "1. Tema Oyun Dünyası — Değerlendirme ve Takip.xlsx",
          "Örnek 1 — Ön Değerlendirme Öğretmen Gözlem Formu (Destek İhtiyacı).docx",
          "Örnek 2 — Ön Değerlendirme Öğretmen Gözlem Formu (G Kodu Örneği).docx",
          "Örnek 3 — Yazma Atölyesi Öğretmen Değerlendirme Formu.docx",
          "Örnek 4 — Öğretmen Yansıtması Formu (Doldurulmuş Tema Sonu Örneği).docx",
          "Örnek Doldurulmuş — 1. Tema Değerlendirme ve Takip.xlsx",
        ],
      },
    ],
  },
  {
    id: "tema-2",
    number: 2,
    title: "2. Tema: Atatürk'ü Tanımak",
    subtitle: "2026–2027 · 5. Sınıf Türkçe Maarif Modeli",
    zipHref: "/maarif-tema/tema-2-ataturku-tanimak.zip",
    zipName: "5-Sinif-Turkce-2-Tema-Ataturku-Tanimak.zip",
    sizeLabel: "3,58 MB",
    fileCount: 29,
    groups: [
      { title: "Öğrenci Çalışma Kâğıtları (11)", items: commonStudentItems },
      { title: "Öğretmen Formları (12)", items: commonTeacherItems },
      {
        title: "Değerlendirme, Takip ve Örnek Evraklar (6)",
        items: [
          "2. Tema Atatürk'ü Tanımak — Değerlendirme ve Takip.xlsx",
          "Örnek 1 — Ön Değerlendirme Öğretmen Gözlem Formu (Destek İhtiyacı).docx",
          "Örnek 2 — Ön Değerlendirme Öğretmen Gözlem Formu (G Kodu Örneği).docx",
          "Örnek 3 — Okuma Uygulaması Öğretmen Değerlendirme Formu.docx",
          "Örnek 4 — Öğretmen Yansıtması Formu (Doldurulmuş Tema Sonu Örneği).docx",
          "Örnek Doldurulmuş — 2. Tema Değerlendirme ve Takip.xlsx",
        ],
      },
    ],
  },
  {
    id: "tema-3",
    number: 3,
    title: "3. Tema: Duygularımı Tanıyorum",
    subtitle: "2026–2027 · 5. Sınıf Türkçe Maarif Modeli",
    zipHref: "/maarif-tema/tema-3-duygularimi-taniyorum.zip",
    zipName: "5-Sinif-Turkce-3-Tema-Duygularimi-Taniyorum.zip",
    sizeLabel: "3,95 MB",
    fileCount: 29,
    groups: [
      { title: "Öğrenci Çalışma Kâğıtları (11)", items: commonStudentItems },
      { title: "Öğretmen Formları (12)", items: commonTeacherItems },
      {
        title: "Değerlendirme, Takip ve Örnek Evraklar (6)",
        items: [
          "3. Tema Duygularımı Tanıyorum — Değerlendirme ve Takip.xlsx",
          "Örnek 1 — Ön Değerlendirme Öğretmen Gözlem Formu (Destek İhtiyacı).docx",
          "Örnek 2 — Ön Değerlendirme Öğretmen Gözlem Formu (G Kodu Örneği).docx",
          "Örnek 3 — Okuma Uygulaması Öğretmen Değerlendirme Formu.docx",
          "Örnek 4 — Öğretmen Yansıtması Formu (Doldurulmuş Tema Sonu Örneği).docx",
          "Örnek Doldurulmuş — 3. Tema Değerlendirme ve Takip.xlsx",
        ],
      },
    ],
  },
];
