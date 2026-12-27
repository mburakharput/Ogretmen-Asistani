export type DossierCategory = "maarif" | "ogretmen" | "rehberlik";

export type DossierStudent = {
  student_no: string;
  first_name: string;
  last_name: string;
};

export type DossierClassSummary = {
  id: string;
  name: string;
  grade: number;
  count: number;
};

export type DossierPlanSummary = {
  title: string;
  year: string;
  grade: number;
  fileName: string;
};

export type DossierContext = {
  schoolName: string;
  schoolEmblem?: string;
  teacherName: string;
  principalName: string;
  branch: string;
  academicYear: string;
  district: string;
  province: string;
  date: string;
  guidanceClassName: string;
  guidanceClassId: string;
  guidanceStudents: DossierStudent[];
  classes: DossierClassSummary[];
  plans: DossierPlanSummary[];
  examCount: number;
  archiveCounts: {
    exam: number;
    plan: number;
    reading: number;
    document: number;
  };
};

export type DossierDocSpec = {
  id: string;
  category: DossierCategory;
  folder: string;
  fileName: string;
  title: string;
  description: string;
  format?: "docx" | "xlsx";
  landscape?: boolean;
  buildHtml?: (ctx: DossierContext) => string;
  buildXlsx?: (ctx: DossierContext) => Uint8Array;
};

import * as XLSX from "xlsx";
import { escHtml as esc, teacherRoleTitle, todayTr } from "../../utils/format";

function docShell(body: string, title: string): string {
  return `<!DOCTYPE html><html lang="tr"><head><meta charset="utf-8"/><title>${esc(title)}</title><style>
    body{font-family:"Times New Roman",serif;font-size:11pt;line-height:1.45;color:#111;margin:0;padding:18mm 16mm;}
    h1{font-size:13pt;line-height:1.25;text-align:center;margin:0 0 18pt;text-transform:uppercase;}
    h2{font-size:12pt;text-align:center;margin:6pt 0 14pt;}
    h3{font-size:11pt;margin:14pt 0 8pt;}
    p{margin:0 0 8pt;text-align:justify;}
    .meta{text-align:center;font-size:10.5pt;margin-bottom:12pt;}
    table{width:100%;border-collapse:collapse;margin:8pt 0 12pt;font-size:10pt;}
    th,td{border:1px solid #666;padding:5pt 6pt;vertical-align:top;text-align:justify;}
    th{background:#f3f3f3;text-align:center;font-weight:bold;}
    .center{text-align:center;}
    .petition-signature{display:flex;justify-content:flex-end;margin-top:26pt;text-align:center;}
    .petition-signature div{width:46%;}
    .petition-signature p{text-align:center;margin:0 0 3pt;}
    .signatures{display:flex;justify-content:space-between;align-items:flex-end;margin-top:26pt;text-align:center;}
    .signatures p{text-align:center;margin:0 0 8pt;line-height:1.25;}
    .signatures p:last-child{margin-bottom:0;}
    .signatures div{width:46%;}
    .pagebreak{page-break-before:always;}
    @media print{body{padding:12mm 12mm;}}
  </style></head><body class="formal-document">${body}</body></html>`;
}

function emblemHtml(ctx: DossierContext, size = 96, showPlaceholder = false): string {
  if (!ctx.schoolEmblem) {
    if (!showPlaceholder) return "";
    return `<div style="width:${size}px;height:${size}px;margin:0 auto 14pt;border:1.5pt dashed #94a3b8;border-radius:10pt;display:flex;align-items:center;justify-content:center;color:#64748b;font-size:9pt;text-align:center;line-height:1.3;">Okul Logosu<br/>(Ayarlar’dan ekle)</div>`;
  }
  return `<p style="text-align:center;margin:0 0 12pt;"><img src="${ctx.schoolEmblem}" alt="Okul logosu" style="width:${size}px;height:${size}px;object-fit:contain;display:inline-block;"/></p>`;
}

function coverHtml(ctx: DossierContext, titleLines: string, roleLine: string): string {
  return `<div style="min-height:220mm;display:flex;flex-direction:column;justify-content:center;align-items:center;text-align:center;gap:28mm;padding:12mm 0;">
    <div style="text-align:center;">
      ${emblemHtml(ctx, 132, true)}
      <h1 style="font-size:21pt;letter-spacing:0.6pt;line-height:1.25;margin:10pt 0 0;text-align:center;">${esc(ctx.schoolName.toLocaleUpperCase("tr-TR"))}</h1>
    </div>
    <p style="text-align:center;font-size:17pt;font-weight:bold;line-height:1.45;margin:0;">${titleLines}</p>
    <div style="text-align:center;">
      <p style="text-align:center;font-size:18pt;font-weight:bold;margin:0 0 8pt;">${esc(ctx.teacherName.toLocaleUpperCase("tr-TR"))}</p>
      <p style="text-align:center;font-size:14.5pt;font-weight:bold;margin:0;">${esc(roleLine)}</p>
    </div>
  </div>`;
}

function headerLine(ctx: DossierContext, subtitle: string, isCover = false): string {
  const place = [ctx.district, ctx.province].filter(Boolean).join(" / ");
  const sub = esc(subtitle).replace(/\n/g, "<br/>");
  return `<p style="text-align:right;margin:0 0 8pt;">${esc(ctx.date || todayTr())}</p>${isCover ? emblemHtml(ctx, 108, true) : ""}<h1>${place ? `${esc(place.toLocaleUpperCase("tr-TR"))}<br/>` : ""}${esc(ctx.schoolName.toLocaleUpperCase("tr-TR"))}<br/>${esc(ctx.academicYear)} EĞİTİM ÖĞRETİM YILI<br/>${sub}</h1>`;
}

function approvalBlock(ctx: DossierContext, includePrincipal = true): string {
  const roleTitle = teacherRoleTitle(ctx.branch);
  const teacherBlock = `<div><p><strong>${esc(ctx.teacherName)}</strong><br/>${esc(roleTitle)}</p></div>`;
  if (!includePrincipal) return `<div class="petition-signature">${teacherBlock}</div>`;
  const principal = ctx.principalName.trim();
  const principalLine = principal
    ? `<p><strong>${esc(principal)}</strong><br/>Okul Müdürü</p>`
    : `<p>&nbsp;</p><p><strong>Okul Müdürü</strong></p>`;
  return `<div class="signatures">${teacherBlock}<div><p>OLUR<br/>${esc(ctx.date || todayTr())}</p>${principalLine}</div></div>`;
}

function statusLabel(ok: boolean, detail: string): string {
  return ok ? `Hazır (${detail})` : `Kontrol / Taslak (${detail})`;
}

export const dossierCategories: Record<DossierCategory, { title: string; folder: string; description: string }> = {
  maarif: {
    title: "Maarif Modeli Müfettiş Denetim Dosyası",
    folder: "01-Maarif-Mufettis-Denetim-Dosyasi",
    description: "Kapak, içindekiler, denetim öz değerlendirme listesi, öğrenme çıktısı izleme, ölçme-değerlendirme ve rapor özetleri.",
  },
  ogretmen: {
    title: "Öğretmen Dosyası",
    folder: "02-Ogretmen-Dosyasi",
    description: "Künye, sınıf mevcutları, yıllık/günlük plan ve zümre-ŞÖK takibi, sınav/proje/katılım ve onay sayfaları.",
  },
  rehberlik: {
    title: "Sınıf Rehberlik Dosyası",
    folder: "03-Rehberlik-Dosyasi",
    description: "Gerçek öğrenci listesi, sınıf sözleşmesi, başkan/görev dağılımı, veli görüşme, devamsızlık/risk, BEP ve yıllık plan.",
  },
};

function studentRowsForSheet(ctx: DossierContext): Array<{ no: string; name: string }> {
  if (ctx.guidanceStudents.length) {
    return ctx.guidanceStudents.map((s) => ({
      no: s.student_no,
      name: `${s.first_name} ${s.last_name}`.trim(),
    }));
  }
  return Array.from({ length: 15 }, (_, i) => ({ no: String(i + 1), name: "" }));
}

