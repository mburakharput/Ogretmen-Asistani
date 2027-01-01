"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { zipSync } from "fflate";
import * as XLSX from "xlsx";
import PageHeader from "../../components/PageHeader";
import ReturnLink from "../../components/ReturnLink";
import OriginLink from "../../components/OriginLink";
import { useAccountProfile } from "../../components/AccountProfile";
import { classes, teacher } from "../../data/school";
import useClassData from "../../siniflarim/[classId]/useClassData";
import useSavedExams from "../../sinavlar/useSavedExams";
import useAccountPreference from "../../sinavlar/useAccountPreference";
import { downloadWord, wordBytes } from "../../components/FormExports";
import {
  DOSSIER_DOCS,
  combineDossierHtml,
  dossierCategories,
  type DossierCategory,
  type DossierContext,
  type DossierDocSpec,
  type DossierPlanSummary,
} from "./dossier-builder";

type PlanArchive = { version: 1; plans: DossierPlanSummary[] };
type ArchiveFile = { id: string; name?: string; category?: string };

export default function DenetimDosyasiPage() {
  const profile = useAccountProfile();
  const [guidanceClassId, setGuidanceClassId] = useState(teacher.guidanceClassId || classes[0]?.id || "5-a");
  const [district, setDistrict] = useState(profile.district || "");
  const [province, setProvince] = useState(profile.province || "");
  useEffect(() => {
    if (profile.district) setDistrict((prev) => prev || profile.district || "");
    if (profile.province) setProvince((prev) => prev || profile.province || "");
  }, [profile.district, profile.province]);
  const [date, setDate] = useState(() => new Date().toLocaleDateString("tr-TR"));
  const [selectedIds, setSelectedIds] = useState<string[]>(() => DOSSIER_DOCS.map((d) => d.id));
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [archiveCounts, setArchiveCounts] = useState({ exam: 0, plan: 0, reading: 0, document: 0 });
  const [archiveFiles, setArchiveFiles] = useState<ArchiveFile[]>([]);
  const [includeArchiveFiles, setIncludeArchiveFiles] = useState(true);
  const [allClassCounts, setAllClassCounts] = useState<Record<string, number>>({});
  const [previewDoc, setPreviewDoc] = useState<DossierDocSpec | null>(null);
  const [customBodyHtml, setCustomBodyHtml] = useState<Record<string, string>>({});
  const [excelSheets, setExcelSheets] = useState<Record<string, string[][]>>({});
  const [activeSheet, setActiveSheet] = useState("");
  const [activeCategory, setActiveCategory] = useState<DossierCategory>("ogretmen");
  const previewEditorRef = useRef<HTMLDivElement>(null);

  const savedDocsPref = useAccountPreference<Record<string, string>>("dossier-custom-docs-v1");
  const guidanceRoster = useClassData(guidanceClassId);
  const exams = useSavedExams();
  const planPref = useAccountPreference<PlanArchive>("annual-turkish-plans-v1");

  useEffect(() => {
    if (savedDocsPref.ready && savedDocsPref.value && typeof savedDocsPref.value === "object") {
      setCustomBodyHtml((prev) => ({ ...savedDocsPref.value!, ...prev }));
    }
  }, [savedDocsPref.ready, savedDocsPref.value]);

  useEffect(() => {
    let alive = true;
    void fetch("/api/hesap-dosya", { cache: "no-store" })
      .then((r) => (r.ok ? r.json() : { files: [] }))
      .then((data: { files?: ArchiveFile[] }) => {
        if (!alive) return;
        const list = data.files || [];
        setArchiveFiles(list);
        const counts = { exam: 0, plan: 0, reading: 0, document: 0 };
        for (const f of list) {
          if (f.category === "exam") counts.exam++;
          else if (f.category === "plan") counts.plan++;
          else if (f.category === "reading") counts.reading++;
          else counts.document++;
        }
        setArchiveCounts(counts);
      })
      .catch(() => {});

    void fetch("/api/yerel-veri?resource=students", { cache: "no-store" })
      .then((r) => (r.ok ? r.json() : null))
      .then((data: { rows?: Array<{ class_id?: string }> } | null) => {
        if (!alive || !data?.rows) return;
        const counts: Record<string, number> = {};
        for (const row of data.rows) {
          if (row.class_id) counts[row.class_id] = (counts[row.class_id] || 0) + 1;
        }
        setAllClassCounts(counts);
      })
      .catch(() => {});

    return () => {
      alive = false;
    };
  }, []);

  const plans = useMemo<DossierPlanSummary[]>(() => {
    const val = planPref.value;
    if (val && val.version === 1 && Array.isArray(val.plans)) return val.plans;
    return [];
  }, [planPref.value]);

  const guidanceClass = classes.find((c) => c.id === guidanceClassId) || classes[0];

  const context = useMemo<DossierContext>(
    () => ({
      schoolName: profile.schoolName || "Okul Adı Girilmedi",
      schoolEmblem: profile.schoolEmblem || undefined,
      teacherName: profile.teacherName || "Öğretmen Adı Girilmedi",
      principalName: profile.principalName || "",
      branch: profile.branch || "Türkçe Öğretmeni",
      academicYear: profile.academicYear || "2026–2027",
      district: district.trim(),
      province: province.trim(),
      date: date.trim() || new Date().toLocaleDateString("tr-TR"),
      guidanceClassName: guidanceClass?.name || guidanceClassId,
      guidanceClassId,
      guidanceStudents: guidanceRoster.students.map((s) => ({
        student_no: String(s.student_no),
        first_name: s.first_name,
        last_name: s.last_name,
      })),
      classes: classes.map((c) => ({
        id: c.id,
        name: c.name,
        grade: c.grade,
        count: allClassCounts[c.id] ?? (c.id === guidanceClassId ? guidanceRoster.students.length : 0),
      })),
      plans,
      examCount: exams.exams.length,
      archiveCounts,
    }),
    [profile, district, province, date, guidanceClass, guidanceClassId, guidanceRoster.students, allClassCounts, plans, exams.exams.length, archiveCounts],
  );

  function toggleDoc(id: string) {
    setSelectedIds((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  }

  function toggleCategory(cat: DossierCategory, checked: boolean) {
    const ids = DOSSIER_DOCS.filter((d) => d.category === cat).map((d) => d.id);
    setSelectedIds((prev) => (checked ? [...new Set([...prev, ...ids])] : prev.filter((x) => !ids.includes(x))));
  }

  function triggerDownload(bytes: Uint8Array, name: string, mime: string) {
    const url = URL.createObjectURL(new Blob([new Uint8Array(bytes)], { type: mime }));
    const a = document.createElement("a");
    a.href = url;
    a.download = name;
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 3000);
  }

  async function downloadZip(category?: DossierCategory) {
    const docs = DOSSIER_DOCS.filter((d) => (category ? d.category === category : selectedIds.includes(d.id)));
    if (!docs.length) {
      setMessage("Lütfen en az bir belge seçin.");
      return;
    }
    setBusy(true);
    setMessage("Belgeler hazırlanıyor…");
    try {
      const files: Record<string, Uint8Array> = {};
      for (const doc of docs) {
        if (doc.format === "xlsx" && doc.buildXlsx) {
          files[`${doc.folder}/${doc.fileName}`] = doc.buildXlsx(context);
        } else if (doc.buildHtml) {
          const baseHtml = doc.buildHtml(context);
          const custom = customBodyHtml[doc.id];
          const html = custom ? baseHtml.replace(/<body[^>]*>[\s\S]*?<\/body>/i, `<body class="formal-document">${custom}</body>`) : baseHtml;
          files[`${doc.folder}/${doc.fileName}`] = wordBytes(html, Boolean(doc.landscape));
        }
      }

      // Doğrudan ilgili modüllerden yüklenen gerçek dosyaları (Yıllık Plan, Zümre/ŞÖK, Sınav, Okuma) ZIP'e ekle
      let addedReal = 0;
      if (includeArchiveFiles && archiveFiles.length > 0) {
        const relevant = archiveFiles.filter((f) => {
          if (!category) return true;
          if (category === "ogretmen") return f.category === "plan" || f.category === "exam" || f.category === "document";
          if (category === "maarif") return f.category === "reading" || f.category === "plan" || f.category === "exam";
          return f.category === "document" && /rehberlik|bep|risk|veli|devamsiz|sok/i.test(f.name || "");
        });
        for (const af of relevant) {
          try {
            const res = await fetch(`/api/hesap-dosya?id=${encodeURIComponent(af.id)}`, { cache: "no-store" });
            if (!res.ok) continue;
            const bytes = new Uint8Array(await res.arrayBuffer());
            const safeName = (af.name || `${af.id}.bin`).replace(/[/\\:*?"<>|]/g, "_");
            const lower = safeName.toLocaleLowerCase("tr-TR");
            let targetDir = `${dossierCategories.ogretmen.folder}/Ek-Arsiv-Belgeleri`;
            if (af.category === "plan") targetDir = `${dossierCategories.ogretmen.folder}/22-Yillik-Planlar`;
            else if (af.category === "exam") targetDir = `${dossierCategories.ogretmen.folder}/26-Yazili-Sorulari-ve-Cevap-Anahtarlari`;
            else if (af.category === "reading") targetDir = `${dossierCategories.maarif.folder}/Okuma-ve-Portfolyo-Arsivi`;
            else if (/zümre|zumre|şök|sok/i.test(lower)) targetDir = `${dossierCategories.ogretmen.folder}/18-21-Zumre-ve-SOK-Tutanaklari`;
            else if (/rehberlik|bep|risk|veli|devamsiz/i.test(lower)) targetDir = `${dossierCategories.rehberlik.folder}/Arsiv-Rehberlik-Belgeleri`;
            files[`${targetDir}/${safeName}`] = bytes;
            addedReal++;
          } catch {
            // Okunamayan tek bir arşiv dosyası paketin tamamını durdurmasın.
          }
        }
      }

      const zipped = zipSync(files, { level: 6 });
      const label = category
        ? dossierCategories[category].folder
        : "Maarif-Denetim-Ogretmen-Rehberlik-Tam-Paket";
      const safeYear = context.academicYear.replace(/[^\d]+/g, "-");
      triggerDownload(zipped, `${label}-${safeYear}.zip`, "application/zip");
      setMessage(
        `${docs.length} taslak belge${addedReal ? ` + ${addedReal} gerçek arşiv dosyası (Yıllık Plan / Zümre / ŞÖK / Sınav)` : ""} tek ZIP paketi olarak indirildi.`,
      );
    } catch (e) {
      setMessage(e instanceof Error ? e.message : "Paket oluşturulamadı.");
    } finally {
      setBusy(false);
    }
  }

  function downloadCombinedDocx(category: DossierCategory) {
    const docs = DOSSIER_DOCS.filter((d) => d.category === category && selectedIds.includes(d.id));
    if (!docs.length) {
      setMessage("Bu kategoride seçili belge yok.");
      return;
    }
    const meta = dossierCategories[category];
    downloadWord(combineDossierHtml(docs, context, meta.title), `${meta.folder}.docx`, false);
    setMessage(`${meta.title} tek Word (.docx) dosyası olarak indirildi.`);
  }

  function printCategory(category: DossierCategory) {
    const docs = DOSSIER_DOCS.filter((d) => d.category === category && selectedIds.includes(d.id));
    if (!docs.length) {
      setMessage("Bu kategoride seçili belge yok.");
      return;
    }
    const win = window.open("", "_blank", "width=980,height=760");
    if (!win) {
      setMessage("Yazdırma penceresi tarayıcı tarafından engellendi.");
      return;
    }
    win.document.write(combineDossierHtml(docs, context, dossierCategories[category].title));
    win.document.close();
    win.focus();
    setTimeout(() => win.print(), 300);
  }

  function extractBody(html: string): string {
    const match = html.match(/<body[^>]*>([\s\S]*?)<\/body>/i);
    return match ? match[1] : html;
  }

  function openPreview(doc: DossierDocSpec) {
    setPreviewDoc(doc);
    if (doc.format === "xlsx" && doc.buildXlsx) {
      const bytes = doc.buildXlsx(context);
      const wb = XLSX.read(bytes, { type: "array" });
      const map: Record<string, string[][]> = {};
      for (const name of wb.SheetNames) {
        const rows = XLSX.utils.sheet_to_json<unknown[]>(wb.Sheets[name], { header: 1, defval: "" });
        map[name] = rows.map((r) => r.map((v) => String(v ?? "")));
      }
      setExcelSheets(map);
      setActiveSheet(wb.SheetNames[0] || "");
    }
  }

  function saveWordEdit() {
    if (!previewDoc || !previewEditorRef.current) return;
    setCustomBodyHtml((prev) => ({ ...prev, [previewDoc.id]: previewEditorRef.current!.innerHTML }));
  }

  function downloadPreviewFile() {
    if (!previewDoc) return;
    if (previewDoc.format === "xlsx") {
      const wb = XLSX.utils.book_new();
      for (const [name, rows] of Object.entries(excelSheets)) {
        const ws = XLSX.utils.aoa_to_sheet(rows);
        XLSX.utils.book_append_sheet(wb, ws, name.slice(0, 31));
      }
      const bytes = new Uint8Array(XLSX.write(wb, { type: "array", bookType: "xlsx" }));
      triggerDownload(bytes, previewDoc.fileName, "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet");
      setMessage(`${previewDoc.title} Excel olarak indirildi.`);
      return;
    }
    if (previewDoc.buildHtml) {
      const edited = previewEditorRef.current?.innerHTML ?? customBodyHtml[previewDoc.id];
      const baseHtml = previewDoc.buildHtml(context);
      const html = edited ? baseHtml.replace(/<body[^>]*>[\s\S]*?<\/body>/i, `<body class="formal-document">${edited}</body>`) : baseHtml;
      if (edited) setCustomBodyHtml((prev) => ({ ...prev, [previewDoc.id]: edited }));
      downloadWord(html, previewDoc.fileName, Boolean(previewDoc.landscape));
      setMessage(`${previewDoc.title} Word (.docx) olarak indirildi.`);
    }
  }

  function printPreviewDoc() {
    if (!previewDoc || !previewDoc.buildHtml) return;
    const edited = previewEditorRef.current?.innerHTML ?? customBodyHtml[previewDoc.id];
    const baseHtml = previewDoc.buildHtml(context);
    const html = edited ? baseHtml.replace(/<body[^>]*>[\s\S]*?<\/body>/i, `<body class="formal-document">${edited}</body>`) : baseHtml;
    const win = window.open("", "_blank", "width=980,height=760");
    if (!win) {
      setMessage("Yazdırma penceresi engellendi.");
      return;
    }
    win.document.write(html);
    win.document.close();
    win.focus();
    setTimeout(() => win.print(), 300);
  }

  const selectedCount = selectedIds.length;

  return (
    <main className="mx-auto max-w-6xl space-y-6 p-5 md:p-8">
      <PageHeader
        title="Müfettiş Denetim, Öğretmen ve Rehberlik Dosyası"
        icon="folder"
        description="Ortak okul, öğretmen, müdür, sınıf ve plan bilgilerinden tek tıkla 3 kapsamlı dosyayı Word (.docx) / ZIP paketi olarak oluştur."
        actions={
          <ReturnLink fallbackHref="/maarif" className="ui-button ui-button-secondary">
            ← Maarif Modeli
          </ReturnLink>
        }
      />

      {/* Canlı veri özeti */}
      <section className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <div className="ui-card p-4">
          <p className="text-xs font-medium text-slate-500">Okul / Öğretmen</p>
          <p className="mt-1 font-semibold text-slate-900">{context.schoolName}</p>
          <p className="text-sm text-slate-600">{context.teacherName}</p>
        </div>
        <div className="ui-card p-4">
          <p className="text-xs font-medium text-slate-500">Rehberlik Sınıfı</p>
          <p className="mt-1 font-semibold text-slate-900">{context.guidanceClassName}</p>
          <p className="text-sm text-slate-600">{context.guidanceStudents.length} kayıtlı öğrenci</p>
        </div>
        <div className="ui-card p-4">
          <p className="text-xs font-medium text-slate-500">Plan & Sınav</p>
          <p className="mt-1 font-semibold text-slate-900">{plans.length} yıllık plan · {exams.exams.length} sınav</p>
          <p className="text-sm text-slate-600">{archiveCounts.plan} plan dosyası arşivde</p>
        </div>
        <div className="ui-card p-4">
          <p className="text-xs font-medium text-slate-500">Belge & Okuma Arşivi</p>
          <p className="mt-1 font-semibold text-slate-900">{archiveCounts.document} belge · {archiveCounts.reading} okuma</p>
          <OriginLink href="/ayarlar" className="text-xs font-medium text-blue-700 underline">
            Ortak bilgileri düzenle →
          </OriginLink>
        </div>
      </section>

      {/* Ortak ayarlar ve tek tıkla indir */}
      <section className="ui-panel space-y-4">
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <label className="text-sm">
            Rehberlik sınıfı
            <select
              className="mt-1 block w-full"
              value={guidanceClassId}
              onChange={(e) => setGuidanceClassId(e.target.value)}
            >
              {classes.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
          </label>
          <label className="text-sm">
            İlçe (isteğe bağlı)
            <input
              className="mt-1 block w-full"
              value={district}
              onChange={(e) => setDistrict(e.target.value)}
              placeholder="Örn: Tarsus"
            />
          </label>
          <label className="text-sm">
            İl (isteğe bağlı)
            <input
              className="mt-1 block w-full"
              value={province}
              onChange={(e) => setProvince(e.target.value)}
              placeholder="Örn: Mersin"
            />
          </label>
          <label className="text-sm">
            Dosya tarihi
            <input
              className="mt-1 block w-full"
              value={date}
              onChange={(e) => setDate(e.target.value)}
            />
          </label>
        </div>

        <label className="inline-flex items-center gap-2 text-sm text-slate-700">
          <input
            type="checkbox"
            checked={includeArchiveFiles}
            onChange={(e) => setIncludeArchiveFiles(e.target.checked)}
          />
          <span>
            İlgili menülerden yüklenen gerçek dosyaları doğrudan pakete ekle (
            <strong>{archiveFiles.length}</strong> dosya: Yıllık Plan, Zümre/ŞÖK, Sınav, Okuma)
          </span>
        </label>

        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            className="ui-button ui-button-primary"
            disabled={busy || selectedCount === 0}
            onClick={() => void downloadZip()}
          >
            {busy ? "Hazırlanıyor…" : `Tek Tıkla Tüm Paketi İndir (${selectedCount} belge · ZIP)`}
          </button>
          <button
            type="button"
            className="ui-button ui-button-secondary"
            onClick={() => setSelectedIds(DOSSIER_DOCS.map((d) => d.id))}
          >
            Tümünü seç
          </button>
          <button
            type="button"
            className="ui-button ui-button-secondary"
            onClick={() => setSelectedIds([])}
          >
            Seçimleri temizle
          </button>
        </div>

        {message && (
          <p role="status" className="rounded-xl bg-blue-50 px-4 py-2 text-sm text-blue-900">
            {message}
          </p>
        )}
      </section>

      {/* 3 Dosya Kartı — Sekmeli Görünüm */}
      <section className="space-y-4">
        <div className="ui-menu-tabs" role="tablist" aria-label="Dosya kategorileri">
          {(Object.keys(dossierCategories) as DossierCategory[]).map((cat) => {
            const meta = dossierCategories[cat];
            const docs = DOSSIER_DOCS.filter((d) => d.category === cat);
            const selectedInCat = docs.filter((d) => selectedIds.includes(d.id)).length;
            return (
              <button
                key={cat}
                type="button"
                role="tab"
                aria-selected={activeCategory === cat}
                className={`ui-menu-tab${activeCategory === cat ? " is-active" : ""}`}
                onClick={() => setActiveCategory(cat)}
              >
                <span>{meta.title}</span>
                <span className="ui-menu-tab-count">
                  {selectedInCat}/{docs.length}
                </span>
              </button>
            );
          })}
        </div>
        {(Object.keys(dossierCategories) as DossierCategory[])
          .filter((cat) => cat === activeCategory)
          .map((cat) => {
          const meta = dossierCategories[cat];
          const docs = DOSSIER_DOCS.filter((d) => d.category === cat);
          const allSelected = docs.every((d) => selectedIds.includes(d.id));
          return (
            <article key={cat} className="ui-panel space-y-4">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <h2 className="text-lg font-bold text-slate-900">{meta.title}</h2>
                  <p className="mt-1 text-sm text-slate-600">{meta.description}</p>
                </div>
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    className="ui-button ui-button-primary"
                    disabled={busy}
                    onClick={() => void downloadZip(cat)}
                  >
                    ZIP İndir
                  </button>
                  <button
                    type="button"
                    className="ui-button ui-button-secondary"
                    disabled={busy}
                    onClick={() => downloadCombinedDocx(cat)}
                  >
                    Tek Word (.docx)
                  </button>
                  <button
                    type="button"
                    className="ui-button ui-button-secondary"
                    disabled={busy}
                    onClick={() => printCategory(cat)}
                  >
                    Yazdır / PDF
                  </button>
                </div>
              </div>

              <label className="inline-flex items-center gap-2 text-sm font-medium text-slate-700">
                <input
                  type="checkbox"
                  checked={allSelected}
                  onChange={(e) => toggleCategory(cat, e.target.checked)}
                />
                Bu dosyadaki tüm belgeleri seç ({docs.filter((d) => selectedIds.includes(d.id)).length}/{docs.length})
              </label>

              <div className="grid gap-2 md:grid-cols-2">
                {docs.map((doc) => (
                  <div
                    key={doc.id}
                    className={`flex items-start gap-2 rounded-xl border bg-white p-3 text-sm transition hover:border-blue-300 hover:bg-blue-50/40 ${customBodyHtml[doc.id] ? "border-emerald-300 bg-emerald-50/30" : "border-slate-200"}`}
                  >
                    <input
                      type="checkbox"
                      aria-label={`${doc.title} paket seçimi`}
                      className="mt-1 cursor-pointer"
                      checked={selectedIds.includes(doc.id)}
                      onChange={() => toggleDoc(doc.id)}
                    />
                    <div className="flex-1 text-left">
                      <OriginLink href={`/maarif/denetim-dosyasi/${doc.id}`} className="block">
                        <strong className="flex flex-wrap items-center gap-2 text-slate-900">
                          <span>{doc.title}</span>
                          <span className={`rounded-full px-2 py-0.5 text-[11px] font-semibold ${doc.format === "xlsx" ? "bg-emerald-100 text-emerald-800" : "bg-blue-100 text-blue-800"}`}>
                            {doc.format === "xlsx" ? "Excel" : "Word"}
                          </span>
                          {customBodyHtml[doc.id] && (
                            <span className="rounded-full bg-amber-100 px-2 py-0.5 text-[11px] font-semibold text-amber-800">
                              Düzenlendi
                            </span>
                          )}
                        </strong>
                        <span className="mt-0.5 block text-slate-600">{doc.description}</span>
                      </OriginLink>
                      <div className="mt-1.5 flex flex-wrap gap-3 text-xs font-medium">
                        <OriginLink href={`/maarif/denetim-dosyasi/${doc.id}`} className="text-blue-700 hover:underline">
                          Ayrı sayfada aç →
                        </OriginLink>
                        <button
                          type="button"
                          onClick={() => openPreview(doc)}
                          className="cursor-pointer text-slate-500 hover:text-slate-800 hover:underline"
                        >
                          Hızlı önizle
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </article>
          );
        })}
      </section>

      {previewDoc && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-3 md:p-6"
          role="dialog"
          aria-modal="true"
          aria-label={previewDoc.title}
        >
          <div className="flex max-h-[92vh] w-full max-w-5xl flex-col overflow-hidden rounded-2xl bg-white shadow-2xl">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 bg-slate-50 px-4 py-3">
              <div>
                <h2 className="font-bold text-slate-900">{previewDoc.title}</h2>
                <p className="text-xs text-slate-500">
                  {previewDoc.format === "xlsx"
                    ? "Hücrelere tıklayıp düzenleyebilir, ardından Excel olarak indirebilirsin."
                    : "Belge metnine ve tablolara tıklayıp doğrudan düzenleyebilirsin. Değişiklikler ZIP paketine de dahil edilir."}
                </p>
              </div>
              <div className="flex flex-wrap gap-2">
                {previewDoc.format !== "xlsx" && customBodyHtml[previewDoc.id] && (
                  <button
                    type="button"
                    className="ui-button ui-button-secondary text-xs"
                    onClick={() => {
                      setCustomBodyHtml((prev) => {
                        const next = { ...prev };
                        delete next[previewDoc.id];
                        return next;
                      });
                    }}
                  >
                    İlk hâline dön
                  </button>
                )}
                {previewDoc.format !== "xlsx" && (
                  <button type="button" className="ui-button ui-button-secondary text-xs" onClick={printPreviewDoc}>
                    Yazdır / PDF
                  </button>
                )}
                <button type="button" className="ui-button ui-button-primary text-xs" onClick={downloadPreviewFile}>
                  {previewDoc.format === "xlsx" ? "Excel İndir (.xlsx)" : "Word İndir (.docx)"}
                </button>
                <button
                  type="button"
                  className="ui-button ui-button-secondary text-xs"
                  onClick={() => {
                    if (previewDoc.format !== "xlsx") saveWordEdit();
                    setPreviewDoc(null);
                  }}
                >
                  ✕ Kapat
                </button>
              </div>
            </div>

            <div className="flex-1 overflow-auto bg-slate-100 p-4">
              {previewDoc.format === "xlsx" ? (
                <div className="space-y-3">
                  <div className="flex flex-wrap gap-1.5">
                    {Object.keys(excelSheets).map((name) => (
                      <button
                        key={name}
                        type="button"
                        onClick={() => setActiveSheet(name)}
                        className={`rounded-lg border px-3 py-1.5 text-xs font-semibold ${activeSheet === name ? "border-emerald-600 bg-emerald-600 text-white" : "border-slate-300 bg-white text-slate-700 hover:bg-slate-50"}`}
                      >
                        {name}
                      </button>
                    ))}
                  </div>
                  <div className="overflow-auto rounded-xl border border-slate-300 bg-white">
                    <table className="w-full border-collapse text-xs">
                      <tbody>
                        {(excelSheets[activeSheet] || []).map((row, ri) => (
                          <tr key={ri}>
                            {row.map((cell, ci) => (
                              <td key={ci} className="border border-slate-300 p-0">
                                <input
                                  value={cell}
                                  onChange={(e) => {
                                    const val = e.target.value;
                                    setExcelSheets((prev) => ({
                                      ...prev,
                                      [activeSheet]: prev[activeSheet].map((r, rIdx) =>
                                        rIdx === ri ? r.map((c, cIdx) => (cIdx === ci ? val : c)) : r,
                                      ),
                                    }));
                                  }}
                                  className={`w-full min-w-[90px] px-2 py-1.5 text-xs outline-none focus:bg-blue-50 ${ri < 2 ? "bg-slate-50 font-bold" : ""}`}
                                />
                              </td>
                            ))}
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              ) : (
                <div
                  key={`${previewDoc.id}:${customBodyHtml[previewDoc.id] ? "edited" : "raw"}`}
                  ref={previewEditorRef}
                  contentEditable
                  suppressContentEditableWarning
                  onBlur={saveWordEdit}
                  className="mx-auto max-w-[210mm] rounded-lg border border-slate-300 bg-white p-8 font-serif text-[11pt] leading-relaxed text-slate-900 shadow outline-none focus:border-blue-400 [&_h1]:mb-6 [&_h1]:text-center [&_h1]:text-base [&_h1]:font-bold [&_h1]:leading-tight [&_h2]:mb-4 [&_h2]:text-center [&_h2]:text-sm [&_h2]:font-bold [&_h3]:mb-2 [&_h3]:mt-4 [&_h3]:text-sm [&_h3]:font-bold [&_p]:my-2 [&_p]:text-justify [&_.center]:text-center [&_.meta]:text-center [&_.petition-signature]:mt-6 [&_.petition-signature]:flex [&_.petition-signature]:justify-end [&_.petition-signature_div]:w-[46%] [&_.petition-signature_div]:text-center [&_.petition-signature_p]:text-center [&_.petition-signature_p]:leading-tight [&_.signatures]:mt-6 [&_.signatures]:flex [&_.signatures]:items-end [&_.signatures]:justify-between [&_.signatures_div]:w-[46%] [&_.signatures_div]:text-center [&_.signatures_p]:my-1.5 [&_.signatures_p]:text-center [&_.signatures_p]:leading-tight [&_table]:my-3 [&_table]:w-full [&_table]:border-collapse [&_table]:text-xs [&_td]:border [&_td]:border-slate-500 [&_td]:px-2 [&_td]:py-1 [&_th]:border [&_th]:border-slate-500 [&_th]:bg-slate-100 [&_th]:px-2 [&_th]:py-1 [&_th]:text-center"
                  dangerouslySetInnerHTML={{
                    __html: customBodyHtml[previewDoc.id] ?? extractBody(previewDoc.buildHtml!(context)),
                  }}
                />
              )}
            </div>
          </div>
        </div>
      )}
    </main>
  );
}
