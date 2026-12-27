"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useParams } from "next/navigation";
import * as XLSX from "xlsx";
import PageHeader from "../../../components/PageHeader";
import ReturnLink from "../../../components/ReturnLink";
import OriginLink from "../../../components/OriginLink";
import { useAccountProfile } from "../../../components/AccountProfile";
import { classes, teacher } from "../../../data/school";
import useClassData from "../../../siniflarim/[classId]/useClassData";
import useSavedExams from "../../../sinavlar/useSavedExams";
import useAccountPreference from "../../../sinavlar/useAccountPreference";
import { downloadWord } from "../../../components/FormExports";
import {
  DOSSIER_DOCS,
  dossierCategories,
  type DossierContext,
  type DossierPlanSummary,
} from "../dossier-builder";

type PlanArchive = { version: 1; plans: DossierPlanSummary[] };
type ArchiveFile = { id: string; name?: string; category?: string };
type CustomDocsMap = Record<string, string>;

function extractBody(html: string): string {
  const match = html.match(/<body[^>]*>([\s\S]*?)<\/body>/i);
  return match ? match[1] : html;
}

export default function DossierDocEditorPage() {
  const { docId } = useParams<{ docId: string }>();
  const doc = DOSSIER_DOCS.find((d) => d.id === docId);

  const profile = useAccountProfile();
  const [guidanceClassId, setGuidanceClassId] = useState(teacher.guidanceClassId || classes[0]?.id || "5-a");
  const [district, setDistrict] = useState(profile.district || "");
  const [province, setProvince] = useState(profile.province || "");
  const [date, setDate] = useState(() => new Date().toLocaleDateString("tr-TR"));
  const [archiveCounts, setArchiveCounts] = useState({ exam: 0, plan: 0, reading: 0, document: 0 });
  const [allClassCounts, setAllClassCounts] = useState<Record<string, number>>({});
  const [message, setMessage] = useState("");
  const [excelSheets, setExcelSheets] = useState<Record<string, string[][]>>({});
  const [activeSheet, setActiveSheet] = useState("");
  const editorRef = useRef<HTMLDivElement>(null);

  const savedDocsPref = useAccountPreference<CustomDocsMap>("dossier-custom-docs-v1");
  const guidanceRoster = useClassData(guidanceClassId);
  const exams = useSavedExams();
  const planPref = useAccountPreference<PlanArchive>("annual-turkish-plans-v1");

  useEffect(() => {
    if (profile.district) setDistrict((prev) => prev || profile.district || "");
    if (profile.province) setProvince((prev) => prev || profile.province || "");
  }, [profile.district, profile.province]);

  useEffect(() => {
    let alive = true;
    void fetch("/api/hesap-dosya", { cache: "no-store" })
      .then((r) => (r.ok ? r.json() : { files: [] }))
      .then((data: { files?: ArchiveFile[] }) => {
        if (!alive) return;
        const list = data.files || [];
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
    return () => {
      alive = false;
    };
  }, []);

  useEffect(() => {
    let alive = true;
    void Promise.all(
      classes.map(async (c) => {
        try {
          const res = await fetch(`/api/eokul-ogrenciler?classId=${encodeURIComponent(c.id)}`, { cache: "no-store" });
          if (!res.ok) return [c.id, 0] as const;
          const data = (await res.json()) as { students?: unknown[] };
          return [c.id, Array.isArray(data.students) ? data.students.length : 0] as const;
        } catch {
          return [c.id, 0] as const;
        }
      }),
    ).then((pairs) => {
      if (alive) setAllClassCounts(Object.fromEntries(pairs));
    });
    return () => {
      alive = false;
    };
  }, []);

  const context: DossierContext = useMemo(() => {
    const selectedClass = classes.find((c) => c.id === guidanceClassId) || classes[0];
    const plans = Array.isArray(planPref.value?.plans) ? planPref.value.plans : [];
    return {
      schoolName: profile.schoolName,
      schoolEmblem: profile.schoolEmblem,
      teacherName: profile.teacherName,
      principalName: profile.principalName || "",
      branch: profile.branch,
      academicYear: profile.academicYear,
      district: district.trim(),
      province: province.trim(),
      date: date.trim() || new Date().toLocaleDateString("tr-TR"),
      guidanceClassName: selectedClass?.name || "5/A",
      guidanceClassId,
      guidanceStudents: guidanceRoster.students.map((s) => ({
        student_no: s.student_no,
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
    };
  }, [profile, district, province, date, guidanceClassId, guidanceRoster.students, allClassCounts, planPref.value, exams.exams.length, archiveCounts]);

  useEffect(() => {
    if (!doc || doc.format !== "xlsx" || !doc.buildXlsx) return;
    const bytes = doc.buildXlsx(context);
    const wb = XLSX.read(bytes, { type: "array" });
    const map: Record<string, string[][]> = {};
    for (const name of wb.SheetNames) {
      const rows = XLSX.utils.sheet_to_json<unknown[]>(wb.Sheets[name], { header: 1, defval: "" });
      map[name] = rows.map((r) => r.map((v) => String(v ?? "")));
    }
    setExcelSheets(map);
    setActiveSheet((prev) => (prev && wb.SheetNames.includes(prev) ? prev : wb.SheetNames[0] || ""));
  }, [doc, context]);

  if (!doc) {
    return (
      <main className="mx-auto max-w-4xl space-y-4 p-6">
        <PageHeader title="Belge bulunamadı" icon="documents" actions={<ReturnLink fallbackHref="/maarif/denetim-dosyasi" className="ui-button ui-button-secondary">← Denetim Dosyası</ReturnLink>} />
        <p className="text-sm text-slate-600">İstenen dosya kimliği sistemde bulunamadı.</p>
      </main>
    );
  }

  const siblings = DOSSIER_DOCS.filter((d) => d.category === doc.category);
  const idx = siblings.findIndex((d) => d.id === doc.id);
  const prevDoc = idx > 0 ? siblings[idx - 1] : null;
  const nextDoc = idx >= 0 && idx < siblings.length - 1 ? siblings[idx + 1] : null;
  const savedMap: CustomDocsMap = savedDocsPref.value && typeof savedDocsPref.value === "object" ? savedDocsPref.value : {};
  const savedBody = savedMap[doc.id];

  function currentWordHtml(): string {
    const body = editorRef.current?.innerHTML ?? savedBody ?? extractBody(doc!.buildHtml!(context));
    return doc!.buildHtml!(context).replace(/<body[^>]*>[\s\S]*?<\/body>/i, `<body class="formal-document">${body}</body>`);
  }

  async function saveWord() {
    if (!doc || !editorRef.current) return;
    const html = editorRef.current.innerHTML;
    const next = { ...savedMap, [doc.id]: html };
    const ok = await savedDocsPref.save(next);
    setMessage(ok ? "Düzenleme yerel veritabanına kaydedildi. ZIP paketine de otomatik dahil edilecek." : "Kaydedilemedi.");
  }

  async function resetWord() {
    if (!doc) return;
    const next = { ...savedMap };
    delete next[doc.id];
    const ok = await savedDocsPref.save(next);
    setMessage(ok ? "Belge varsayılan taslak hâline döndürüldü." : "Sıfırlanamadı.");
  }

  function downloadFile() {
    if (!doc) return;
    if (doc.format === "xlsx") {
      const wb = XLSX.utils.book_new();
      for (const [name, rows] of Object.entries(excelSheets)) {
        XLSX.utils.book_append_sheet(wb, XLSX.utils.aoa_to_sheet(rows), name.slice(0, 31));
      }
      const out = XLSX.write(wb, { bookType: "xlsx", type: "array" }) as ArrayBuffer;
      const url = URL.createObjectURL(new Blob([out], { type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" }));
      const a = document.createElement("a");
      a.href = url;
      a.download = doc.fileName;
      a.click();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
      setMessage(`${doc.fileName} indirildi.`);
      return;
    }
    downloadWord(currentWordHtml(), doc.fileName, Boolean(doc.landscape));
    setMessage(`${doc.fileName} indirildi.`);
  }

  function printDoc() {
    if (!doc || doc.format === "xlsx") return;
    const win = window.open("", "_blank", "width=980,height=760");
    if (!win) {
      setMessage("Yazdırma penceresi tarayıcı tarafından engellendi.");
      return;
    }
    win.document.write(currentWordHtml());
    win.document.close();
    win.focus();
    setTimeout(() => win.print(), 300);
  }

  return (
    <main className="mx-auto max-w-6xl space-y-5 p-4 md:p-6">
      <PageHeader
        title={doc.title}
        icon={doc.format === "xlsx" ? "chart" : "documents"}
        description={`${dossierCategories[doc.category].title} · ${doc.description}`}
        actions={
          <ReturnLink fallbackHref="/maarif/denetim-dosyasi" className="ui-button ui-button-secondary">
            ← Dosya Paketine Dön
          </ReturnLink>
        }
      />

      <section className="ui-panel grid gap-3 sm:grid-cols-4">
        <label className="text-xs font-semibold text-slate-700">
          Rehberlik Sınıfı
          <select
            className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-2.5 py-2 text-sm"
            value={guidanceClassId}
            onChange={(e) => setGuidanceClassId(e.target.value)}
          >
            {classes.map((c) => (
              <option key={c.id} value={c.id}>{c.name}</option>
            ))}
          </select>
        </label>
        <label className="text-xs font-semibold text-slate-700">
          İlçe
          <input
            className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-2.5 py-2 text-sm"
            value={district}
            onChange={(e) => setDistrict(e.target.value)}
          />
        </label>
        <label className="text-xs font-semibold text-slate-700">
          İl
          <input
            className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-2.5 py-2 text-sm"
            value={province}
            onChange={(e) => setProvince(e.target.value)}
          />
        </label>
        <label className="text-xs font-semibold text-slate-700">
          Düzenleme Tarihi
          <input
            className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-2.5 py-2 text-sm"
            value={date}
            onChange={(e) => setDate(e.target.value)}
          />
        </label>
      </section>

      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap gap-2">
          {doc.format !== "xlsx" && (
            <>
              <button type="button" disabled={savedDocsPref.busy} className="ui-button ui-button-primary" onClick={saveWord}>
                {savedDocsPref.busy ? "Kaydediliyor…" : "Değişiklikleri Kaydet"}
              </button>
              {savedBody && (
                <button type="button" disabled={savedDocsPref.busy} className="ui-button ui-button-secondary" onClick={resetWord}>
                  İlk hâline dön
                </button>
              )}
              <button type="button" className="ui-button ui-button-secondary" onClick={printDoc}>
                Yazdır / PDF
              </button>
            </>
          )}
          <button type="button" className="ui-button ui-button-primary" onClick={downloadFile}>
            {doc.format === "xlsx" ? "Excel İndir (.xlsx)" : "Word İndir (.docx)"}
          </button>
        </div>

        <div className="flex gap-2">
          {prevDoc && (
            <OriginLink href={`/maarif/denetim-dosyasi/${prevDoc.id}`} className="ui-button ui-button-secondary text-xs">
              ← Önceki
            </OriginLink>
          )}
          {nextDoc && (
            <OriginLink href={`/maarif/denetim-dosyasi/${nextDoc.id}`} className="ui-button ui-button-secondary text-xs">
              Sonraki →
            </OriginLink>
          )}
        </div>
      </div>

      {message && <p role="status" className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-2 text-sm text-emerald-900">{message}</p>}

      {doc.format === "xlsx" ? (
        <section className="space-y-3 rounded-2xl border border-slate-200 bg-white p-4">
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
          <div className="overflow-auto rounded-xl border border-slate-300">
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
                          className={`w-full min-w-[100px] px-2 py-1.5 text-xs outline-none focus:bg-blue-50 ${ri < 2 ? "bg-slate-50 font-bold" : ""}`}
                        />
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      ) : (
        <div
          key={`${doc.id}:${savedBody ? "saved" : "raw"}`}
          ref={editorRef}
          contentEditable
          suppressContentEditableWarning
          className="mx-auto max-w-[210mm] rounded-xl border border-slate-300 bg-white p-8 font-serif text-[11pt] leading-relaxed text-slate-900 shadow outline-none focus:border-blue-400 [&_h1]:mb-6 [&_h1]:text-center [&_h1]:text-base [&_h1]:font-bold [&_h1]:leading-tight [&_h2]:mb-4 [&_h2]:text-center [&_h2]:text-sm [&_h2]:font-bold [&_h3]:mb-2 [&_h3]:mt-4 [&_h3]:text-sm [&_h3]:font-bold [&_p]:my-2 [&_p]:text-justify [&_.center]:text-center [&_.meta]:text-center [&_.petition-signature]:mt-6 [&_.petition-signature]:flex [&_.petition-signature]:justify-end [&_.petition-signature_div]:w-[46%] [&_.petition-signature_div]:text-center [&_.petition-signature_p]:text-center [&_.petition-signature_p]:leading-tight [&_.signatures]:mt-6 [&_.signatures]:flex [&_.signatures]:items-end [&_.signatures]:justify-between [&_.signatures_div]:w-[46%] [&_.signatures_div]:text-center [&_.signatures_p]:my-1.5 [&_.signatures_p]:text-center [&_.signatures_p]:leading-tight [&_table]:my-3 [&_table]:w-full [&_table]:border-collapse [&_table]:text-xs [&_td]:border [&_td]:border-slate-500 [&_td]:px-2 [&_td]:py-1 [&_th]:border [&_th]:border-slate-500 [&_th]:bg-slate-100 [&_th]:px-2 [&_th]:py-1 [&_th]:text-center"
          dangerouslySetInnerHTML={{
            __html: savedBody ?? extractBody(doc.buildHtml!(context)),
          }}
        />
      )}
    </main>
  );
}