function buildMaarifTrackerXlsx(ctx: DossierContext): Uint8Array {
  const wb = XLSX.utils.book_new();
  const students = studentRowsForSheet(ctx);

  // 1. Bilgiler
  const infoRows = [
    [`${ctx.academicYear} EĞİTİM ÖĞRETİM YILI`],
    [`${ctx.guidanceClassName} · TÜRKİYE YÜZYILI MAARİF MODELİ DEĞERLENDİRME VE TAKİP DOSYASI`],
    [],
    ["Ortak Kurum ve Ders Bilgileri", "Değer", "", "Değerlendirme Kodları", "Açıklama"],
    ["Okul Adı", ctx.schoolName, "", "3 (Gelişmiş / Tam)", "Ölçütte beklenen beceriyi bağımsız ve eksiksiz gösterir."],
    ["İlçe / İl", [ctx.district, ctx.province].filter(Boolean).join(" / ") || "—", "", "2 (Gelişmekte / Kısmen)", "Ölçütte kısmi kanıt gösterir; destekle geliştirilebilir."],
    ["Öğretmen Adı Soyadı", ctx.teacherName, "", "1 (Başlangıç / Destek)", "Temel düzeyde destek ve yeniden öğretim gerekir."],
    ["Branş", ctx.branch, "", "G (Gözlemlenemedi)", "Devamsızlık veya yeterli kanıt olmaması durumu."],
    ["Okul Müdürü", ctx.principalName || "—", "", "D (Destekleme)", "Destekleme uygulaması önerilen öğrenci."],
    ["Sınıf / Şube", ctx.guidanceClassName, "", "Z (Zenginleştirme)", "Zenginleştirme etkinliği önerilen öğrenci."],
    ["Düzenleme Tarihi", ctx.date, "", "Kayıtlı Yıllık Plan", String(ctx.plans.length)],
    ["Kayıtlı Öğrenci Sayısı", String(ctx.guidanceStudents.length), "", "Kayıtlı Sınav Sayısı", String(ctx.examCount)],
  ];
  const wsInfo = XLSX.utils.aoa_to_sheet(infoRows);
  wsInfo["!cols"] = [{ wch: 24 }, { wch: 32 }, { wch: 4 }, { wch: 24 }, { wch: 48 }];
  XLSX.utils.book_append_sheet(wb, wsInfo, "Bilgiler");

  // 2. Rubrikler
  const rubricRows = [
    ["MAARİF MODELİ ÖLÇÜTE ÖZEL PUANLAMA RUBRİKLERİ KILAVUZU (3 · 2 · 1)"],
    [],
    ["Beceri / Uygulama", "Ölçüt", "3 · Tam / Bağımsız", "2 · Kısmen / Gelişmekte", "1 · Destek Gerekli"],
    ["Dinleme / İzleme", "Ana fikir ve destekleyici ayrıntılar", "Ana fikri ve ayrıntıları doğru belirler, kanıtla açıklar.", "Ana fikri belirler ancak ayrıntılarda destek gerekir.", "Ana fikri belirlemede yönlendirme gerekir."],
    ["Okuma", "Metin çözümleme ve çıkarım", "Örtük ve açık anlamları ilişkilendirerek çıkarım yapar.", "Açık anlamı bulur; çıkarımlarda kısmen zorlanır.", "Metin içi temel bilgiyi bulmada destek ister."],
    ["Konuşma / Atölye", "Akıcılık, içerik ve sözsüz iletişim", "Konuya uygun, akıcı, beden diliyle uyumlu konuşur.", "Konuyu aktarır; tonlama veya akışta geliştirilebilir.", "Kısa ve eksik ifade kullanır; rehberlik gerekir."],
    ["Yazma / Atölye", "Planlama, tutarlılık ve yazım-noktalama", "Giriş-gelişme-sonuç bütünlüğü ve doğru imla ile yazar.", "Düşüncesini yazar; bağlantı veya imla hataları görülür.", "Cümle kurma ve planlamada birebir destek gerekir."],
    ["Performans Görevi", "Özgünlük, kaynak kullanımı ve sunum", "Görevi eksiksiz, özgün ve kaynaklı olarak tamamlar.", "Temel gereklilikleri karşılar; özgünlük geliştirilebilir.", "Yönerge takibi ve içerik üretiminde destek ister."],
    ["Portfolyo / Ürün Dosyası", "Süreç izleme ve öz yansıtma", "Tüm ürünler eksiksiz, tarihli ve yansıtma notludur.", "Ürünlerin çoğu vardır; yansıtma notu eksiktir.", "Dosya içeriği ve düzeninde takip gerekir."],
  ];
  const wsRubric = XLSX.utils.aoa_to_sheet(rubricRows);
  wsRubric["!cols"] = [{ wch: 22 }, { wch: 28 }, { wch: 36 }, { wch: 36 }, { wch: 34 }];
  XLSX.utils.book_append_sheet(wb, wsRubric, "Rubrikler");

  // 3. Ogrenci-Takip
  const trackHeader = [
    "Sıra",
    "Okul No",
    "Öğrenci Adı Soyadı",
    "Ön Değ.",
    "Dinleme",
    "Okuma",
    "Konuşma",
    "Yazma",
    "Kon. Atölye",
    "Yaz. Atölye",
    "Performans",
    "Tema Sonu",
    "Portfolyo",
    "Farklılaştırma (D/Z)",
    "Öğretmen Gözlem Notu",
  ];
  const trackRows = [
    [`${ctx.guidanceClassName} ŞUBESİ — MAARİF MODELİ SÜREÇ DEĞERLENDİRME VE TAKİP ÇİZELGESİ`],
    [`${ctx.schoolName} · ${ctx.academicYear} · Öğretmen: ${ctx.teacherName} · Kodlar: 3 / 2 / 1 / G`],
    [],
    trackHeader,
    ...students.map((s, i) => [i + 1, s.no, s.name, "", "", "", "", "", "", "", "", "", "", "", ""]),
  ];
  const wsTrack = XLSX.utils.aoa_to_sheet(trackRows);
  wsTrack["!cols"] = [{ wch: 6 }, { wch: 10 }, { wch: 26 }, { wch: 9 }, { wch: 9 }, { wch: 9 }, { wch: 9 }, { wch: 9 }, { wch: 11 }, { wch: 11 }, { wch: 11 }, { wch: 10 }, { wch: 10 }, { wch: 18 }, { wch: 28 }];
  XLSX.utils.book_append_sheet(wb, wsTrack, "Öğrenci Takip");

  // 4. Öz ve Akran Değerlendirme
  const selfPeerRows = [
    [`${ctx.guidanceClassName} — ÖZ DEĞERLENDİRME, AKRAN DEĞERLENDİRME VE KONTROL LİSTESİ`],
    [],
    ["Sıra", "Okul No", "Öğrenci Adı Soyadı", "Öz Değerlendirme (Evet/Kısmen/Hayır)", "Akran Değerlendirme", "Kontrol Listesi", "Geri Bildirim Notu"],
    ...students.map((s, i) => [i + 1, s.no, s.name, "", "", "", ""]),
  ];
  const wsSelf = XLSX.utils.aoa_to_sheet(selfPeerRows);
  wsSelf["!cols"] = [{ wch: 6 }, { wch: 10 }, { wch: 26 }, { wch: 28 }, { wch: 20 }, { wch: 18 }, { wch: 30 }];
  XLSX.utils.book_append_sheet(wb, wsSelf, "Öz-Akran Kontrol");

  // 5. Öğretmen Yansıtması
  const reflectRows = [
    ["ÖĞRETMEN YANSITMASI VE FARKLILAŞTIRMA PLANI"],
    [`Okul: ${ctx.schoolName} · Öğretmen: ${ctx.teacherName} · Sınıf: ${ctx.guidanceClassName} · Tarih: ${ctx.date}`],
    [],
    ["Başlık", "Öğretmen Değerlendirmesi / Kanıt / Alınan Karar"],
    ["1. En güçlü gerçekleşen öğrenme çıktıları", ""],
    ["2. Destek ihtiyacı görülen beceriler ve öğrenciler (D)", ""],
    ["3. Zenginleştirme uygulanan çalışmalar (Z)", ""],
    ["4. EBA / OBA / Karekod etkinliklerinden alınan dönütler", ""],
    ["5. TTKB-İDES / Zümre için öneriler", ""],
    ["6. Sonraki tema için planlanan uyarlamalar", ""],
  ];
  const wsReflect = XLSX.utils.aoa_to_sheet(reflectRows);
  wsReflect["!cols"] = [{ wch: 42 }, { wch: 68 }];
  XLSX.utils.book_append_sheet(wb, wsReflect, "Öğretmen Yansıtması");

  return new Uint8Array(XLSX.write(wb, { type: "array", bookType: "xlsx" }));
}

function buildValuesObservationXlsx(ctx: DossierContext): Uint8Array {
  const wb = XLSX.utils.book_new();
  const students = studentRowsForSheet(ctx);
  const values = [
    "Adalet",
    "Dostluk",
    "Dürüstlük",
    "Öz Denetim",
    "Sabır",
    "Saygı",
    "Sevgi",
    "Sorumluluk",
    "Vatanseverlik",
    "Yardımseverlik",
  ];
  const header = ["Sıra", "Okul No", "Öğrenci Adı Soyadı", ...values, "Sosyal-Duygusal Gözlem Notu"];
  const rows = [
    [`${ctx.guidanceClassName} — ERDEM-DEĞER-EYLEM VE SOSYAL-DUYGUSAL BECERİ GÖZLEM ÖLÇEĞİ`],
    [`${ctx.schoolName} · ${ctx.academicYear} · Öğretmen: ${ctx.teacherName} · Düzeyler: 3 (Sıklıkla) · 2 (Bazen) · 1 (Destek) · G (Gözlemlenemedi)`],
    [],
    header,
    ...students.map((s, i) => [i + 1, s.no, s.name, ...values.map(() => ""), ""]),
  ];
  const ws = XLSX.utils.aoa_to_sheet(rows);
  ws["!cols"] = [{ wch: 6 }, { wch: 10 }, { wch: 26 }, ...values.map(() => ({ wch: 13 })), { wch: 30 }];
  XLSX.utils.book_append_sheet(wb, ws, "Değer Gözlem");
  return new Uint8Array(XLSX.write(wb, { type: "array", bookType: "xlsx" }));
}

function buildParticipationXlsx(ctx: DossierContext): Uint8Array {
  const wb = XLSX.utils.book_new();
  const students = studentRowsForSheet(ctx);
  const rows = [
    [`${ctx.schoolName.toLocaleUpperCase("tr-TR")} — ${ctx.guidanceClassName} DERS ETKİNLİKLERİNE KATILIM ÖLÇEĞİ`],
    [`${ctx.academicYear} Eğitim Öğretim Yılı · Ders: ${ctx.branch.replace(/Öğretmeni/i, "").trim() || "Türkçe"} · Öğretmen: ${ctx.teacherName}`],
    [],
    [
      "Sıra",
      "Okul No",
      "Öğrenci Adı Soyadı",
      "1. Katılım (100)",
      "2. Katılım (100)",
      "3. Katılım (100)",
      "Derse Hazırlık",
      "Katılım & İletişim",
      "Sorumluluk / Ödev",
      "Ortalama",
      "Açıklama / Gözlem",
    ],
    ...students.map((s, i) => [i + 1, s.no, s.name, "", "", "", "", "", "", "", ""]),
  ];
  const ws = XLSX.utils.aoa_to_sheet(rows);
  ws["!cols"] = [{ wch: 6 }, { wch: 10 }, { wch: 26 }, { wch: 14 }, { wch: 14 }, { wch: 14 }, { wch: 13 }, { wch: 15 }, { wch: 15 }, { wch: 11 }, { wch: 26 }];
  XLSX.utils.book_append_sheet(wb, ws, "Ders İçi Katılım");
  return new Uint8Array(XLSX.write(wb, { type: "array", bookType: "xlsx" }));
}

function singleSheetXlsx(sheetName: string, rows: unknown[][], widths: number[]): Uint8Array {
  const wb = XLSX.utils.book_new();
  const ws = XLSX.utils.aoa_to_sheet(rows);
  ws["!cols"] = widths.map((wch) => ({ wch }));
  XLSX.utils.book_append_sheet(wb, ws, sheetName.slice(0, 31));
  return new Uint8Array(XLSX.write(wb, { type: "array", bookType: "xlsx" }));
}

function buildVeliXlsx(ctx: DossierContext): Uint8Array {
  const students = studentRowsForSheet(ctx);
  return singleSheetXlsx(
    "Veli Bilgileri",
    [
      [ctx.schoolName.toLocaleUpperCase("tr-TR")],
      [`${ctx.academicYear} Eğitim Öğretim Yılı ${ctx.guidanceClassName} Sınıfı Öğrenci Veli Bilgileri`],
      [`Sınıf Rehber Öğretmeni: ${ctx.teacherName}`],
      [],
      ["Sıra", "No", "Öğrencinin Adı Soyadı", "Anne Adı", "Baba Adı", "Anne-Baba Durumu", "Anne Mesleği", "Baba Mesleği", "Ailenin Ekonomik Durumu", "Anne Telefon Numarası", "Baba Telefon Numarası"],
      ...students.map((s, i) => [i + 1, s.no, s.name, "", "", "", "", "", "", "", ""]),
    ],
    [6, 9, 24, 16, 16, 16, 15, 15, 16, 17, 17],
  );
}

function buildRiskXlsx(ctx: DossierContext): Uint8Array {
  const students = studentRowsForSheet(ctx);
  const riskCols = [
    "Akademik Başarısızlık",
    "Devamsızlık Riski",
    "Ekonomik Yetersizlik",
    "Parçalanmış Aile / Vefat",
    "Özel Eğitim / BEP",
    "Yabancı Uyruklu",
    "Akran Zorbalığı / Davranış",
    "Sağlık / Süreğen Hastalık",
    "Çalışan / Mevsimlik İşçi",
  ];
  return singleSheetXlsx(
    "Sınıf Risk Haritası",
    [
      [`${ctx.schoolName.toLocaleUpperCase("tr-TR")} — ${ctx.guidanceClassName} SINIF RİSK HARİTASI`],
      [`${ctx.academicYear} Eğitim Öğretim Yılı · Sınıf Rehber Öğretmeni: ${ctx.teacherName}`],
      [],
      ["Sıra", "Okul No", "Öğrenci Adı Soyadı", ...riskCols, "Açıklama / Önlem"],
      ...students.map((s, i) => [i + 1, s.no, s.name, ...riskCols.map(() => ""), ""]),
    ],
    [6, 10, 26, ...riskCols.map(() => 16), 26],
  );
}

function buildAbsentXlsx(ctx: DossierContext): Uint8Array {
  const students = studentRowsForSheet(ctx);
  return singleSheetXlsx(
    "Sürekli Devamsızlar",
    [
      [`${ctx.guidanceClassName} — SÜREKLİ DEVAMSIZ ÖĞRENCİLER ÇİZELGESİ`],
      [`${ctx.schoolName} · ${ctx.academicYear} · Sınıf Rehber Öğretmeni: ${ctx.teacherName}`],
      [],
      ["Sıra", "Okul No", "Öğrenci Adı Soyadı", "Özürlü Gün", "Özürsüz Gün", "Veli Görüşme Tarihi", "Yapılan Çalışma / Tutanak", "Durum"],
      ...students.slice(0, Math.max(10, Math.min(students.length, 40))).map((s, i) => [i + 1, s.no, s.name, "", "", "", "", ""]),
    ],
    [6, 10, 26, 12, 12, 18, 30, 14],
  );
}

function buildClubProjectXlsx(ctx: DossierContext): Uint8Array {
  const students = studentRowsForSheet(ctx);
  return singleSheetXlsx(
    "Kulüp ve Proje",
    [
      [`${ctx.guidanceClassName} — SOSYAL KULÜP VE PROJE DAĞILIM LİSTESİ`],
      [`${ctx.schoolName} · ${ctx.academicYear}`],
      [],
      ["Sıra", "Okul No", "Öğrenci Adı Soyadı", "Sosyal Kulüp", "Proje Dersi", "Proje Konusu", "Teslim Tarihi", "Durum"],
      ...students.map((s, i) => [i + 1, s.no, s.name, "", "", "", "", ""]),
    ],
    [6, 10, 26, 24, 16, 26, 14, 12],
  );
}

