"use client";

import ReturnLink from "../../../components/ReturnLink";
import { useRef, useState, type ChangeEvent } from "react";
import { useParams, useRouter } from "next/navigation";
import { getClassById } from "../../../data/school";
import { createClient } from "../../../../utils/local-db/client";
import { parseRosterFromText, type ParsedRosterStudent } from "../../../data/smart-roster-parser";

type SheetResult = { name: string; students: ParsedRosterStudent[] };

async function extractPdfLines(file: File): Promise<string> {
  const pdfjs = await import("pdfjs-dist");
  pdfjs.GlobalWorkerOptions.workerSrc = "/pdf.worker.min.mjs";
  const pdf = await pdfjs.getDocument({ data: new Uint8Array(await file.arrayBuffer()) }).promise;
  const allLines: string[] = [];
  for (let p = 1; p <= Math.min(pdf.numPages, 20); p++) {
    const page = await pdf.getPage(p);
    const content = await page.getTextContent();
    const byY = new Map<number, Array<{ x: number; str: string }>>();
    for (const item of content.items as Array<{ str?: string; transform?: number[] }>) {
      if (!item.str || !item.transform) continue;
      const y = Math.round(item.transform[5] / 3) * 3;
      const x = item.transform[4];
      const bucket = byY.get(y) ?? [];
      bucket.push({ x, str: item.str });
      byY.set(y, bucket);
    }
    const sortedYs = [...byY.keys()].sort((a, b) => b - a);
    for (const y of sortedYs) {
      const line = (byY.get(y) ?? [])
        .sort((a, b) => a.x - b.x)
        .map((c) => c.str)
        .join(" ")
        .replace(/\s+/g, " ")
        .trim();
      if (line) allLines.push(line);
    }
  }
  return allLines.join("\n");
}

