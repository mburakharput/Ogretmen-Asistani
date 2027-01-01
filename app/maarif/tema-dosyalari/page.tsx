"use client";

import { useEffect, useRef, useState } from "react";
import PageHeader from "../../components/PageHeader";
import ReturnLink from "../../components/ReturnLink";
import AppIcon, { iconTone } from "../../components/AppIcon";
import { useAccountProfile } from "../../components/AccountProfile";
import { downloadWord, downloadExcel } from "../../components/FormExports";
import { classes } from "../../data/school";
import useClassData from "../../siniflarim/[classId]/useClassData";
import curriculum from "../../sinavlar/meb-turkce-katalog.json";
import usePreparationPreference from "../../sinavlar/usePreparationPreference";
import { validScope, type PlanScope } from "../../planlama/plan-scope";
import { validAnnualPlanIndex } from "../../planlama/tum-yil/annual-panel-model";

type AnnualArchive = { version: 1; plans: { fileId: string; title: string; grade: number; year: string }[] };
import { maarifThemePacks } from "./catalog";

type ThemeFileEntry = {
  index: number;
  title: string;
  format: "docx" | "xlsx";
  group: "student" | "teacher" | "example" | "excel";
};

type OpenedDoc = {
  title: string;
  format: "docx" | "xlsx";
  html: string;
};

const GROUP_LABELS: Record<ThemeFileEntry["group"], string> = {
  student: "Öğrenci Çalışma Kâğıtları",
  teacher: "Öğretmen Formları",
  excel: "Değerlendirme ve Takip (Excel)",
  example: "Örnek Doldurulmuş Evraklar",
};

function centerTopHeaderLines(html: string): string {
  // Mammoth drops Word paragraph centering; center the standard document header lines at the top.
  let seen = 0;
  return html.replace(/<p(\s[^>]*)?>([\s\S]*?)<\/p>/gi, (full, attrs = "", inner: string) => {
    if (seen >= 5) return full;
    const text = inner.replace(/<[^>]+>/g, "").replace(/&nbsp;/gi, " ").trim();
    if (!text) return full;
    const isHeaderLine =
      /EĞİTİM ÖĞRETİM YILI/i.test(text) ||
      /ORTAOKULU|İLKOKULU|LİSESİ|OKULU/i.test(text) ||
      /Sınıf\s+Türkçe/i.test(text) ||
      (seen > 0 && seen <= 4 && text.length <= 90 && !/[.!?]$/.test(text) && !/Adı\s+soyadı|Yönerge|Amaç|Süre|Soru\s+\d/i.test(text));
    if (!isHeaderLine) {
      seen = 99;
      return full;
    }
    seen++;
    if (/text-align/i.test(attrs)) return full;
    return `<p${attrs} style="text-align:center">${inner}</p>`;
  });
}

function applyProfileToHtml(
  rawHtml: string,
  schoolName: string,
  academicYear: string,
  student?: { name: string; className: string; no: string } | null
) {
  let out = rawHtml;
  if (schoolName.trim()) {
    out = out.replace(/KARACAİLYAS ORTAOKULU/gi, schoolName.trim().toLocaleUpperCase("tr-TR"));
  }
  if (academicYear.trim()) {
    out = out.replace(/2026[–—-]2027/g, academicYear.trim());
  }
  if (student) {
    out = out.replace(/Adı soyadı\s*_+/gi, `Adı soyadı: ${student.name}`);
    out = out.replace(/Şube\s*_+/gi, `Şube: ${student.className}`);
    out = out.replace(/Numara\s*_+/gi, `Numara: ${student.no}`);
  }
  return centerTopHeaderLines(out);
}