function buildForeignXlsx(ctx: DossierContext): Uint8Array {
  return singleSheetXlsx(
    "Yabancı Uyruklu",
    [
      [`${ctx.guidanceClassName} — YABANCI UYRUKLU ÖĞRENCİLERİN TESPİTİ`],
      [`${ctx.schoolName} · ${ctx.academicYear}`],
      [],
      ["Sıra", "Okul No", "Öğrenci Adı Soyadı", "Uyruk", "Türkçe Düzeyi", "Uyum / Destek İhtiyacı", "Açıklama"],
      ...Array.from({ length: 15 }, (_, i) => [i + 1, "", "", "", "", "", ""]),
    ],
    [6, 10, 26, 14, 16, 24, 28],
  );
}

function blankMeetingDoc(ctx: DossierContext, title: string): string {
  return docShell(
    `${headerLine(ctx, title)}
    <table>
      <tr><td style="width:32%"><strong>Toplantı Tarihi</strong></td><td></td></tr>
      <tr><td><strong>Toplantı Yeri</strong></td><td></td></tr>
      <tr><td><strong>Toplantı Başkanı</strong></td><td></td></tr>
      <tr><td><strong>Öğretim Yılı / Dönem</strong></td><td>${esc(ctx.academicYear)}</td></tr>
    </table>
    <h3>GÜNDEM MADDELERİ</h3>
    <p>1. Açılış ve yoklama</p>
    <p>2. Türkiye Yüzyılı Maarif Modeli öğretim programları ve yıllık planların değerlendirilmesi</p>
    <p>3. Ölçme-değerlendirme uygulamaları ve ortak sınavlar</p>
    <p>4. Öğrenci başarı durumu ve destekleme / zenginleştirme çalışmaları</p>
    <p>5. Dilek, temenniler ve kapanış</p>
    <h3>ALINAN KARARLAR</h3>
    <table><tr><th style="width:10%">No</th><th>Karar Metni</th><th style="width:20%">Sorumlu / Tarih</th></tr>${[1, 2, 3, 4, 5].map((n) => `<tr><td class="center">${n}</td><td>&nbsp;</td><td></td></tr>`).join("")}</table>
    ${approvalBlock(ctx)}`,
    title,
  );
}

const TEACHER_DOSSIER_TOC: Array<[number, string, string]> = [
  [1, "Kapak", "Word (.docx)"],
  [2, "Dosya İçindekiler", "Word (.docx)"],
  [3, "Öğretmen Bilgileri", "Word (.docx)"],
  [4, "Türk Bayrağı", "Sabit PDF eki"],
  [5, "İstiklal Marşı", "Sabit PDF eki"],
  [6, "Gençliğe Hitabe", "Sabit PDF eki"],
  [7, "Atatürk Portresi", "Sabit PDF eki"],
  [8, "Atatürk'ün Öğretmenlere Hitabı", "Word (.docx)"],
  [9, "Öğretmen Andı", "Word (.docx)"],
  [10, "Öğretmen Marşı", "Word (.docx)"],
  [11, "Millî Eğitim Temel Kanunu (1739)", "Sabit Mevzuat PDF"],
  [12, "İlköğretim Kurumları Yönetmeliği", "Sabit Mevzuat PDF"],
  [13, "Sosyal Etkinlikler Yönetmeliği", "Sabit Mevzuat PDF"],
  [14, "Türkiye Yüzyılı Maarif Modeli", "Sabit Program PDF"],
  [15, "Çalışma Takvimi", "İl/MEB PDF eki"],
  [16, "Belirli Gün ve Haftalar Çizelgesi", "PDF / Çizelge eki"],
  [17, "Bölgenin Tarihi-Kültürel Özellikleri", "Ek belge"],
  [18, "İl MEM Zümre Öğretmenler Kurulu Tutanağı", "Word (.docx)"],
  [19, "İlçe MEM Zümre Öğretmenler Kurulu Tutanağı", "Word (.docx)"],
  [20, "Okul Zümre Öğretmenler Kurulu Tutanağı", "Word (.docx)"],
  [21, "Şube Öğretmenler Kurulu (ŞÖK) Tutanağı", "Word (.docx)"],
  [22, "Yıllık Planlar", "Word (.docx)"],
  [23, "Okul Giriş - Çıkış Saatleri", "Word (.docx)"],
  [24, "Haftalık Ders Programı", "Word (.docx)"],
  [25, "Dersine Girilen Şubelerin Öğrenci Listeleri", "Sınıf Listesi"],
  [26, "Yazılı Soruları ve Cevap Anahtarları", "Word (.docx)"],
  [27, "Öğrenci Ders İçi Performans Çizelgeleri", "Excel (.xlsx)"],
  [28, "Proje Değerlendirme Formu", "Word (.docx)"],
];