export default function OgrenciAktarPage() {
  const { classId } = useParams<{ classId: string }>();
  const router = useRouter();
  const currentClass = getClassById(classId);
  const busy = useRef(false);

  const [sheets, setSheets] = useState<SheetResult[]>([]);
  const [selectedSheet, setSelectedSheet] = useState("");
  const [students, setStudents] = useState<ParsedRosterStudent[]>([]);
  const [pasteText, setPasteText] = useState("");
  const [fileName, setFileName] = useState("");
  const [error, setError] = useState("");
  const [reading, setReading] = useState(false);
  const [saving, setSaving] = useState(false);

  async function handleFile(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file || busy.current) return;

    setSheets([]);
    setSelectedSheet("");
    setStudents([]);
    setError("");
    setFileName(file.name);

    const ext = file.name.toLowerCase().split(".").pop() || "";
    if (!["xlsx", "xls", "csv", "txt", "docx", "pdf"].includes(ext)) {
      setError("Desteklenen formatlar: PDF, Word (.docx), Excel (.xlsx/.xls), CSV veya TXT.");
      return;
    }

    busy.current = true;
    setReading(true);
    try {
      let nextSheets: SheetResult[] = [];
      if (ext === "pdf") {
        const text = await extractPdfLines(file);
        nextSheets = [{ name: "PDF Belgesi", students: parseRosterFromText(text) }];
      } else {
        const form = new FormData();
        form.append("file", file);
        const res = await fetch("/api/ogrenci-dosya-oku", { method: "POST", body: form });
        const data = await res.json();
        if (!res.ok || data.error) throw new Error(data.error || "Dosya okunamadı.");
        nextSheets = data.sheets || [];
      }

      if (nextSheets.length === 0) {
        setError("Dosyada okunabilir sayfa veya tablo bulunamadı.");
        return;
      }

      setSheets(nextSheets);
      if (nextSheets.length === 1) {
        setSelectedSheet("0");
        setStudents(nextSheets[0].students);
        if (nextSheets[0].students.length === 0) {
          setError("Dosya okundu ancak öğrenci numarası + ad soyad satırı tespit edilemedi. Aşağıdaki Ctrl+V alanını deneyebilirsin.");
        }
      }
    } catch (e) {
      setError(e instanceof Error ? e.message : "Dosya okunamadı.");
    } finally {
      busy.current = false;
      setReading(false);
    }
  }

  function handleParsePaste() {
    setError("");
    const parsed = parseRosterFromText(pasteText);
    if (parsed.length === 0) {
      setError("Yapıştırılan metinde öğrenci numarası ve ad soyad bulunamadı. Örnek: 124  AHMET YILMAZ");
      return;
    }
    setSheets([{ name: "Yapıştırılan Liste", students: parsed }]);
    setSelectedSheet("0");
    setFileName("e-Okul / Pano");
    setStudents(parsed);
  }

  function handleSheetChange(event: ChangeEvent<HTMLSelectElement>) {
    const value = event.target.value;
    setSelectedSheet(value);
    setError("");
    if (value === "") {
      setStudents([]);
      return;
    }
    const found = sheets[Number(value)];
    setStudents(found ? found.students : []);
  }

  async function handleSave() {
    if (busy.current || students.length === 0 || students.some((s) => s.issues.length > 0)) return;
    busy.current = true;
    setSaving(true);
    setError("");
    try {
      const db = createClient();
      const { error: insertError } = await db.from("students").insert(
        students.map((s) => ({
          class_id: classId,
          student_no: String(s.student_no),
          first_name: s.first_name,
          last_name: s.last_name,
          bep: s.bep ? 1 : 0,
          inclusion: s.inclusion ? 1 : 0,
        }))
      );
      if (insertError) throw new Error(insertError.message || "Kayıt tamamlanamadı.");
      router.push(`/siniflarim/${classId}/ogrenciler/liste`);
      router.refresh();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Öğrenciler kaydedilemedi.");
    } finally {
      busy.current = false;
      setSaving(false);
    }
  }

  const hasIssues = students.some((s) => s.issues.length > 0);

  return (
    <main className="mx-auto max-w-5xl space-y-5 p-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">
            Öğrenci Listesi Aktar — {currentClass?.name || classId.toUpperCase()}
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            PDF, Word (.docx), Excel (.xlsx/.xls), CSV, TXT yükle veya doğrudan e-Okul&apos;dan kopyalayıp yapıştır.
          </p>
        </div>
        <ReturnLink fallbackHref={`/siniflarim/${classId}`} className="ui-button ui-button-secondary">
          ← Sınıfa dön
        </ReturnLink>
      </div>

      <section className="ui-panel space-y-3">
        <h2 className="text-base font-bold text-slate-800">1. Dosyadan yükle (PDF / Word / Excel / CSV / TXT)</h2>
        <input
          type="file"
          accept=".pdf,.docx,.xlsx,.xls,.csv,.txt"
          disabled={reading || saving}
          onChange={handleFile}
          className="block w-full rounded-xl border border-slate-200 bg-slate-50 p-3 text-sm"
        />
        {reading && <p className="text-sm text-indigo-700">Dosya okunuyor…</p>}
        {sheets.length > 1 && (
          <label className="block text-sm font-medium">
            Sayfa seç ({fileName})
            <select
              value={selectedSheet}
              onChange={handleSheetChange}
              className="mt-1 block w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm"
            >
              <option value="">Sayfa seçin</option>
              {sheets.map((s, i) => (
                <option key={s.name} value={String(i)}>
                  {s.name} ({s.students.length} öğrenci)
                </option>
              ))}
            </select>
          </label>
        )}
      </section>

      <section className="ui-panel space-y-3">
        <h2 className="text-base font-bold text-slate-800">2. veya e-Okul / Excel&apos;den yapıştır (Ctrl+V)</h2>
        <textarea
          rows={5}
          value={pasteText}
          onChange={(e) => setPasteText(e.target.value)}
          placeholder={"124  AHMET YILMAZ\n128  AYŞE DEMİR\n135  MEHMET ALİ KAYA"}
          className="w-full rounded-xl border border-slate-200 bg-slate-50 p-3 text-sm"
        />
        <button
          type="button"
          disabled={!pasteText.trim() || reading || saving}
          onClick={handleParsePaste}
          className="ui-button ui-button-secondary"
        >
          Yapıştırılan listeyi çözümle
        </button>
      </section>

      {error && (
        <p role="alert" className="rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700">
          {error}
        </p>
      )}

      {students.length > 0 && (
        <section className="ui-panel space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-lg font-bold text-slate-900">
              Önizleme ({students.length} öğrenci · {fileName})
            </h2>
            <button
              type="button"
              disabled={saving || hasIssues}
              onClick={() => void handleSave()}
              className="ui-button ui-button-primary"
            >
              {saving ? "Kaydediliyor…" : `${students.length} öğrenciyi kaydet`}
            </button>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-sm">
              <thead>
                <tr className="border-b bg-slate-50 text-left">
                  <th className="p-2">No</th>
                  <th className="p-2">Ad</th>
                  <th className="p-2">Soyad</th>
                  <th className="p-2">Durum</th>
                </tr>
              </thead>
              <tbody>
                {students.map((s, idx) => (
                  <tr key={`${s.student_no}-${idx}`} className="border-b">
                    <td className="p-2 font-semibold">{s.student_no || "—"}</td>
                    <td className="p-2">{s.first_name || "—"}</td>
                    <td className="p-2">{s.last_name || "—"}</td>
                    <td className="p-2 text-xs">
                      {s.issues.length > 0 ? (
                        <span className="text-red-700">{s.issues.join(", ")}</span>
                      ) : (
                        <span className="text-emerald-700">Hazır</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}
    </main>
  );
}