function buildPrintableDocument(title: string, bodyHtml: string, landscape = false) {
  return `<!doctype html><html lang="tr"><head><meta charset="utf-8"><title>${title}</title><style>
@page{size:A4 ${landscape ? "landscape" : "portrait"};margin:14mm}
body{font-family:'Times New Roman',Arial,sans-serif;font-size:11pt;color:#0f172a;line-height:1.45;padding:18px;background:#fff}
h1,h2{color:#0f172a;margin:8px 0 4px;text-align:center}
h3{color:#0f172a;margin:10px 0 6px}
table{width:100%;border-collapse:collapse;margin:10px 0;font-size:9.5pt}
td,th{border:1px solid #475569;padding:5px 7px;vertical-align:top;text-align:justify}
th{background:#f1f5f9;font-weight:700;text-align:center}
img{max-width:100%;height:auto;border-radius:6px;margin:8px 0}
p,li{margin:5px 0;text-align:justify}
@media print{body{padding:0}}
</style></head><body class="formal-document">${bodyHtml}</body></html>`;
}

export default function MaarifTemaDosyalariPage() {
  const profile = useAccountProfile();
  const [activeId, setActiveId] = useState(maarifThemePacks[0].id);
  const [files, setFiles] = useState<ThemeFileEntry[]>([]);
  const [loadingList, setLoadingList] = useState(false);
  const [loadingDoc, setLoadingDoc] = useState(false);
  const [opened, setOpened] = useState<OpenedDoc | null>(null);
  const [activeGroup, setActiveGroup] = useState<"all" | ThemeFileEntry["group"]>("student");
  const [query, setQuery] = useState("");
  const [error, setError] = useState("");
  const [classId, setClassId] = useState(classes[0].id);
  const [studentId, setStudentId] = useState("");
  const [targetGrade, setTargetGrade] = useState("5");
  const [targetThemeNo, setTargetThemeNo] = useState("4");
  const [targetThemeName, setTargetThemeName] = useState("");
  const [selectedOutcomes, setSelectedOutcomes] = useState<string[]>([]);
  const [outcomeQuery, setOutcomeQuery] = useState("");
  const [annualPlanId, setAnnualPlanId] = useState("");
  const editorRef = useRef<HTMLDivElement>(null);
  const classData = useClassData(classId);

  const annualIndex = usePreparationPreference<AnnualArchive>("annual-turkish-plans-v1");
  const gradeAnnualPlans = validAnnualPlanIndex(annualIndex.value)
    ? annualIndex.value.plans.filter((p) => p.grade === Number(targetGrade))
    : [];
  const activePlanId = annualPlanId || gradeAnnualPlans[0]?.fileId || "";
  const annualScopePref = usePreparationPreference<PlanScope>(
    activePlanId ? `annual-plan-content-v1:${activePlanId}` : null
  );
  const annualScope =
    validScope(annualScopePref.value) && annualScopePref.value.fileId === activePlanId
      ? annualScopePref.value
      : null;

  const gradeOutcomes = curriculum.outcomes.filter((o) => o.grade === Number(targetGrade));
  const visibleOutcomes = gradeOutcomes.filter((o) => {
    const t = outcomeQuery.trim().toLocaleLowerCase("tr-TR");
    return !t || `${o.code} ${o.title}`.toLocaleLowerCase("tr-TR").includes(t);
  });

  const active = maarifThemePacks.find((p) => p.id === activeId) ?? maarifThemePacks[0];

  useEffect(() => {
    let alive = true;
    setLoadingList(true);
    setError("");
    setOpened(null);
    fetch(`/api/maarif-tema-dosya?theme=${activeId}`, { cache: "no-store" })
      .then((r) => r.json())
      .then((data) => {
        if (!alive) return;
        if (data.error) throw new Error(data.error);
        setFiles(data.files || []);
      })
      .catch((e) => {
        if (alive) setError(e instanceof Error ? e.message : "Tema listesi açılamadı.");
      })
      .finally(() => {
        if (alive) setLoadingList(false);
      });
    return () => {
      alive = false;
    };
  }, [activeId]);

  async function openDocument(entry: ThemeFileEntry) {
    setLoadingDoc(true);
    setError("");
    try {
      const r = await fetch(`/api/maarif-tema-dosya?theme=${activeId}&index=${entry.index}`, {
        cache: "no-store",
      });
      const data = await r.json();
      if (!r.ok || data.error) throw new Error(data.error || "Belge açılamadı.");
      const selectedStudent = classData.students.find((s) => s.id === studentId);
      const selectedClass = classes.find((c) => c.id === classId);
      const html = applyProfileToHtml(
        data.html,
        profile.schoolName,
        profile.academicYear,
        selectedStudent && selectedClass
          ? {
              name: `${selectedStudent.first_name} ${selectedStudent.last_name}`,
              className: selectedClass.name,
              no: String(selectedStudent.student_no),
            }
          : null
      );
      setOpened({ title: data.title, format: data.format, html });
    } catch (e) {
      setError(e instanceof Error ? e.message : "Belge açılamadı.");
    } finally {
      setLoadingDoc(false);
    }
  }

  function applyNewTheme() {
    if (!opened || !targetThemeName.trim()) return;
    const baseHtml = editorRef.current?.innerHTML ?? opened.html;
    const nextLabel = `${targetThemeNo}. Tema ${targetThemeName.trim()}`;
    let adaptedHtml = baseHtml
      .replace(/5\.\s*Sınıf\s+Türkçe/gi, `${targetGrade}. Sınıf Türkçe`)
      .replace(/1\.\s*Tema\s+Oyun Dünyası/gi, nextLabel)
      .replace(/2\.\s*Tema\s+Atatürk['’]ü Tanımak/gi, nextLabel)
      .replace(/3\.\s*Tema\s+Duygularımı Tanıyorum/gi, nextLabel)
      .replace(/Oyun Dünyası/gi, targetThemeName.trim())
      .replace(/Atatürk['’]ü Tanımak/gi, targetThemeName.trim())
      .replace(/Duygularımı Tanıyorum/gi, targetThemeName.trim());

    if (selectedOutcomes.length > 0) {
      const rows = selectedOutcomes
        .map((code) => gradeOutcomes.find((o) => o.code === code))
        .filter((o): o is (typeof gradeOutcomes)[number] => Boolean(o))
        .map((o) => `<tr><td><strong>${o.code}</strong></td><td>${o.title}</td></tr>`)
        .join("");
      const block = `<div data-theme-outcomes="1" style="margin-top:14px"><h3>İlişkili Öğrenme Çıktıları (${targetGrade}. Sınıf · ${nextLabel})</h3><table><thead><tr><th>Kod</th><th>Öğrenme Çıktısı</th></tr></thead><tbody>${rows}</tbody></table></div>`;
      adaptedHtml = adaptedHtml.replace(/<div data-theme-outcomes="1"[\s\S]*?<\/div>/gi, "") + block;
    }

    setOpened({
      ...opened,
      title: `${targetGrade}. Sınıf - ${nextLabel} - ${opened.title}`,
      html: adaptedHtml,
    });
  }

  function currentEditorHtml() {
    const inner = editorRef.current?.innerHTML ?? opened?.html ?? "";
    return buildPrintableDocument(opened?.title || "Maarif Belgesi", inner, opened?.format === "xlsx");
  }

  function handlePrint() {
    const win = window.open("", "_blank", "width=960,height=800");
    if (!win) {
      setError("Yazdırma penceresi engellendi; tarayıcı iznini kontrol edin.");
      return;
    }
    win.document.open();
    win.document.write(currentEditorHtml());
    win.document.close();
    win.focus();
    setTimeout(() => win.print(), 250);
  }

  const q = query.trim().toLocaleLowerCase("tr-TR");
  const groups: Array<ThemeFileEntry["group"]> = ["student", "teacher", "excel", "example"];

  return (
    <main className="mx-auto max-w-6xl space-y-5 p-5 md:p-8">
      <PageHeader
        title="5. Sınıf Türkçe Tema Şablonları"
        icon="folder"
        description="Herhangi bir çalışma kâğıdına veya öğretmen formuna tıklayıp uygulama içinde düzenle; okul ve öğrenci bilgilerini otomatik doldur, Word / Excel / PDF olarak al."
        actions={
          opened ? (
            <button
              type="button"
              className="ui-button ui-button-secondary"
              onClick={() => setOpened(null)}
            >
              ← Tema listesine dön
            </button>
          ) : (
            <ReturnLink fallbackHref="/maarif" className="ui-button ui-button-secondary">
              ← Maarif Modeli&apos;ne dön
            </ReturnLink>
          )
        }
      />

      {error && (
        <p role="alert" className="rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700">
          {error}
        </p>
      )}

      {!opened ? (
        <>
          <section className="grid gap-3 sm:grid-cols-3" aria-label="Tema seçimi">
            {maarifThemePacks.map((pack) => {
              const selected = pack.id === active.id;
              return (
                <button
                  key={pack.id}
                  type="button"
                  onClick={() => setActiveId(pack.id)}
                  className={`ui-menu-option ${selected ? "is-active" : ""}`}
                >
                  <span className="ui-menu-icon" style={iconTone("maarif")}>
                    <AppIcon name="folder" />
                  </span>
                  <span className="ui-menu-copy">
                    <span className="ui-menu-title">{pack.title}</span>
                    <span className="ui-menu-description">{pack.fileCount} düzenlenebilir şablon</span>
                  </span>
                </button>
              );
            })}
          </section>

          <section className="ui-panel space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-3">
              <div>
                <h2 className="text-lg font-bold text-slate-900">{active.title}</h2>
                <p className="text-sm text-slate-500">
                  Bir şablon seç; okul adı ({profile.schoolName}) ve öğretim yılı ({profile.academicYear}) otomatik eklenir.
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <select
                  aria-label="Sınıf seçimi"
                  value={classId}
                  onChange={(e) => {
                    setClassId(e.target.value);
                    setStudentId("");
                  }}
                  className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs"
                >
                  {classes.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name}
                    </option>
                  ))}
                </select>
                <select
                  aria-label="Öğrenci seçimi"
                  value={studentId}
                  onChange={(e) => setStudentId(e.target.value)}
                  className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs"
                >
                  <option value="">Öğrenci seç (isteğe bağlı)</option>
                  {classData.students.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.student_no} · {s.first_name} {s.last_name}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="flex items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2">
              <AppIcon name="search" className="h-4 w-4 text-slate-400" />
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Şablon ara… (ör. performans, ön değerlendirme, yansıtma, destekleme)"
                className="w-full bg-transparent text-sm text-slate-800 outline-none"
              />
            </div>

            {loadingList || loadingDoc ? (
              <p className="py-6 text-center text-sm text-slate-500">Şablonlar hazırlanıyor…</p>
            ) : (
              <div className="space-y-4">
                <div className="ui-menu-tabs" role="tablist" aria-label="Şablon grupları">
                  {groups.map((groupKey) => {
                    const count = files.filter(
                      (f) => f.group === groupKey && (!q || f.title.toLocaleLowerCase("tr-TR").includes(q))
                    ).length;
                    return (
                      <button
                        key={groupKey}
                        type="button"
                        role="tab"
                        aria-selected={activeGroup === groupKey}
                        className={`ui-menu-tab${activeGroup === groupKey ? " is-active" : ""}`}
                        onClick={() => setActiveGroup(groupKey)}
                      >
                        <span>{GROUP_LABELS[groupKey]}</span>
                        <span className="ui-menu-tab-count">{count}</span>
                      </button>
                    );
                  })}
                  <button
                    type="button"
                    role="tab"
                    aria-selected={activeGroup === "all"}
                    className={`ui-menu-tab${activeGroup === "all" ? " is-active" : ""}`}
                    onClick={() => setActiveGroup("all")}
                  >
                    <span>Tümü</span>
                    <span className="ui-menu-tab-count">
                      {files.filter((f) => !q || f.title.toLocaleLowerCase("tr-TR").includes(q)).length}
                    </span>
                  </button>
                </div>
                {groups
                  .filter((groupKey) => q || activeGroup === "all" || activeGroup === groupKey)
                  .map((groupKey) => {
                  const list = files.filter(
                    (f) => f.group === groupKey && (!q || f.title.toLocaleLowerCase("tr-TR").includes(q))
                  );
                  if (!list.length) return null;
                  return (
                    <div key={groupKey} className="rounded-xl border border-slate-200 bg-slate-50/60 p-4">
                      <h3 className="mb-3 text-sm font-bold text-slate-800">
                        {GROUP_LABELS[groupKey]} ({list.length})
                      </h3>
                      <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
                        {list.map((entry) => (
                          <button
                            key={entry.index}
                            type="button"
                            onClick={() => void openDocument(entry)}
                            className="flex items-center gap-2.5 rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-left text-xs font-medium text-slate-800 transition hover:border-indigo-400 hover:bg-indigo-50"
                          >
                            <span
                              className="grid h-7 w-7 shrink-0 place-items-center rounded-lg"
                              style={iconTone(entry.format === "xlsx" ? "chart" : "documents")}
                            >
                              <AppIcon name={entry.format === "xlsx" ? "chart" : "documents"} className="h-4 w-4" />
                            </span>
                            <span className="min-w-0 flex-1 leading-snug">{entry.title}</span>
                          </button>
                        ))}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </section>
        </>
      ) : (
        <section className="ui-panel space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-3">
            <div>
              <h2 className="text-lg font-bold text-slate-900">{opened.title}</h2>
              <p className="text-xs text-slate-500">
                Aşağıdaki belgede herhangi bir metne tıklayıp doğrudan düzenleyebilirsin.
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              {opened.format === "docx" ? (
                <button
                  type="button"
                  className="ui-button ui-button-primary"
                  onClick={() => downloadWord(currentEditorHtml(), `${opened.title}.docx`, false)}
                >
                  Word (.docx) indir
                </button>
              ) : (
                <button
                  type="button"
                  className="ui-button ui-button-primary"
                  onClick={() => downloadExcel(currentEditorHtml(), `${opened.title}.xlsx`)}
                >
                  Excel (.xlsx) indir
                </button>
              )}
              <button type="button" className="ui-button ui-button-secondary" onClick={handlePrint}>
                PDF / Yazdır
              </button>
            </div>
          </div>

          <div className="space-y-3 rounded-xl border border-indigo-100 bg-indigo-50/70 p-4">
            <div className="flex flex-wrap items-end gap-2">
              <label className="text-xs font-semibold text-indigo-900">
                Sınıf düzeyi
                <select
                  value={targetGrade}
                  onChange={(e) => {
                    setTargetGrade(e.target.value);
                    setSelectedOutcomes([]);
                  }}
                  className="mt-1 block rounded-lg border border-indigo-200 bg-white px-2.5 py-1.5 text-sm font-normal text-slate-800"
                >
                  {[5, 6, 7, 8].map((g) => (
                    <option key={g} value={String(g)}>
                      {g}. Sınıf
                    </option>
                  ))}
                </select>
              </label>
              <label className="text-xs font-semibold text-indigo-900">
                Hedef tema no
                <select
                  value={targetThemeNo}
                  onChange={(e) => setTargetThemeNo(e.target.value)}
                  className="mt-1 block rounded-lg border border-indigo-200 bg-white px-2.5 py-1.5 text-sm font-normal text-slate-800"
                >
                  {[1, 2, 3, 4, 5, 6, 7, 8].map((n) => (
                    <option key={n} value={String(n)}>
                      {n}. Tema
                    </option>
                  ))}
                </select>
              </label>
              <label className="min-w-52 flex-1 text-xs font-semibold text-indigo-900">
                Yeni tema adı
                <input
                  type="text"
                  value={targetThemeName}
                  onChange={(e) => setTargetThemeName(e.target.value)}
                  placeholder="Örn: Doğa ve Evren, İletişim, Millî Kültürümüz…"
                  className="mt-1 block w-full rounded-lg border border-indigo-200 bg-white px-3 py-1.5 text-sm font-normal text-slate-800"
                />
              </label>
              <button
                type="button"
                disabled={!targetThemeName.trim()}
                onClick={applyNewTheme}
                className="ui-button ui-button-primary"
              >
                Temaya ve çıktılara uyarla
              </button>
            </div>

            {annualScope && annualScope.themes.length > 0 && (
              <div className="flex flex-wrap items-end gap-2 rounded-lg border border-emerald-200 bg-emerald-50/70 p-2.5">
                <label className="min-w-52 flex-1 text-xs font-semibold text-emerald-900">
                  Yıllık plandan tema ve çıktı çek ({targetGrade}. sınıf)
                  <select
                    value=""
                    onChange={(e) => {
                      const theme = annualScope.themes.find((t) => t.id === e.target.value);
                      if (!theme) return;
                      const numMatch = theme.title.match(/(\d+)\.\s*tema/i);
                      if (numMatch) setTargetThemeNo(numMatch[1]);
                      setTargetThemeName(theme.title.replace(/^\d+\.\s*tema\s*[:–-]?\s*/i, "").trim() || theme.title);
                      setSelectedOutcomes([...new Set(theme.outcomes || [])]);
                    }}
                    className="mt-1 block w-full rounded-lg border border-emerald-200 bg-white px-2.5 py-1.5 text-xs font-normal text-slate-800"
                  >
                    <option value="">— Yüklenen yıllık plandan tema seç (çıktılar otomatik dolar) —</option>
                    {annualScope.themes.map((t) => (
                      <option key={t.id} value={t.id}>
                        {t.title} ({t.outcomes?.length || 0} çıktı)
                      </option>
                    ))}
                  </select>
                </label>
                {gradeAnnualPlans.length > 1 && (
                  <select
                    aria-label="Yıllık plan seç"
                    value={activePlanId}
                    onChange={(e) => setAnnualPlanId(e.target.value)}
                    className="rounded-lg border border-emerald-200 bg-white px-2 py-1.5 text-xs text-slate-700"
                  >
                    {gradeAnnualPlans.map((p) => (
                      <option key={p.fileId} value={p.fileId}>
                        {p.title}
                      </option>
                    ))}
                  </select>
                )}
              </div>
            )}

            <details className="rounded-lg border border-indigo-200 bg-white p-3">
              <summary className="cursor-pointer text-xs font-semibold text-indigo-900">
                {targetGrade}. sınıf öğrenme çıktılarını seç ({selectedOutcomes.length} seçili)
              </summary>
              <input
                type="search"
                value={outcomeQuery}
                onChange={(e) => setOutcomeQuery(e.target.value)}
                placeholder="Çıktı kodu veya konu ara…"
                className="mt-2 mb-2 w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs outline-none"
              />
              <div className="grid max-h-52 gap-1.5 overflow-y-auto sm:grid-cols-2">
                {visibleOutcomes.map((o) => {
                  const checked = selectedOutcomes.includes(o.code);
                  return (
                    <label key={o.code} className="flex items-start gap-2 rounded-md border border-slate-100 p-1.5 text-xs hover:bg-indigo-50">
                      <input
                        type="checkbox"
                        checked={checked}
                        onChange={(e) =>
                          setSelectedOutcomes((prev) =>
                            e.target.checked ? [...prev, o.code] : prev.filter((c) => c !== o.code)
                          )
                        }
                      />
                      <span>
                        <strong>{o.code}</strong> — {o.title}
                      </span>
                    </label>
                  );
                })}
              </div>
            </details>
          </div>

          <div
            ref={editorRef}
            contentEditable
            suppressContentEditableWarning
            className="mx-auto max-w-4xl overflow-x-auto rounded-xl border border-slate-300 bg-white p-8 font-serif text-sm leading-relaxed text-slate-900 shadow-sm outline-none focus:border-indigo-400 [&_h1]:mb-2 [&_h1]:text-center [&_h1]:text-xl [&_h1]:font-bold [&_h2]:mb-2 [&_h2]:text-center [&_h2]:text-lg [&_h2]:font-bold [&_h3]:mb-1 [&_h3]:font-bold [&_img]:mx-auto [&_img]:my-3 [&_img]:max-w-full [&_li]:my-1 [&_li]:text-justify [&_p]:my-1.5 [&_p]:text-justify [&_table]:my-3 [&_table]:w-full [&_table]:border-collapse [&_td]:border [&_td]:border-slate-400 [&_td]:p-2 [&_td]:text-justify [&_th]:border [&_th]:border-slate-400 [&_th]:bg-slate-100 [&_th]:p-2 [&_th]:text-center"
            dangerouslySetInnerHTML={{ __html: opened.html }}
          />
        </section>
      )}
    </main>
  );
}