export const DOSSIER_DOCS: DossierDocSpec[] = [
  // ── 01. Maarif Modeli Müfettiş Denetim Dosyası ─────────────────────────
  {
    id: "maarif-kapak",
    category: "maarif",
    folder: dossierCategories.maarif.folder,
    fileName: "01-Kapak.docx",
    title: "1. Kapak (Maarif Denetim)",
    description: "Okul logolu, sade ve resmî Türkiye Yüzyılı Maarif Modeli müfettiş denetim dosyası kapağı.",
    buildHtml: (ctx) =>
      docShell(
        coverHtml(
          ctx,
          `${esc(ctx.academicYear)} EĞİTİM ÖĞRETİM YILI<br/>TÜRKİYE YÜZYILI MAARİF MODELİ<br/>MÜFETTİŞ DENETİM DOSYASI`,
          teacherRoleTitle(ctx.branch).toLocaleUpperCase("tr-TR"),
        ),
        "1. Kapak (Maarif Denetim)",
      ),
  },
  {
    id: "maarif-icindekiler",
    category: "maarif",
    folder: dossierCategories.maarif.folder,
    fileName: "02-Icindekiler.docx",
    title: "2. İçindekiler (Maarif Denetim)",
    description: "Okul/öğretmen künyesi ve Maarif denetim dosyası bölüm listesi.",
    buildHtml: (ctx) =>
      docShell(
        `${headerLine(ctx, "TÜRKİYE YÜZYILI MAARİF MODELİ\nMÜFETTİŞ DENETİM DOSYASI İÇİNDEKİLER")}
        <table>
          <tr><th style="width:35%">Bilgi</th><th>Değer</th></tr>
          <tr><td>Okul Adı</td><td>${esc(ctx.schoolName)}</td></tr>
          <tr><td>İlçe / İl</td><td>${esc([ctx.district, ctx.province].filter(Boolean).join(" / ") || "Belirtilmedi")}</td></tr>
          <tr><td>Öğretmen Adı Soyadı</td><td>${esc(ctx.teacherName)}</td></tr>
          <tr><td>Branş</td><td>${esc(ctx.branch)}</td></tr>
          <tr><td>Okul Müdürü</td><td>${esc(ctx.principalName || "—")}</td></tr>
          <tr><td>Öğretim Yılı</td><td>${esc(ctx.academicYear)}</td></tr>
          <tr><td>Rehberlik Sınıfı</td><td>${esc(ctx.guidanceClassName)} (${ctx.guidanceStudents.length} öğrenci)</td></tr>
          <tr><td>Hazırlama Tarihi</td><td>${esc(ctx.date)}</td></tr>
        </table>
        <h3>İÇİNDEKİLER</h3>
        <table>
          <tr><th style="width:12%">Bölüm</th><th>Belge Adı</th><th style="width:24%">Durum</th></tr>
          <tr><td class="center">1</td><td>Kapak</td><td class="center">Hazır</td></tr>
          <tr><td class="center">2</td><td>İçindekiler</td><td class="center">Hazır</td></tr>
          <tr><td class="center">3</td><td>Müfettiş Denetim Öz Değerlendirme ve Evrak Kontrol Listesi</td><td class="center">Hazır</td></tr>
          <tr><td class="center">4</td><td>Tema ve Öğrenme Çıktıları İzleme Çizelgesi</td><td class="center">${ctx.plans.length ? "Plan kayıtlı" : "Taslak"}</td></tr>
          <tr><td class="center">5</td><td>Süreç Odaklı Ölçme ve Değerlendirme Özeti</td><td class="center">${ctx.examCount ? `${ctx.examCount} sınav` : "Taslak"}</td></tr>
          <tr><td class="center">6</td><td>Maarif Süreç Değerlendirme ve Takip Ölçekleri (Excel)</td><td class="center">Hazır</td></tr>
          <tr><td class="center">7</td><td>Erdem-Değer-Eylem ve Sosyal-Duygusal Gözlem Ölçeği (Excel)</td><td class="center">Hazır</td></tr>
          <tr><td class="center">8</td><td>Öz Değerlendirme, Akran, Grup ve Kontrol Listesi</td><td class="center">Hazır</td></tr>
          <tr><td class="center">9</td><td>Öğretmen Yansıtması ve Farklılaştırma Raporu</td><td class="center">Hazır</td></tr>
          <tr><td class="center">10</td><td>EBA / Karekod, Atölye ve Okul Temelli Planlama Çizelgesi</td><td class="center">Hazır</td></tr>
          <tr><td class="center">11</td><td>Ürün Dosyası (Portfolyo) Takip Çizelgesi</td><td class="center">Hazır</td></tr>
        </table>
        ${approvalBlock(ctx)}`,
        "2. İçindekiler (Maarif Denetim)",
      ),
  },
  {
    id: "maarif-kontrol",
    category: "maarif",
    folder: dossierCategories.maarif.folder,
    fileName: "03-Denetim-Kontrol-Listesi.docx",
    title: "Müfettiş Denetim Öz Değerlendirme Listesi",
    description: "Sistemdeki gerçek arşiv/plan/sınav verilerine göre otomatik doldurulan kontrol çizelgesi.",
    buildHtml: (ctx) =>
      docShell(
        `${headerLine(ctx, "MAARİF MODELİ DENETİM ÖZ DEĞERLENDİRME VE EVRAK KONTROL LİSTESİ")}
        <p style="text-indent:8mm;">Bu çizelge, Türkiye Yüzyılı Maarif Modeli kapsamında yürütülen planlama, uygulama, ölçme-değerlendirme ve belgelendirme süreçlerinin yerel kayıtlar esas alınarak hazırlanmış özet kontrol listesidir.</p>
        <table>
          <tr><th style="width:8%">No</th><th style="width:40%">Denetim Başlığı / Evrak</th><th style="width:22%">Sistem Durumu</th><th>Açıklama / Kanıt</th></tr>
          <tr><td class="center">1</td><td>Yıllık plan (Türkçe)</td><td>${esc(statusLabel(ctx.plans.length > 0, `${ctx.plans.length} plan`))}</td><td>${ctx.plans.map((p) => esc(p.title)).join(", ") || "Planlama modülünden yüklenebilir."}</td></tr>
          <tr><td class="center">2</td><td>Günlük / haftalık ders planı arşivi</td><td>${esc(statusLabel(ctx.archiveCounts.plan > 0, `${ctx.archiveCounts.plan} dosya`))}</td><td>Plan dosyaları arşivi (${ctx.archiveCounts.plan} kayıt)</td></tr>
          <tr><td class="center">3</td><td>Zümre, ŞÖK ve resmî belge arşivi</td><td>${esc(statusLabel(ctx.archiveCounts.document > 0, `${ctx.archiveCounts.document} dosya`))}</td><td>Evrak Merkezi belge arşivi</td></tr>
          <tr><td class="center">4</td><td>Sınav ve ölçme-değerlendirme kayıtları</td><td>${esc(statusLabel(ctx.examCount > 0 || ctx.archiveCounts.exam > 0, `${ctx.examCount} sınav / ${ctx.archiveCounts.exam} dosya`))}</td><td>Sınav Merkezi ve rubrik/cevap anahtarları</td></tr>
          <tr><td class="center">5</td><td>Kitap ve okuma/portfolyo kanıtları</td><td>${esc(statusLabel(ctx.archiveCounts.reading > 0, `${ctx.archiveCounts.reading} dosya`))}</td><td>Okuma dosyaları ve öğrenci portfolyoları</td></tr>
          <tr><td class="center">6</td><td>Tema çalışma paketleri ve farklılaştırma</td><td>Hazır (Taslak Stüdyosu)</td><td>5–8. sınıf uyarlamalı Maarif Tema Dosyaları</td></tr>
          <tr><td class="center">7</td><td>Sınıf listesi ve öğrenci bilgileri</td><td>${esc(statusLabel(ctx.guidanceStudents.length > 0, `${ctx.guidanceStudents.length} öğrenci`))}</td><td>${esc(ctx.guidanceClassName)} rehberlik sınıfı kaydı</td></tr>
          <tr><td class="center">8</td><td>Aylık / yıl sonu Maarif raporları</td><td>Taslak hazır</td><td>Maarif Modeli rapor oluşturucu ile güncellenir</td></tr>
        </table>
        ${approvalBlock(ctx)}`,
        "Denetim Kontrol Listesi",
      ),
  },
  {
    id: "maarif-tema-izleme",
    category: "maarif",
    folder: dossierCategories.maarif.folder,
    fileName: "04-Tema-ve-Cikti-Izleme.docx",
    title: "Tema ve Öğrenme Çıktıları İzleme Özeti",
    description: "Yıllık planlardaki temaların ve süreç bileşenlerinin denetim izleme çizelgesi.",
    landscape: true,
    buildHtml: (ctx) =>
      docShell(
        `${headerLine(ctx, "TEMA VE ÖĞRENME ÇIKTILARI İZLEME ÇİZELGESİ")}
        <p style="text-indent:8mm;">Kayıtlı yıllık plan sayısı: ${ctx.plans.length}. Her tema sonunda süreç bileşenleri, öğrenci kanıtları ve telafi/zenginleştirme çalışmaları öğretmen tarafından işaretlenir.</p>
        <table>
          <tr><th style="width:10%">Tema</th><th style="width:24%">Tema / Plan Başlığı</th><th style="width:18%">Öğrenme Çıktısı / Beceriler</th><th style="width:18%">Ölçme Kanıtı (Gözlem/Ürün)</th><th style="width:15%">Farklılaştırma</th><th style="width:15%">Durum / Tarih</th></tr>
          ${[1, 2, 3, 4, 5, 6, 7, 8]
            .map(
              (n) =>
                `<tr><td class="center">${n}. Tema</td><td>${esc(ctx.plans[0]?.title ? `${n}. Tema (${ctx.plans[0].grade}. Sınıf)` : "")}</td><td>Dinleme, Okuma, Konuşma, Yazma</td><td></td><td>Destekleme / Zenginleştirme</td><td></td></tr>`,
            )
            .join("")}
        </table>
        ${approvalBlock(ctx)}`,
        "Tema ve Öğrenme Çıktıları İzleme",
      ),
  },
  {
    id: "maarif-olcme-ozeti",
    category: "maarif",
    folder: dossierCategories.maarif.folder,
    fileName: "05-Olcme-ve-Degerlendirme-Ozeti.docx",
    title: "Süreç Odaklı Ölçme ve Değerlendirme Özeti",
    description: "Yazılı sınav, dinleme/konuşma, performans ve katılım araçları özeti.",
    buildHtml: (ctx) =>
      docShell(
        `${headerLine(ctx, "SÜREÇ ODAKLI ÖLÇME VE DEĞERLENDİRME ÖZETİ")}
        <p style="text-indent:8mm;">Sınav Merkezi üzerinde ${ctx.examCount} adet kayıtlı sınav ve ${ctx.archiveCounts.exam} adet arşiv sınav dosyası bulunmaktadır. Ölçme uygulamaları sonuç odaklı notun yanı sıra süreç bileşeni gözlem formları, dereceli puanlama anahtarları (rubrik) ve öz/akran değerlendirme araçlarıyla desteklenmiştir.</p>
        <table>
          <tr><th style="width:26%">Ölçme Aracı</th><th style="width:18%">Dönem</th><th style="width:20%">Kullanım Amacı</th><th>Kanıt / Not</th></tr>
          <tr><td>MEB Senaryo Uyumlu Yazılı Sınav</td><td class="center">1. / 2. Dönem</td><td>Çıktı temelli ölçme</td><td>Sınav kâğıdı, cevap anahtarı, analiz</td></tr>
          <tr><td>Dinleme ve Konuşma Değerlendirmesi</td><td class="center">1. / 2. Dönem</td><td>Beceri temelli ölçme</td><td>Dinleme sınavı ve rubrik</td></tr>
          <tr><td>Ders İçi Katılım Ölçeği</td><td class="center">Süreç boyunca</td><td>Süreç izleme</td><td>20 ölçütlü katılım ölçeği</td></tr>
          <tr><td>Tema Sonu Performans / Portfolyo</td><td class="center">Her tema sonu</td><td>Ürün değerlendirme</td><td>Maarif tema çalışma dosyaları</td></tr>
          <tr><td>Kitap Okuma ve Özet Değerlendirme</td><td class="center">Dönemlik</td><td>Okuma kültürü</td><td>Kitap formları ve okuma özeti</td></tr>
        </table>
        ${approvalBlock(ctx)}`,
        "Ölçme ve Değerlendirme Özeti",
      ),
  },
  {
    id: "maarif-excel-takip",
    category: "maarif",
    folder: dossierCategories.maarif.folder,
    fileName: "06-Maarif-Surec-Degerlendirme-ve-Takip.xlsx",
    title: "Değerlendirme ve Takip Ölçekleri (Excel)",
    description: "Bilgiler, 3-2-1 Rubrikler, gerçek öğrenci listeli takip, öz/akran kontrol ve öğretmen yansıtması sekmeleri.",
    format: "xlsx",
    buildXlsx: buildMaarifTrackerXlsx,
  },
  {
    id: "maarif-excel-deger",
    category: "maarif",
    folder: dossierCategories.maarif.folder,
    fileName: "07-Erdem-Deger-Eylem-Gozlem-Olcegi.xlsx",
    title: "Erdem-Değer-Eylem & Sosyal-Duygusal Gözlem (Excel)",
    description: "10 kök değer ve sosyal-duygusal beceriler için öğrenci bazlı gözlem ölçeği.",
    format: "xlsx",
    buildXlsx: buildValuesObservationXlsx,
  },
  {
    id: "maarif-oz-akran-grup",
    category: "maarif",
    folder: dossierCategories.maarif.folder,
    fileName: "08-Oz-Akran-Grup-ve-Kontrol-Listesi.docx",
    title: "Öz Değerlendirme, Akran, Grup & Kontrol Listesi",
    description: "Öğrencilere çoğaltılıp uygulanabilir süreç odaklı değerlendirme formları.",
    buildHtml: (ctx) =>
      docShell(
        `${headerLine(ctx, "ÖZ DEĞERLENDİRME, AKRAN DEĞERLENDİRME VE KONTROL LİSTESİ")}
        <h3>A. Öğrenci Öz Değerlendirme Formu</h3>
        <p>Adı Soyadı: .................................... · Sınıf / No: ${esc(ctx.guidanceClassName)} / ........ · Tarih: ..../..../202..</p>
        <table>
          <tr><th style="width:62%">Ölçüt</th><th>Evet</th><th>Kısmen</th><th>Hayır</th></tr>
          <tr><td>Görevin yönergelerini dikkatle okudum ve uyguladım.</td><td class="center">☐</td><td class="center">☐</td><td class="center">☐</td></tr>
          <tr><td>Çalışmamda planlama yaptım ve zamanı verimli kullandım.</td><td class="center">☐</td><td class="center">☐</td><td class="center">☐</td></tr>
          <tr><td>Düşüncelerimi açık, anlaşılır ve Türkçe kurallarına uygun ifade ettim.</td><td class="center">☐</td><td class="center">☐</td><td class="center">☐</td></tr>
          <tr><td>Kullandığım bilgi ve kaynakları doğruladım.</td><td class="center">☐</td><td class="center">☐</td><td class="center">☐</td></tr>
          <tr><td>Güçlü yönlerimi ve geliştirmem gereken noktaları fark ettim.</td><td class="center">☐</td><td class="center">☐</td><td class="center">☐</td></tr>
        </table>
        <h3>B. Akran / Grup Değerlendirme Formu</h3>
        <table>
          <tr><th style="width:62%">Ölçüt</th><th>Çok İyi (3)</th><th>İyi (2)</th><th>Geliştirilmeli (1)</th></tr>
          <tr><td>Grup arkadaşlarını saygıyla dinledi ve görüşlere değer verdi.</td><td class="center">☐</td><td class="center">☐</td><td class="center">☐</td></tr>
          <tr><td>Üstlendiği görevi zamanında ve özenle yerine getirdi.</td><td class="center">☐</td><td class="center">☐</td><td class="center">☐</td></tr>
          <tr><td>Sunum / ürün kalitesine yapıcı katkı sağladı.</td><td class="center">☐</td><td class="center">☐</td><td class="center">☐</td></tr>
        </table>
        <p><strong>Yapıcı Geri Bildirim Notum:</strong> ................................................................................................</p>
        ${approvalBlock(ctx, false)}`,
        "Öz, Akran ve Kontrol Listesi",
      ),
  },
  {
    id: "maarif-yansitma-farklilastirma",
    category: "maarif",
    folder: dossierCategories.maarif.folder,
    fileName: "09-Ogretmen-Yansitmasi-ve-Farklilastirma.docx",
    title: "Öğretmen Yansıtması ve Farklılaştırma Raporu",
    description: "Destekleme, zenginleştirme etkinlikleri ve TTKB-İDES zümre geri bildirim taslağı.",
    buildHtml: (ctx) =>
      docShell(
        `${headerLine(ctx, "ÖĞRETMEN YANSITMASI, FARKLILAŞTIRMA VE TTKB-İDES ÖZETİ")}
        <table>
          <tr><th style="width:32%">Bölüm</th><th>Değerlendirme / Uygulama / Kanıt</th></tr>
          <tr><td>Tema / Dönem</td><td>${esc(ctx.plans[0]?.title || `${ctx.guidanceClassName} Türkçe`)}</td></tr>
          <tr><td>Öne Çıkan Öğrenme Kanıtları</td><td></td></tr>
          <tr><td>Destekleme Uygulamaları (D)</td><td>İhtiyaç duyan öğrenciler için ek çalışma kâğıtları, küçük grup rehberliği ve kademeli dönüt uygulanmıştır.</td></tr>
          <tr><td>Zenginleştirme Uygulamaları (Z)</td><td>İleri düzey öğrencilere araştırma, yaratıcı yazma ve sunum genişletme görevleri verilmiştir.</td></tr>
          <tr><td>Zümre & TTKB-İDES Geri Bildirimi</td><td>Program uygulamasına ilişkin gözlem ve öneriler zümre tutanaklarında değerlendirilmiştir.</td></tr>
        </table>
        ${approvalBlock(ctx)}`,
        "Öğretmen Yansıtması ve Farklılaştırma",
      ),
  },
  {
    id: "maarif-eba-atolye-otp",
    category: "maarif",
    folder: dossierCategories.maarif.folder,
    fileName: "10-EBA-Atolye-ve-Okul-Temelli-Planlama.docx",
    title: "EBA / Karekod, Atölye ve Okul Temelli Planlama",
    description: "EBA/OBA dijital içerik, dil atölyeleri ve okul temelli planlama kanıt çizelgesi.",
    landscape: true,
    buildHtml: (ctx) =>
      docShell(
        `${headerLine(ctx, "EBA / KAREKOD ETKİNLİKLERİ, ATÖLYELER VE OKUL TEMELLİ PLANLAMA ÇİZELGESİ")}
        <table>
          <tr><th style="width:12%">Tarih / Hafta</th><th style="width:24%">Uygulama Türü</th><th style="width:26%">Konu / Etkinlik / Karekod</th><th style="width:18%">Kullanılan Araç / Ölçek</th><th style="width:20%">Sonuç / Dönüt</th></tr>
          <tr><td></td><td>Dinleme / İzleme Atölyesi</td><td></td><td>Gözlem / Rubrik</td><td></td></tr>
          <tr><td></td><td>Konuşma Atölyesi</td><td></td><td>Konuşma Ölçeği</td><td></td></tr>
          <tr><td></td><td>Okuma Atölyesi</td><td></td><td>Kontrol Listesi</td><td></td></tr>
          <tr><td></td><td>Yazma Atölyesi</td><td></td><td>Analitik Rubrik</td><td></td></tr>
          <tr><td></td><td>EBA / OBA Karekod İçeriği</td><td></td><td>Etkinlik Değerlendirme</td><td></td></tr>
          <tr><td></td><td>Okul Temelli Planlama / Toplum Hizmeti</td><td></td><td>Katılım / Yansıtma</td><td></td></tr>
        </table>
        ${approvalBlock(ctx)}`,
        "EBA, Atölye ve Okul Temelli Planlama",
      ),
  },
  {
    id: "maarif-portfolyo-takip",
    category: "maarif",
    folder: dossierCategories.maarif.folder,
    fileName: "11-Portfolyo-Urun-Dosyasi-Takip.docx",
    title: "Ürün Dosyası (Portfolyo) Takip Çizelgesi",
    description: "Seçili sınıfın gerçek öğrenci listesiyle portfolyo kontrol ve teslim çizelgesi.",
    landscape: true,
    buildHtml: (ctx) =>
      docShell(
        `${headerLine(ctx, `${ctx.guidanceClassName} — ÜRÜN DOSYASI (PORTFOLYO) TAKİP ÇİZELGESİ`)}
        <table>
          <tr><th style="width:8%">Sıra</th><th style="width:10%">Okul No</th><th style="width:24%">Öğrenci Adı Soyadı</th><th>Ön Değ.</th><th>Atölye Ürünleri</th><th>Performans</th><th>Öz / Akran Formu</th><th>Okuma Formları</th><th>Tarih / İmza</th></tr>
          ${studentRowsForSheet(ctx)
            .map(
              (s, i) =>
                `<tr><td class="center">${i + 1}</td><td class="center">${esc(s.no)}</td><td>${esc(s.name)}</td><td class="center">☐</td><td class="center">☐</td><td class="center">☐</td><td class="center">☐</td><td class="center">☐</td><td></td></tr>`,
            )
            .join("")}
        </table>
        ${approvalBlock(ctx)}`,
        "Portfolyo Takip Çizelgesi",
      ),
  },

  // ── 02. Öğretmen Dosyası (28 Bölümlük Resmî Sıra) ──────────────────────
  {
    id: "ogretmen-kapak",
    category: "ogretmen",
    folder: dossierCategories.ogretmen.folder,
    fileName: "01-Kapak.docx",
    title: "1. Kapak",
    description: "Örnek kapak düzenine birebir uygun, sade ve resmî öğretmen dosyası kapağı.",
    buildHtml: (ctx) =>
      docShell(
        coverHtml(
          ctx,
          `${esc(ctx.academicYear)} EĞİTİM ÖĞRETİM YILI<br/>ÖĞRETMEN DOSYASI`,
          teacherRoleTitle(ctx.branch).toLocaleUpperCase("tr-TR"),
        ),
        "1. Kapak",
      ),
  },
  {
    id: "ogretmen-icindekiler",
    category: "ogretmen",
    folder: dossierCategories.ogretmen.folder,
    fileName: "02-Dosya-Icindekiler.docx",
    title: "2. Dosya İçindekiler (1–28)",
    description: "28 bölümlük resmî öğretmen dosyası sırası ve kaynak/durum çizelgesi.",
    buildHtml: (ctx) =>
      docShell(
        `${headerLine(ctx, "ÖĞRETMEN DOSYASI İÇİNDEKİLER")}
        <table>
          <tr><th style="width:10%">Sıra</th><th>Bölüm Adı</th><th style="width:28%">Kaynak / Durum</th></tr>
          ${TEACHER_DOSSIER_TOC.map(
            ([no, name, note]) =>
              `<tr><td class="center">${no}</td><td>${esc(name)}</td><td class="center">${esc(note)}</td></tr>`,
          ).join("")}
        </table>
        ${approvalBlock(ctx)}`,
        "2. Dosya İçindekiler",
      ),
  },
  {
    id: "ogretmen-bilgileri",
    category: "ogretmen",
    folder: dossierCategories.ogretmen.folder,
    fileName: "03-Ogretmen-Bilgileri.docx",
    title: "3. Öğretmen Bilgileri",
    description: "Örnek 2-Öğretmen Bilgileri.docx düzeniyle (kişisel/sicil alanları gizlilik gereği boş bırakılır).",
    buildHtml: (ctx) =>
      docShell(
        `<h1 style="font-size:18pt;margin-bottom:24pt;">ÖĞRETMEN<br/>BİLGİLERİ</h1>
        <h3>ÇALIŞTIĞI OKULUN</h3>
        <table>
          <tr><td style="width:38%"><strong>ADI</strong></td><td>${esc(ctx.schoolName.toLocaleUpperCase("tr-TR"))}</td></tr>
          <tr><td><strong>İLİ</strong></td><td>${esc(ctx.province.toLocaleUpperCase("tr-TR") || "")}</td></tr>
          <tr><td><strong>İLÇESİ</strong></td><td>${esc(ctx.district.toLocaleUpperCase("tr-TR") || "")}</td></tr>
        </table>
        <h3>ÖĞRETMENİN</h3>
        <table>
          <tr><td style="width:38%"><strong>ADI, SOYADI</strong></td><td>${esc(ctx.teacherName.toLocaleUpperCase("tr-TR"))}</td></tr>
          <tr><td><strong>DOĞUM YERİ VE YILI</strong></td><td></td></tr>
          <tr><td><strong>MEZUN OLDUĞU OKUL</strong></td><td></td></tr>
          <tr><td><strong>MEZUN OLDUĞU YIL</strong></td><td></td></tr>
          <tr><td><strong>MESLEĞE BAŞLADIĞI TARİH</strong></td><td></td></tr>
          <tr><td><strong>GÖREVİ</strong></td><td>${esc(teacherRoleTitle(ctx.branch).toLocaleUpperCase("tr-TR"))}</td></tr>
          <tr><td><strong>SİCİL NO</strong></td><td></td></tr>
          <tr><td><strong>EMEKLİ SİCİL NO</strong></td><td></td></tr>
          <tr><td><strong>T.C. KİMLİK NO</strong></td><td></td></tr>
          <tr><td><strong>DERECE VE KADEMESİ</strong></td><td></td></tr>
        </table>
        <p style="font-size:9pt;color:#555;text-align:left;">Not: Sicil No ve T.C. Kimlik No gibi kişisel alanlar güvenlik gereği boş bırakılmıştır; çıktı aldıktan veya Word’de açtıktan sonra doldurabilirsiniz.</p>
        <h3>DERSİNE GİRİLEN ŞUBELER VE MEVCUTLAR</h3>
        <table>
          <tr><th style="width:20%">Sınıf</th><th style="width:18%">Düzey</th><th style="width:22%">Kayıtlı Öğrenci</th><th>Açıklama</th></tr>
          ${ctx.classes
            .map(
              (c) =>
                `<tr><td class="center">${esc(c.name)}</td><td class="center">${c.grade}. Sınıf</td><td class="center">${c.count ? `${c.count} öğrenci` : "—"}</td><td class="center">${c.id === ctx.guidanceClassId ? "Rehberlik sınıfı" : ""}</td></tr>`,
            )
            .join("")}
        </table>`,
        "3. Öğretmen Bilgileri",
      ),
  },
  {
    id: "ogretmen-ataturk-hitap",
    category: "ogretmen",
    folder: dossierCategories.ogretmen.folder,
    fileName: "04-Ataturkun-Ogretmenlere-Hitabi.docx",
    title: "4. Atatürk'ün Öğretmenlere Hitabı",
    description: "Atatürk'ün Kütahya Lisesi tam konuşması (24 Mart 1923).",
    buildHtml: () =>
      docShell(
        `<h1>ATATÜRK'ÜN ÖĞRETMENLERE HİTABI</h1>
        <p style="text-indent:8mm;">“Muallime hanımlar ve muallime efendiler, bu irfan yuvası altında hepinizi bir arada görmekten ve hepinizi selamlamaktan çok memnunum. Memleketimizi, toplumumuzu gerçek hedefe, gerçek mutluluğa ulaştırmak için iki orduya ihtiyaç vardır. Biri vatanın hayatını kurtaran asker ordusu, diğeri memleketin geleceğini yoğuran irfan ordusudur. Bu iki ordunun her ikisi de kıymetlidir, yücedir.</p>
        <p style="text-indent:8mm;">Fakat bu iki ordudan hangisi daha değerlidir, hangisi bir diğerinden üstündür? Şüphesiz böyle bir tercih yapılamaz. Bu iki ordunun ikisi de hayatidir. Yalnız siz irfan ordusu mensupları, sizlere mensup olduğunuz ordunun değer ve yüceliğini anlatmak için şunu söyleyeyim ki sizler ölen ve öldüren birinci orduya, niçin öldüğünü öğreten bir orduya mensupsunuz.</p>
        <p style="text-indent:8mm;">Biz iki ordudan birincisine, vatan çiğnemeye gelen düşman karşısında kan akıtan birinci orduya -bütün dünya bilir, bütün dünya şahit oldu ki- pek mükemmelen sahibiz. Vatanın dört sene önce düştüğü büyük felaketten sonra, yoktan var olan bu ordu, vatanı yok etmeye gelen bu düşmanı kutsal vatan toprağında boğup mahvetti. Yalnız bu orduya sahip olmakla, işimiz bitmiş, gayemiz bu ordunun zaferiyle son bulmuş değildir. Bir millet, irfan ordusuna sahip olmadıkça savaş meydanlarında ne kadar parlak zaferler elde ederse etsin, o zaferin köklü sonuçlar vermesi ancak irfan ordusuyla mümkündür. Bu ikinci ordu olmadan birinci ordunun elde ettiği kazanımlar sönük kalır.</p>
        <p style="text-indent:8mm;">Arkadaşlar, asker ordusu ile irfan ordusu arasındaki birliktelik ve alakayı belirtmek için şunu da ifade edeyim, kıymetli bir eserden ordunun ruhu kumanda heyetidir deniliyor. Hakikaten böyledir. Bir ordunun kıymeti kumanda heyetinin kıymeti ile ölçülür. Siz öğretmenler, sizler de irfan ordusunun kumanda heyetisiniz. Sizin ordunuzun kıymeti de sizlerin kıymetinizle ölçülecektir. İstiklal mücadelesinde üç dört senedir düşmanı topraklarımızda mahvetmek için yaptığımız savaşla ordunun ruhu olan kumanda heyeti değerlerinin yüksekliğini nasıl ispat etmişse, bundan sonra yapacağımız yenilikler milletimize bir karanlık gibi çöken genel cehaleti mağlup etmek savaşında da irfan ordusunun ruhu olan siz öğretmenlerin aynı yeteneği ortaya koyacağınıza eminim.</p>
        <p style="text-indent:8mm;">Bu konuda size güveniyor ve saygı ile selamlıyorum.”</p>
        <p style="text-align:right"><strong>Mustafa Kemal ATATÜRK</strong><br/><em>(Kütahya Lisesi – 24 Mart 1923)</em></p>`,
        "8. Atatürk'ün Öğretmenlere Hitabı",
      ),
  },
  {
    id: "ogretmen-andi",
    category: "ogretmen",
    folder: dossierCategories.ogretmen.folder,
    fileName: "05-Ogretmen-Andi.docx",
    title: "5. Öğretmen Andı",
    description: "Resmî Öğretmen Andı metni.",
    buildHtml: () =>
      docShell(
        `<h1>ÖĞRETMEN ANDI</h1>
        <p style="text-indent:8mm;font-size:12pt;line-height:1.8;">“Türkiye Cumhuriyeti Anayasasına, Atatürk inkılâp ve ilkelerine, anayasada ifadesini bulan Türk milliyetçiliğine sadakatle bağlı kalacağıma; Türkiye Cumhuriyeti kanunlarını tarafsız ve eşitlik ilkelerine bağlı kalarak uygulayacağıma; Türk milletinin millî, ahlâkî, insanî, manevî ve kültürel değerlerini benimseyip, koruyup, bunları geliştirmek için çalışacağıma; insan haklarına ve anayasanın temel ilkelerine dayanan millî, demokratik, lâik bir hukuk devleti olan Türkiye Cumhuriyeti’ne karşı görev ve sorumluluklarımı bilerek, bunları davranış hâlinde göstereceğime namusum ve şerefim üzerine yemin ederim.”</p>`,
        "9. Öğretmen Andı",
      ),
  },
  {
    id: "ogretmen-marsi",
    category: "ogretmen",
    folder: dossierCategories.ogretmen.folder,
    fileName: "06-Ogretmen-Marsi.docx",
    title: "6. Öğretmen Marşı",
    description: "İsmail Hikmet Ertaylan tarafından yazılan Öğretmen Marşı.",
    buildHtml: () =>
      docShell(
        `<h1>ÖĞRETMEN MARŞI</h1>
        <p style="text-align:center;font-size:12pt;line-height:1.8;">Alnımızda bilgilerden bir çelenk,<br/>Nura doğru can atan Türk genciyiz.<br/>Yeryüzünde yoktur, olmaz Türk’e denk;<br/>Korku bilmez soyumuz.</p>
        <p style="text-align:center;font-size:12pt;line-height:1.8;">Şanlı yurdum, her bucağın şanla dolsun;<br/>Yurdum seni yüceltmeye antlar olsun.</p>
        <p style="text-align:center;font-size:12pt;line-height:1.8;">Candan açtık cehle karşı bir savaş,<br/>Ey bu yolda ant içen genç arkadaş!<br/>Öğren, öğret hakkı halka, gürle coş;<br/>Durma durma koş.</p>
        <p style="text-align:center;font-size:12pt;line-height:1.8;">Şanlı yurdum, her bucağın şanla dolsun;<br/>Yurdum seni yüceltmeye antlar olsun.</p>
        <p style="text-align:right"><strong>İsmail Hikmet ERTAYLAN</strong></p>`,
        "10. Öğretmen Marşı",
      ),
  },
  {
    id: "ogretmen-il-zumre",
    category: "ogretmen",
    folder: dossierCategories.ogretmen.folder,
    fileName: "07-Il-MEM-Zumre-Tutanagi.docx",
    title: "7. İl MEM Zümre Toplantı Tutanağı",
    description: "Ayrı İl MEM Zümre tutanağı taslağı (boş, doldurulmaya hazır).",
    buildHtml: (ctx) => blankMeetingDoc(ctx, "İL MEM ZÜMRE ÖĞRETMENLER KURULU TOPLANTI TUTANAĞI"),
  },
  {
    id: "ogretmen-ilce-zumre",
    category: "ogretmen",
    folder: dossierCategories.ogretmen.folder,
    fileName: "08-Ilce-MEM-Zumre-Tutanagi.docx",
    title: "8. İlçe MEM Zümre Toplantı Tutanağı",
    description: "Ayrı İlçe MEM Zümre tutanağı taslağı (boş, doldurulmaya hazır).",
    buildHtml: (ctx) => blankMeetingDoc(ctx, "İLÇE MEM ZÜMRE ÖĞRETMENLER KURULU TOPLANTI TUTANAĞI"),
  },
  {
    id: "ogretmen-okul-zumre",
    category: "ogretmen",
    folder: dossierCategories.ogretmen.folder,
    fileName: "09-Okul-Zumre-Tutanagi.docx",
    title: "9. Okul Zümre Toplantı Tutanağı",
    description: "Ayrı Okul Zümre tutanağı taslağı (boş, doldurulmaya hazır).",
    buildHtml: (ctx) => blankMeetingDoc(ctx, "OKUL ZÜMRE ÖĞRETMENLER KURULU TOPLANTI TUTANAĞI"),
  },
  {
    id: "ogretmen-sok",
    category: "ogretmen",
    folder: dossierCategories.ogretmen.folder,
    fileName: "10-SOK-Toplanti-Tutanagi.docx",
    title: "10. ŞÖK Toplantı Tutanağı",
    description: "Ayrı Şube Öğretmenler Kurulu (ŞÖK) tutanağı taslağı.",
    buildHtml: (ctx) => blankMeetingDoc(ctx, `${ctx.guidanceClassName} ŞUBE ÖĞRETMENLER KURULU (ŞÖK) TUTANAĞI`),
  },
  {
    id: "ogretmen-yillik-planlar",
    category: "ogretmen",
    folder: dossierCategories.ogretmen.folder,
    fileName: "11-Yillik-Planlar.docx",
    title: "11. Yıllık Planlar",
    description: "Kayıtlı yıllık planların ayrı takip ve kapak sayfası.",
    buildHtml: (ctx) =>
      docShell(
        `${headerLine(ctx, "YILLIK PLANLAR")}
        <table>
          <tr><th style="width:10%">No</th><th>Plan Başlığı</th><th style="width:18%">Öğretim Yılı</th><th style="width:14%">Sınıf</th></tr>
          ${
            ctx.plans.length
              ? ctx.plans
                  .map(
                    (p, i) =>
                      `<tr><td class="center">${i + 1}</td><td>${esc(p.title)}</td><td class="center">${esc(p.year)}</td><td class="center">${p.grade}. Sınıf</td></tr>`,
                  )
                  .join("")
              : Array.from({ length: 4 }, (_, i) => `<tr><td class="center">${i + 1}</td><td>&nbsp;</td><td class="center">${esc(ctx.academicYear)}</td><td></td></tr>`).join("")
          }
        </table>
        ${approvalBlock(ctx)}`,
        "22. Yıllık Planlar",
      ),
  },
  {
    id: "ogretmen-giris-cikis",
    category: "ogretmen",
    folder: dossierCategories.ogretmen.folder,
    fileName: "12-Okul-Giris-Cikis-Saatleri.docx",
    title: "12. Okul Giriş–Çıkış Saatleri",
    description: "Örnek 6. Ders giriş - çıkışları.docx düzeninde ayrı dosya.",
    buildHtml: (ctx) =>
      docShell(
        `${headerLine(ctx, "HAFTALIK DERS GİRİŞ VE ÇIKIŞ SAATLERİ")}
        <table>
          <tr><th style="width:28%">DERS / TENEFFÜS</th><th style="width:18%">SÜRE (DK)</th><th style="width:27%">BAŞLANGIÇ SAATİ</th><th style="width:27%">BİTİŞ SAATİ</th></tr>
          ${[1, 2, 3, 4, 5, 6, 7]
            .map((n) =>
              [
                `<tr><td class="center"><strong>${n}. DERS</strong></td><td class="center">40</td><td class="center">....:....</td><td class="center">....:....</td></tr>`,
                n < 7 ? `<tr><td class="center">${n}. TENEFFÜS</td><td class="center">10</td><td class="center">....:....</td><td class="center">....:....</td></tr>` : "",
              ].join(""),
            )
            .join("")}
        </table>
        <div class="petition-signature"><div><p><strong>${esc(ctx.principalName || "Okul Müdürü")}</strong></p><p>Okul Müdürü</p></div></div>`,
        "23. Okul Giriş–Çıkış Saatleri",
      ),
  },
  {
    id: "ogretmen-ders-programi",
    category: "ogretmen",
    folder: dossierCategories.ogretmen.folder,
    fileName: "13-Haftalik-Ders-Programi.docx",
    title: "13. Haftalık Ders Programı",
    description: "Ayrı haftalık ders programı çizelgesi (yatay).",
    landscape: true,
    buildHtml: (ctx) =>
      docShell(
        `${headerLine(ctx, "HAFTALIK DERS PROGRAMI")}
        <table>
          <tr><th style="width:12%">Ders</th><th>Pazartesi</th><th>Salı</th><th>Çarşamba</th><th>Perşembe</th><th>Cuma</th></tr>
          ${[1, 2, 3, 4, 5, 6, 7].map((n) => `<tr><td class="center">${n}. Ders</td><td>&nbsp;</td><td></td><td></td><td></td><td></td></tr>`).join("")}
        </table>
        <p>Öğretmen: <strong>${esc(ctx.teacherName)}</strong> · Branş: ${esc(ctx.branch)} · Haftalık Ders Saati: ........</p>
        ${approvalBlock(ctx)}`,
        "24. Haftalık Ders Programı",
      ),
  },
  {
    id: "ogretmen-olcme-takip",
    category: "ogretmen",
    folder: dossierCategories.ogretmen.folder,
    fileName: "14-Yazili-ve-Cevap-Anahtarlari-Takip.docx",
    title: "14. Yazılı Soruları ve Cevap Anahtarları Takibi",
    description: "Sınıf bazında yazılı, dinleme/konuşma ve cevap anahtarı takip çizelgesi.",
    landscape: true,
    buildHtml: (ctx) =>
      docShell(
        `${headerLine(ctx, "YAZILI SORULARI, CEVAP ANAHTARLARI VE ÖLÇME TAKİP ÇİZELGESİ")}
        <table>
          <tr><th>Sınıf</th><th>1. Yazılı Tarihi</th><th>2. Yazılı Tarihi</th><th>Dinleme / Konuşma</th><th>Cevap Anahtarı</th><th>Analiz / Dosya</th></tr>
          ${ctx.classes
            .map(
              (c) =>
                `<tr><td class="center"><strong>${esc(c.name)}</strong></td><td></td><td></td><td></td><td class="center">☐</td><td class="center">☐</td></tr>`,
            )
            .join("")}
        </table>
        <p>Sınav Merkezi kayıtlı sınav: <strong>${ctx.examCount}</strong> · Arşivdeki sınav dosyası: <strong>${ctx.archiveCounts.exam}</strong> · Arşivdeki okuma dosyası: <strong>${ctx.archiveCounts.reading}</strong></p>
        ${approvalBlock(ctx)}`,
        "26. Yazılı ve Cevap Anahtarları",
      ),
  },
  {
    id: "ogretmen-performans-excel",
    category: "ogretmen",
    folder: dossierCategories.ogretmen.folder,
    fileName: "15-Ders-Ici-Performans-ve-Katilim-Cizelgesi.xlsx",
    title: "15. Öğrenci Ders İçi Performans Çizelgesi (Excel)",
    description: "Gerçek öğrenci listesiyle 1–3. katılım puanları ve süreç ölçütleri Excel çizelgesi.",
    format: "xlsx",
    buildXlsx: buildParticipationXlsx,
  },
  {
    id: "ogretmen-proje-formu",
    category: "ogretmen",
    folder: dossierCategories.ogretmen.folder,
    fileName: "16-Proje-Degerlendirme-Formu.docx",
    title: "16. Proje Değerlendirme Formu",
    description: "Ölçütlü proje puanlama anahtarı (100 puan) ve öğretmen değerlendirme alanı.",
    buildHtml: (ctx) =>
      docShell(
        `${headerLine(ctx, "PROJE DEĞERLENDİRME FORMU")}
        <p>Öğrenci Adı Soyadı: ................................. · Sınıf / No: ${esc(ctx.guidanceClassName)} / ....... · Proje Konusu: ...................................</p>
        <table>
          <tr><th style="width:10%">No</th><th>Değerlendirme Ölçütü</th><th style="width:16%">Tam Puan</th><th style="width:16%">Alınan Puan</th></tr>
          <tr><td class="center">1</td><td>Proje konusunun amaca uygunluğu ve kapsamı</td><td class="center">20</td><td></td></tr>
          <tr><td class="center">2</td><td>Araştırma, kaynak kullanımı ve bilgi doğruluğu</td><td class="center">20</td><td></td></tr>
          <tr><td class="center">3</td><td>Planlama, düzen ve zamanında teslim</td><td class="center">15</td><td></td></tr>
          <tr><td class="center">4</td><td>Türkçe kurallarına uygunluk (yazım, noktalama, anlatım)</td><td class="center">20</td><td></td></tr>
          <tr><td class="center">5</td><td>Özgünlük ve yaratıcılık</td><td class="center">15</td><td></td></tr>
          <tr><td class="center">6</td><td>Sunum ve öz değerlendirme</td><td class="center">10</td><td></td></tr>
          <tr><td colspan="2" class="center"><strong>TOPLAM</strong></td><td class="center"><strong>100</strong></td><td></td></tr>
        </table>
        <p><strong>Öğretmen Görüşü:</strong> ................................................................................................</p>
        ${approvalBlock(ctx, false)}`,
        "28. Proje Değerlendirme Formu",
      ),
  },

  // ── 03. Sınıf Rehberlik Dosyası (Ayrı Kapak + İçindekiler + 1–16 Sıra) ──
  {
    id: "rehberlik-kapak",
    category: "rehberlik",
    folder: dossierCategories.rehberlik.folder,
    fileName: "01-Rehberlik-Dosyasi-Kapak.docx",
    title: "1. Rehberlik Dosyası Kapağı",
    description: "Okul logolu, sade ve resmî sınıf rehberlik dosyası kapağı.",
    buildHtml: (ctx) =>
      docShell(
        coverHtml(
          ctx,
          `${esc(ctx.academicYear)} EĞİTİM ÖĞRETİM YILI<br/>${esc(ctx.guidanceClassName)} SINIFI<br/>REHBERLİK DOSYASI`,
          `${ctx.guidanceClassName} SINIF REHBER ÖĞRETMENİ`,
        ),
        "1. Rehberlik Dosyası Kapağı",
      ),
  },
  {
    id: "rehberlik-icindekiler",
    category: "rehberlik",
    folder: dossierCategories.rehberlik.folder,
    fileName: "02-Rehberlik-Dosyasi-Icindekiler.docx",
    title: "2. Dosya İçindekiler",
    description: "Sınıf rehberlik dosyası tüm bölüm sırası ve biçimleri.",
    buildHtml: (ctx) =>
      docShell(
        `${headerLine(ctx, `${ctx.guidanceClassName} SINIFI REHBERLİK DOSYASI İÇİNDEKİLER`)}
        <table>
          <tr><th style="width:10%">No</th><th>Belge / Bölüm</th><th style="width:28%">Biçim</th></tr>
          <tr><td class="center">1</td><td>Rehberlik Dosyası Kapağı</td><td class="center">Word (.docx)</td></tr>
          <tr><td class="center">2</td><td>Dosya İçindekiler</td><td class="center">Word (.docx)</td></tr>
          <tr><td class="center">3</td><td>Sınıf Rehberlik Yıllık Planı ve Mevzuat Özeti</td><td class="center">Word (.docx)</td></tr>
          <tr><td class="center">4</td><td>Sınıf Öğrenci Listesi</td><td class="center">Word (.docx)</td></tr>
          <tr><td class="center">5</td><td>Sınıf Sözleşmesi</td><td class="center">Word (.docx)</td></tr>
          <tr><td class="center">6</td><td>Sınıf Başkanı Seçim Tutanağı</td><td class="center">Word (.docx)</td></tr>
          <tr><td class="center">7</td><td>Sınıf Öğrenci Görev Dağılımı</td><td class="center">Word (.docx)</td></tr>
          <tr><td class="center">8</td><td>Veli Bilgileri Çizelgesi</td><td class="center">Excel (.xlsx)</td></tr>
          <tr><td class="center">9</td><td>Sınıf Risk Haritası</td><td class="center">Excel (.xlsx)</td></tr>
          <tr><td class="center">10</td><td>Sürekli Devamsız Öğrenciler</td><td class="center">Excel (.xlsx)</td></tr>
          <tr><td class="center">11</td><td>Sosyal Kulüp ve Proje Listesi</td><td class="center">Excel (.xlsx)</td></tr>
          <tr><td class="center">12</td><td>Yabancı Uyruklu Öğrencilerin Tespiti</td><td class="center">Excel (.xlsx)</td></tr>
          <tr><td class="center">13</td><td>Veli İletişim ve Görüşme Takip Çizelgesi</td><td class="center">Word (.docx)</td></tr>
          <tr><td class="center">14</td><td>BEP Devamsızlık Tutanağı</td><td class="center">Word (.docx)</td></tr>
          <tr><td class="center">15</td><td>Dönem Sonu Rehberlik Faaliyet Raporu</td><td class="center">Word (.docx)</td></tr>
          <tr><td class="center">16</td><td>Öğrenci Tanıma ve Yönlendirme Formları Listesi</td><td class="center">Word (.docx)</td></tr>
        </table>
        ${approvalBlock(ctx)}`,
        "2. Rehberlik Dosyası İçindekiler",
      ),
  },
  {
    id: "rehberlik-yillik-plan-mevzuat",
    category: "rehberlik",
    folder: dossierCategories.rehberlik.folder,
    fileName: "03-Sinif-Rehberlik-Plani-ve-Mevzuat.docx",
    title: "3. Sınıf Rehberlik Yıllık Planı ve Mevzuat Özeti",
    description: "Aylık sınıf rehberlik planı tablosu ve sınıf rehber öğretmeni mevzuat özeti.",
    buildHtml: (ctx) =>
      docShell(
        `${headerLine(ctx, `${ctx.guidanceClassName} SINIFI YILLIK REHBERLİK PLANI ÖZETİ`)}
        <table>
          <tr><th style="width:16%">Ay</th><th style="width:36%">Planlanan Rehberlik Çalışması</th><th style="width:24%">Hedef / Kazanım</th><th>Uygulama Durumu</th></tr>
          <tr><td class="center">Eylül</td><td>Sınıfa uyum, sınıf sözleşmesi, başkan seçimi</td><td>Aidiyet ve iletişim</td><td></td></tr>
          <tr><td class="center">Ekim</td><td>Verimli ders çalışma ve zaman yönetimi</td><td>Öz düzenleme</td><td></td></tr>
          <tr><td class="center">Kasım</td><td>Okuma alışkanlığı ve veli iletişimi</td><td>Akademik takip</td><td></td></tr>
          <tr><td class="center">Aralık</td><td>Akran ilişkileri ve empati becerileri</td><td>Sosyal-duygusal gelişim</td><td></td></tr>
          <tr><td class="center">Ocak</td><td>1. dönem değerlendirme ve karne görüşleri</td><td>Öz değerlendirme</td><td></td></tr>
          <tr><td class="center">Şubat</td><td>2. dönem hedefleri ve motivasyon</td><td>Hedef belirleme</td><td></td></tr>
          <tr><td class="center">Mart</td><td>Dijital vatandaşlık ve güvenli internet</td><td>Bilinçli teknoloji</td><td></td></tr>
          <tr><td class="center">Nisan</td><td>Sorumluluk ve toplum hizmeti bilinci</td><td>Değerler eğitimi</td><td></td></tr>
          <tr><td class="center">Mayıs</td><td>Sınav kaygısı ve stres yönetimi</td><td>Psikolojik sağlamlık</td><td></td></tr>
          <tr><td class="center">Haziran</td><td>Yıl sonu değerlendirme ve faaliyet raporu</td><td>İzleme ve raporlama</td><td></td></tr>
        </table>
        <h3>Mevzuat Özet Notu</h3>
        <p style="text-indent:8mm;">Sınıf rehber öğretmeni; sınıf rehberlik planını uygular, öğrenci tanıma ve izleme çalışmalarını yürütür, devamsızlık ve risk durumlarını rehberlik servisi ile okul idaresine bildirir, veli görüşmelerini düzenli olarak kayıt altına alır ve dönem/yıl sonu faaliyet raporlarını teslim eder.</p>
        ${approvalBlock(ctx)}`,
        "5. Yıllık Rehberlik Planı Özeti",
      ),
  },
  {
    id: "rehberlik-ogrenci-listesi",
    category: "rehberlik",
    folder: dossierCategories.rehberlik.folder,
    fileName: "04-Sinif-Ogrenci-Listesi.docx",
    title: "4. Sınıf Öğrenci Listesi",
    description: "Seçili rehberlik sınıfındaki gerçek öğrenci numarası ve ad-soyad listesi.",
    buildHtml: (ctx) =>
      docShell(
        `${headerLine(ctx, `${ctx.guidanceClassName} SINIFI ÖĞRENCİ LİSTESİ`)}
        <table>
          <tr><th style="width:8%">Sıra</th><th style="width:14%">Okul No</th><th>Adı Soyadı</th><th style="width:22%">Özel Not / Gözlem</th></tr>
          ${
            ctx.guidanceStudents.length
              ? ctx.guidanceStudents
                  .map(
                    (s, i) =>
                      `<tr><td class="center">${i + 1}</td><td class="center">${esc(s.student_no)}</td><td>${esc(`${s.first_name} ${s.last_name}`)}</td><td></td></tr>`,
                  )
                  .join("")
              : Array.from({ length: 10 }, (_, i) => `<tr><td class="center">${i + 1}</td><td></td><td></td><td></td></tr>`).join("")
          }
        </table>
        <p>Toplam kayıtlı öğrenci: <strong>${ctx.guidanceStudents.length}</strong></p>
        ${approvalBlock(ctx)}`,
        "6. Sınıf Öğrenci Listesi",
      ),
  },
  {
    id: "rehberlik-sozlesme",
    category: "rehberlik",
    folder: dossierCategories.rehberlik.folder,
    fileName: "05-Sinif-Sozlesmesi.docx",
    title: "5. Sınıf Sözleşmesi",
    description: "Sınıf içi iletişim, saygı, sorumluluk ve düzen kurallarını içeren imzalı sözleşme.",
    buildHtml: (ctx) =>
      docShell(
        `${headerLine(ctx, `${ctx.guidanceClassName} SINIFI SÖZLEŞMESİ`)}
        <p style="text-indent:8mm;">${esc(ctx.academicYear)} eğitim öğretim yılında ${esc(ctx.guidanceClassName)} sınıfında sağlıklı, güvenli ve saygılı bir öğrenme ortamı oluşturmak amacıyla aşağıdaki ilkeler öğrencilerimizle birlikte kararlaştırılmıştır:</p>
        <p>1. Birbirimizin sözünü kesmeden dinler, kibar ve saygılı bir dil kullanırız.</p>
        <p>2. Ders saatlerine zamanında gelir, araç-gereçlerimizi eksiksiz bulundururuz.</p>
        <p>3. Sınıf temizliğine, sıra ve panoların düzenine özen gösteririz.</p>
        <p>4. Akran zorbalığından kaçınır; sorunlarımızı konuşarak veya rehber öğretmenimizden destek alarak çözeriz.</p>
        <p>5. Verilen görev ve sorumlulukları zamanında yerine getiririz.</p>
        <p>6. Ortak kullanım alanlarına ve okul eşyalarına sahip çıkarız.</p>
        <table>
          <tr><th style="width:14%">Okul No</th><th>Adı Soyadı</th><th style="width:24%">İmza</th></tr>
          ${
            ctx.guidanceStudents.length
              ? ctx.guidanceStudents
                  .map(
                    (s) =>
                      `<tr><td class="center">${esc(s.student_no)}</td><td>${esc(`${s.first_name} ${s.last_name}`)}</td><td></td></tr>`,
                  )
                  .join("")
              : Array.from({ length: 12 }, () => `<tr><td></td><td></td><td></td></tr>`).join("")
          }
        </table>
        ${approvalBlock(ctx, false)}`,
        "7. Sınıf Sözleşmesi",
      ),
  },
  {
    id: "rehberlik-baskan-secimi",
    category: "rehberlik",
    folder: dossierCategories.rehberlik.folder,
    fileName: "06-Sinif-Baskani-Secim-Tutanagi.docx",
    title: "6. Sınıf Başkanı Seçim Tutanağı",
    description: "Okul Müdürlüğüne hitaplı, ayrı sınıf başkanlığı seçim tutanağı.",
    buildHtml: (ctx) =>
      docShell(
        `<h1>${esc(ctx.schoolName.toLocaleUpperCase("tr-TR"))} MÜDÜRLÜĞÜNE<br/>${esc(ctx.guidanceClassName)} SINIFI BAŞKANLIK SEÇİM TUTANAĞI</h1>
        <p style="text-indent:8mm;">${esc(ctx.date)} tarihinde ${esc(ctx.guidanceClassName)} sınıfında rehber öğretmen ${esc(ctx.teacherName)} gözetiminde yapılan demokratik seçim sonucunda sınıf başkanı ve yardımcısı aşağıdaki şekilde belirlenmiştir.</p>
        <table>
          <tr><th style="width:30%">Görev</th><th style="width:16%">Okul No</th><th>Adı Soyadı</th><th style="width:16%">Aldığı Oy</th></tr>
          <tr><td>Sınıf Başkanı</td><td></td><td></td><td></td></tr>
          <tr><td>Sınıf Başkan Yardımcısı</td><td></td><td></td><td></td></tr>
        </table>
        <p style="text-indent:8mm;">Bilgilerinize arz ederim.</p>
        ${approvalBlock(ctx)}`,
        "6. Sınıf Başkanı Seçim Tutanağı",
      ),
  },
  {
    id: "rehberlik-gorev-dagilimi",
    category: "rehberlik",
    folder: dossierCategories.rehberlik.folder,
    fileName: "07-Sinif-Ogrenci-Gorev-Dagilimi.docx",
    title: "7. Sınıf Öğrenci Görev Dağılımı",
    description: "Ayrı sınıf içi görev dağılım çizelgesi.",
    buildHtml: (ctx) =>
      docShell(
        `${headerLine(ctx, `${ctx.guidanceClassName} SINIFI ÖĞRENCİ GÖREV DAĞILIMI`)}
        <table>
          <tr><th style="width:36%">Görev</th><th style="width:16%">Okul No</th><th>Öğrenci Adı Soyadı</th><th style="width:18%">Açıklama</th></tr>
          <tr><td>Sınıf Başkanı</td><td></td><td></td><td></td></tr>
          <tr><td>Sınıf Başkan Yardımcısı</td><td></td><td></td><td></td></tr>
          <tr><td>Temizlik ve Düzen Sorumlusu</td><td></td><td></td><td></td></tr>
          <tr><td>Kitaplık ve Okuma Sorumlusu</td><td></td><td></td><td></td></tr>
          <tr><td>Pano ve Etkinlik Sorumlusu</td><td></td><td></td><td></td></tr>
          <tr><td>Yoklama ve Defter Sorumlusu</td><td></td><td></td><td></td></tr>
        </table>
        ${approvalBlock(ctx)}`,
        "10. Sınıf Öğrenci Görev Dağılımı",
      ),
  },
  {
    id: "rehberlik-veli-excel",
    category: "rehberlik",
    folder: dossierCategories.rehberlik.folder,
    fileName: "08-Veli-Bilgileri.xlsx",
    title: "8. Veli Bilgileri Çizelgesi (Excel)",
    description: "Örnek 5-D Veli Bilgileri ile birebir 11 sütunlu ayrı Excel dosyası.",
    format: "xlsx",
    buildXlsx: buildVeliXlsx,
  },
  {
    id: "rehberlik-risk-excel",
    category: "rehberlik",
    folder: dossierCategories.rehberlik.folder,
    fileName: "09-Sinif-Risk-Haritasi.xlsx",
    title: "9. Sınıf Risk Haritası (Excel)",
    description: "Gerçek öğrenci listeli ayrı Sınıf Risk Haritası Excel dosyası.",
    format: "xlsx",
    buildXlsx: buildRiskXlsx,
  },
  {
    id: "rehberlik-devamsiz-excel",
    category: "rehberlik",
    folder: dossierCategories.rehberlik.folder,
    fileName: "10-Surekli-Devamsiz-Ogrenciler.xlsx",
    title: "10. Sürekli Devamsız Öğrenciler (Excel)",
    description: "Ayrı Sürekli Devamsız Öğrenciler Excel dosyası.",
    format: "xlsx",
    buildXlsx: buildAbsentXlsx,
  },
  {
    id: "rehberlik-kulup-proje-excel",
    category: "rehberlik",
    folder: dossierCategories.rehberlik.folder,
    fileName: "11-Sosyal-Kulup-ve-Proje-Listesi.xlsx",
    title: "11. Sosyal Kulüp ve Proje Listesi (Excel)",
    description: "Ayrı Sosyal Kulüp ve Proje dağılım Excel dosyası.",
    format: "xlsx",
    buildXlsx: buildClubProjectXlsx,
  },
  {
    id: "rehberlik-yabanci-excel",
    category: "rehberlik",
    folder: dossierCategories.rehberlik.folder,
    fileName: "12-Yabanci-Uyruklu-Ogrencilerin-Tespiti.xlsx",
    title: "12. Yabancı Uyruklu Öğrencilerin Tespiti (Excel)",
    description: "Ayrı Yabancı Uyruklu Öğrencilerin Tespiti Excel dosyası.",
    format: "xlsx",
    buildXlsx: buildForeignXlsx,
  },
  {
    id: "rehberlik-veli-takip",
    category: "rehberlik",
    folder: dossierCategories.rehberlik.folder,
    fileName: "13-Veli-Gorusme-Takip.docx",
    title: "13. Veli İletişim ve Görüşme Takip Çizelgesi",
    description: "Öğrencilerle eşleştirilmiş veli görüşme ve imza çizelgesi.",
    landscape: true,
    buildHtml: (ctx) =>
      docShell(
        `${headerLine(ctx, `${ctx.guidanceClassName} SINIFI VELİ GÖRÜŞME TAKİP ÇİZELGESİ`)}
        <table>
          <tr><th style="width:10%">Okul No</th><th style="width:22%">Öğrenci Adı Soyadı</th><th style="width:14%">Tarih</th><th style="width:20%">Görüşülen Veli / Tel</th><th style="width:24%">Konu / Alınan Karar</th><th style="width:10%">İmza</th></tr>
          ${
            ctx.guidanceStudents.length
              ? ctx.guidanceStudents
                  .map(
                    (s) =>
                      `<tr><td class="center">${esc(s.student_no)}</td><td>${esc(`${s.first_name} ${s.last_name}`)}</td><td></td><td></td><td></td><td></td></tr>`,
                  )
                  .join("")
              : Array.from({ length: 12 }, () => `<tr><td></td><td></td><td></td><td></td><td></td><td></td></tr>`).join("")
          }
        </table>
        ${approvalBlock(ctx, false)}`,
        "12. Veli Görüşme Takip Çizelgesi",
      ),
  },
  {
    id: "rehberlik-bep-devamsizlik",
    category: "rehberlik",
    folder: dossierCategories.rehberlik.folder,
    fileName: "14-BEP-Devamsizlik-Tutanagi.docx",
    title: "14. BEP Devamsızlık Tutanağı",
    description: "Örnek BEP Devamsızlık Tutanağı.docx resmî metin düzenine birebir uygun.",
    buildHtml: (ctx) =>
      docShell(
        `<h1 style="font-size:15pt;margin-bottom:24pt;">TUTANAKTIR</h1>
        <p style="text-indent:8mm;font-size:12pt;line-height:1.7;">Okulumuz ${esc(ctx.guidanceClassName)} sınıfından ....................... T.C. kimlik numaralı ve .......... okul numaralı .................................... isimli öğrenci kaynaştırma öğrencisidir. Öğrenci sürekli devamsız olduğundan dolayı Türkçe dersinden Bireyselleştirilmiş Eğitim Planı (BEP) hazırlanamamıştır. ${esc(ctx.date)}</p>
        <div class="petition-signature"><div><p>&nbsp;</p><p><strong>${esc(ctx.teacherName)}</strong></p><p>${esc(ctx.guidanceClassName)} Sınıf Rehber Öğretmeni</p></div></div>`,
        "13. BEP Devamsızlık Tutanağı",
      ),
  },
  {
    id: "rehberlik-donem-sonu-rapor",
    category: "rehberlik",
    folder: dossierCategories.rehberlik.folder,
    fileName: "15-Donem-Sonu-Rehberlik-Faaliyet-Raporu.docx",
    title: "15. Dönem Sonu Rehberlik Faaliyet Raporu",
    description: "Örnek MEB Dönem Sonu Faaliyet Raporu düzeninde (Evet / Kısmen / Hayır ve kazanım tablosu).",
    buildHtml: (ctx) =>
      docShell(
        `<h1>${esc(ctx.academicYear)} EĞİTİM ÖĞRETİM YILI<br/>${esc(ctx.schoolName.toLocaleUpperCase("tr-TR"))}<br/>SINIF REHBERLİK ÇALIŞMALARI DÖNEM SONU FAALİYET RAPORU</h1>
        <p><strong>Sınıf / Şube:</strong> ${esc(ctx.guidanceClassName)} &nbsp;&nbsp;&nbsp; <strong>Sınıf Rehber Öğretmeni:</strong> ${esc(ctx.teacherName)} &nbsp;&nbsp;&nbsp; <strong>Öğrenci Sayısı:</strong> ${ctx.guidanceStudents.length}</p>
        <h3>Sınıf Rehberlik Planında Yer Alan Kazanımlar:</h3>
        <p>Tüm kazanımlar (yıllık plana göre) gerçekleştirilebildi mi? &nbsp;&nbsp; <strong>Evet ( &nbsp; ) &nbsp;&nbsp; Kısmen ( &nbsp; ) &nbsp;&nbsp; Hayır ( &nbsp; )</strong></p>
        <p style="text-indent:8mm;">Üstteki soruya cevabınız kısmen ya da hayır ise; gerçekleştirilemeyen kazanımı ve nedenini aşağıya yazınız:</p>
        <table>
          <tr><th style="width:10%">No</th><th style="width:52%">Gerçekleştirilemeyen Kazanımlar</th><th>Gerçekleştirilememe Nedeni</th></tr>
          ${Array.from({ length: 6 }, (_, i) => `<tr><td class="center">${i + 1}</td><td></td><td></td></tr>`).join("")}
        </table>
        <h3>Sınıf İçi ve Veli Çalışmaları Özeti</h3>
        <table>
          <tr><th style="width:36%">Çalışma</th><th>Açıklama / Tarih / Sonuç</th></tr>
          <tr><td>Sınıf Sözleşmesi ve Başkan Seçimi</td><td></td></tr>
          <tr><td>Veli Görüşmeleri ve Risk Haritası</td><td></td></tr>
          <tr><td>Devamsızlık ve BEP / Özel Eğitim Takibi</td><td></td></tr>
          <tr><td>Öneriler</td><td></td></tr>
        </table>
        ${approvalBlock(ctx)}`,
        "14. Dönem Sonu Faaliyet Raporu",
      ),
  },
  {
    id: "rehberlik-tanima-formlari-liste",
    category: "rehberlik",
    folder: dossierCategories.rehberlik.folder,
    fileName: "16-Ogrenci-Tanima-ve-Yonlendirme-Formlari-Takip.docx",
    title: "16. Öğrenci Tanıma & Yönlendirme Formları Listesi",
    description: "Örnek arşivdeki tüm öğrenci tanıma, anket ve yönlendirme formlarının takip çizelgesi.",
    buildHtml: (ctx) =>
      docShell(
        `${headerLine(ctx, "ÖĞRENCİ TANIMA, GÖZLEM VE YÖNLENDİRME FORMLARI TAKİP LİSTESİ")}
        <table>
          <tr><th style="width:8%">No</th><th>Form Adı</th><th style="width:18%">Uygulama</th><th style="width:18%">Durum / Tarih</th></tr>
          ${[
            "Bana Kendini Anlat Formu",
            "Kimdir Bu Formu",
            "Kime Göre Ben Neyim Formu",
            "Öğrenci Bilgi Formu",
            "Öğrenci Gözlem Kaydı Formu",
            "Sosyometri Formu",
            "Yaşam Pencerem Uygulama Formu",
            "Devamsızlık Nedenleri Anketi",
            "Ev Ziyaret Formu",
            "Rehberlik Servisine Öğrenci Yönlendirme Formu",
            "Psikolojik Destek Yönlendirme Formu",
            "RİBA (Öğrenci / Veli / Öğretmen)",
            "Şiddet Algısı / Meşruiyeti / Sıklığı Formları",
          ]
            .map(
              (name, i) =>
                `<tr><td class="center">${i + 1}</td><td>${esc(name)}</td><td class="center">Gerektiğinde / Yıl İçi</td><td class="center">☐</td></tr>`,
            )
            .join("")}
        </table>
        ${approvalBlock(ctx)}`,
        "15. Öğrenci Tanıma Formları",
      ),
  },
];

export function combineDossierHtml(docs: DossierDocSpec[], ctx: DossierContext, title: string): string {
  const htmlDocs = docs.filter((doc) => doc.buildHtml);
  const bodies = htmlDocs.map((doc, idx) => {
    const html = doc.buildHtml!(ctx);
    const match = html.match(/<body[^>]*>([\s\S]*?)<\/body>/i);
    const inner = match ? match[1] : html;
    return `${idx > 0 ? '<div class="pagebreak"></div>' : ""}${inner}`;
  });
  return docShell(bodies.join("\n"), title);
}
