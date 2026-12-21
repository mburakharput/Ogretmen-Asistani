"use client";

import useAccountPreference from "./useAccountPreference";
import {printPreferenceKey,printedGroup} from "./print-preferences";
import {useEditExitGuard} from "./edit-exit-guard";
import { useEffect, useMemo, useState, type ReactNode } from "react";
import ExamPaper, {
  type PaperLayout,
  type PassagePosition,
} from "./ExamPaper";
import type { Exam, Question, Student } from "./model";
import { writingLast } from "./question-order";
import {useAccountProfile} from "../components/AccountProfile";
import {classes} from "../data/school";
import useAbsentStudents from "../data/useAbsentStudents";
import {splitStudentRoster, sortStudentRoster} from "../data/student-roster";

type Props = {
  exam: Exam;
  school: string;
  className: string;
  students: Student[];
  studentNotice?: ReactNode;
  listeningOptions?: {template:"plain"|"letterhead";personal:boolean;qr:boolean;oneSide:boolean};
};

type GroupName = "A" | "B";

export function groupBQuestions(
  questions: Question[]
): Question[] {
  const groups: Question[][] = [];
  const shared = new Map<string, Question[]>();

  for (const question of questions) {
    const legacy = question.text.match(
      /^Ortak okuma metni:\s*\n([\s\S]+?)\n\s*\n([\s\S]+)$/iu
    );

    const text =
      question.sharedPassage?.text.trim() ||
      legacy?.[1]?.trim();

    if (!text) {
      groups.push([question]);
      continue;
    }

    const key = JSON.stringify([
      question.sharedPassage?.id || "legacy",
      text.replace(/\s+/g, " "),
    ]);

    let group = shared.get(key);

    if (!group) {
      group = [];
      groups.push(group);
      shared.set(key, group);
    }

    group.push(question);
  }

  // Aynı metne bağlı sorular ayrılmadan sıralama değişir.
  return writingLast(
  groups
    .reverse()
    .flatMap((group) => [...group].reverse())
    .map((question) => structuredClone(question))
);
}

export default function ExamPrintFlow({
  exam,
  school,
  className,
  students,
  studentNotice,
  listeningOptions,
}: Props) {
  const [stage, setStage] = useState<
    "blank" | "students" | "personal"
  >(listeningOptions?.personal ? "personal" : "blank");

  const [ab, setAb] = useState(false);
  const [variant, setVariant] = useState<GroupName>("A");
  const [answers, setAnswers] = useState(false);
  const schoolProfile=useAccountProfile();
  const [showQr, setShowQr] = useState(listeningOptions?.qr ?? false);
  const [showLetterhead, setShowLetterhead] = useState(listeningOptions?.template !== "plain");
  const [showEmblem, setShowEmblem] = useState(listeningOptions?.template !== "plain");
  const schoolEmblem = schoolProfile.schoolEmblem || "";
  const listening = !!exam.listening?.text.trim() || (exam.questions.length > 0 && exam.questions.every(q => q.source.startsWith("Dinleme sınavı:")));
  const [singleSide, setSingleSide] = useState(listeningOptions?.oneSide ?? listening);
  const [smartLayout, setSmartLayout] = useState(true);
  const [smartFallbackMessage, setSmartFallbackMessage] = useState("");

  const [position, setPosition] =
    useState<PassagePosition>("above");

  const [lines, setLines] = useState(listening ? 3 : 6);

  const [layout, setLayout] = useState<PaperLayout>({
    columns: 1,
    areas: {},
  });

  const classId = classes.find(item => item.name === className)?.id ||
    students.find(student => student.class_id)?.class_id || "";
  const absence = useAbsentStudents(classId);
  const absentNumbers = classId && absence.ready ? absence.numbers : [];
  const ordered = useMemo(() => splitStudentRoster(students, absentNumbers), [students, absentNumbers]);
  const absentIds = ordered.permanentlyAbsent.map(student => student.id);
  const [excluded, setExcluded] = useState<string[]>([]);

  const [assignments, setAssignments] = useState<
    Record<string, GroupName>
  >({});

  const [loaded, setLoaded] = useState(false);
  const [storageNote, setStorageNote] = useState("");

  const [readyA, setReadyA] = useState(false);
  const [readyB, setReadyB] = useState(false);

  const key = printPreferenceKey(exam);

  const examB = useMemo(
    () => ({
      ...exam,
      questions: groupBQuestions(exam.questions),
    }),
    [exam]
  );

  const preferences=useAccountPreference<{excluded:string[];assignments:Record<string,GroupName>;ab:boolean;position:PassagePosition;lines:number;layout:PaperLayout}>(key);
  const selections={excluded,assignments,ab,position,lines,layout};
  const [baseline,setBaseline]=useState("");
  useEditExitGuard(loaded&&!!baseline&&JSON.stringify(selections)!==baseline,()=>setLoaded(false),"exams");
  useEffect(()=>{if(!preferences.ready)return;const saved=preferences.value;
   const excluded=Array.isArray(saved?.excluded)?saved.excluded.filter(id=>typeof id==="string"):[];
   const assignments=saved?.assignments&&typeof saved.assignments==="object"?Object.fromEntries(Object.entries(saved.assignments).filter(([,g])=>g==="A"||g==="B")) as Record<string,GroupName>:{};
   const ab=saved?.ab===true;const position:PassagePosition=["above","below","side"].includes(saved?.position||"")?saved!.position:"above";const lines=Number.isInteger(saved?.lines)&&saved!.lines>=2&&saved!.lines<=16?saved!.lines:(listening ? 3 : 6);
   const layout:PaperLayout=saved?.layout&&[1,2].includes(saved.layout.columns)&&saved.layout.areas&&typeof saved.layout.areas==="object"?saved.layout:{columns:1,areas:{}};
   // Sürekli devamsızlar varsayılan olarak seçilmez. Elle seçim bu oturumda değiştirilebilir.
   // eslint-disable-next-line react-hooks/set-state-in-effect -- restore per-account print selections and exclusions; localized legacy state synchronization.
   setExcluded([...new Set([...excluded, ...absentIds])]);setAssignments(assignments);setAb(ab);setPosition(position);setLines(lines);setLayout(layout);setBaseline(JSON.stringify({excluded,assignments,ab,position,lines,layout}));setLoaded(true);
  },[preferences.ready, absence.ready, absentNumbers.join("|"), students.length]);
  async function savePreferences(){if(await preferences.save(selections)){setBaseline(JSON.stringify(selections));setStorageNote("Çıktı seçimleri hesabına kaydedildi.");}}


  const groupOf = (student: Student): GroupName => printedGroup(student.id,students,{ab,assignments});

  const selected = sortStudentRoster(students.filter(student => !excluded.includes(student.id)));

  const aStudents = ab
    ? selected.filter(
        (student) => groupOf(student) === "A"
      )
    : selected;

  const bStudents = ab
    ? selected.filter(
        (student) => groupOf(student) === "B"
      )
    : [];

  const [exporting, setExporting] = useState(false);
  const [exportStatus, setExportStatus] = useState("");
  const safePart = (value: string) => value.normalize("NFC").replace(/[\\/:*?"<>|\x00-\x1f]/g, "-").replace(/\s+/g, " ").trim().replace(/\.+$/g, "").slice(0, 90) || "Bilinmeyen";

  async function exportStudentsZip() {
    if (!ready || !selected.length || exporting) return;
    setExporting(true);
    setExportStatus("Öğrenci PDF dosyaları hazırlanıyor...");
    try {
      const [{ toPng }, { jsPDF }, { zipSync, strToU8 }] = await Promise.all([
        import("html-to-image"), import("jspdf"), import("fflate"),
      ]);
      const pagesByStudent = new Map<string, HTMLElement[]>();
      let printIndex = 0;
      for (const groupStudents of [aStudents, bStudents]) {
        if (!groupStudents.length) continue;
        const papers = document.querySelectorAll<HTMLElement>(".exam-flow > .draft-print");
        const printRoot = papers[printIndex++];
        if (!printRoot) throw new Error("Yazdırılacak sayfalar bulunamadı.");
        const copies = Array.from(printRoot.querySelectorAll<HTMLElement>(".draft-copy"));
        if (copies.length !== groupStudents.length) throw new Error("Öğrenci sayfaları henüz tamamlanmadı. Biraz sonra tekrar deneyin.");
        groupStudents.forEach((student, index) => {
          pagesByStudent.set(student.id, Array.from(copies[index].querySelectorAll<HTMLElement>(".draft-paper")));
        });
      }
      const files: Record<string, Uint8Array> = {};
      const usedNames = new Set<string>();
      for (let index = 0; index < selected.length; index++) {
        const student = selected[index];
        const pages = pagesByStudent.get(student.id);
        if (!pages?.length) throw new Error(`${student.student_no} numaralı öğrencinin sayfaları eksik.`);
        const pdf = new jsPDF({ orientation: "portrait", unit: "mm", format: "a4", compress: true });
        for (let pageIndex = 0; pageIndex < pages.length; pageIndex++) {
          if (pageIndex) pdf.addPage();
          // Do not capture the on-screen preview: its scroll/clip container can
          // crop the right side of the A4 sheet in ZIP-exported PDFs.
          // Render a separate full-size copy with the same paper CSS classes.
          const originalPaper = pages[pageIndex];
          const printRoot = originalPaper.closest<HTMLElement>(".draft-print");
          const staging = document.createElement("div");
          staging.className = printRoot?.className || "draft-print";
          staging.style.cssText = "position:absolute;left:-10000px;top:0;width:210mm;max-width:none;margin:0;overflow:visible;pointer-events:none;z-index:-1";
          const paper = originalPaper.cloneNode(true) as HTMLElement;
          paper.style.cssText = "width:210mm;height:297mm;min-width:210mm;max-width:210mm;margin:0;box-shadow:none;overflow:hidden";
          staging.appendChild(paper);
          document.body.appendChild(staging);
          try {
            await document.fonts.ready;
            await Promise.all(Array.from(paper.querySelectorAll("img")).map((img) =>
              img.complete ? Promise.resolve() : new Promise<void>((resolve) => {
                img.addEventListener("load", () => resolve(), { once: true });
                img.addEventListener("error", () => resolve(), { once: true });
              })
            ));
            // A4 at CSS 96 dpi; the generated image is placed on an exact
            // 210 x 297 mm PDF page below.
            const width = Math.round(210 / 25.4 * 96);
            const height = Math.round(297 / 25.4 * 96);
            const png = await toPng(paper, {
              pixelRatio: 300 / 96,
              width,
              height,
              backgroundColor: "#ffffff",
              cacheBust: false,
              style: { width: `${width}px`, height: `${height}px`, margin: "0", boxShadow: "none" },
            });
            pdf.addImage(png, "PNG", 0, 0, 210, 297);
          } finally {
            staging.remove();
          }
        }
        const baseName = safePart(`${student.student_no}-${student.first_name} ${student.last_name}`);
        let filename = `${baseName}.pdf`;
        let duplicate = 2;
        while (usedNames.has(filename.toLocaleLowerCase("tr-TR"))) filename = `${baseName}-${duplicate++}.pdf`;
        usedNames.add(filename.toLocaleLowerCase("tr-TR"));
        files[filename] = new Uint8Array(pdf.output("arraybuffer"));
        setExportStatus(`${index + 1}/${selected.length} öğrenci PDF dosyası hazırlandı.`);
      }
      files["SIRALAMA.txt"] = strToU8(selected.map(s => `${s.student_no} - ${s.first_name} ${s.last_name}`).join("\n"));
      const zipBytes = zipSync(files, { level: 1 });
      const blob = new Blob([Uint8Array.from(zipBytes)], { type: "application/zip" });
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = `${safePart(className)}.zip`;
      document.body.appendChild(link);
      link.click();
      link.remove();
      setTimeout(() => URL.revokeObjectURL(url), 60_000);
      setExportStatus(`${selected.length} öğrenci PDF'si ${className}.zip dosyasına aktarıldı.`);
    } catch (error) {
      setExportStatus(error instanceof Error ? `ZIP aktarılamadı: ${error.message}` : "ZIP aktarılamadı.");
    } finally {
      setExporting(false);
    }
  }

  const personal = stage === "personal";

  const ready = personal
    ? !!selected.length &&
      (!aStudents.length || readyA) &&
      (!bStudents.length || readyB)
    : variant === "B" && ab
      ? readyB
      : readyA;

  const baseReady = readyA && (!ab || readyB);

  function fallbackSmartLayout(message: string) {
    setSmartLayout(false);
    setSmartFallbackMessage(message);
    setReadyA(false);
    setReadyB(false);
  }

  const common = {
    school,
    className,
    passagePosition: position,
    answerLines: lines,
    layout,
    onLayoutChange: setLayout,
    smartLayout,
    singleSide,
    showQr, showLetterhead, showEmblem, schoolEmblem,
    onSmartLayoutFailure: fallbackSmartLayout,
  };

  return (
    <div
      className={`exam-flow ${
        ready ? "" : "exam-flow-invalid"
      }`}
    >
      {stage!=="blank"&&!answers&&<div className="print:hidden">{studentNotice}</div>}

      <section className="exam-ui rounded-2xl border bg-white p-5">
        <h2 className="text-lg font-bold">
          {personal
            ? "3. Öğrenci çıktıları"
            : stage === "students"
              ? "2. Öğrencileri seç"
              : "1. Boş sınav şablonu"}
        </h2>

        <div className="my-3 flex flex-wrap items-center gap-4 rounded-xl border p-3 text-sm print:hidden" aria-label="Sınav kâğıdı üst bilgi seçenekleri">
          <label className="flex items-center gap-2"><input type="checkbox" checked={showLetterhead} onChange={e=>setShowLetterhead(e.target.checked)}/> Okul anteti</label>
          <label className="flex items-center gap-2"><input type="checkbox" checked={showEmblem} onChange={e=>setShowEmblem(e.target.checked)}/> Okul amblemi</label>
          <label className="flex items-center gap-2"><input type="checkbox" checked={showQr} onChange={e=>setShowQr(e.target.checked)}/> QR kodu (isteğe bağlı)</label>
          {schoolEmblem && <span className="text-xs text-slate-500">Amblem Ayarlar&apos;daki okul profilinden alınır.</span>}
        </div>
        {!personal && <label className="my-3 flex items-center gap-2">
          <input
            type="checkbox"
            checked={smartLayout}
            onChange={(event) => {
              setSmartLayout(event.target.checked);
              setSmartFallbackMessage("");
              setReadyA(false);
              setReadyB(false);
            }}
          />
          Akıllı A4 yerleşimi
        </label>}

        {listening && stage === "blank" && <div className="my-3 rounded-xl border border-indigo-200 bg-indigo-50 p-3 text-sm">
          <label className="flex items-center gap-2"><input type="checkbox" checked={singleSide} onChange={e=>{setSingleSide(e.target.checked);setReadyA(false);setReadyB(false);}}/> Dinleme sınavını tek A4 yüzüne sığdır</label>
          <p className="mt-1 text-slate-700">Varsayılan olarak açıktır. Beş sorunun cevap alanları akıllı yerleşimle düzenlenir. Kâğıt önizlemesindeki her soru için satır sayısını ayrıca değiştirebilirsin. Tek yüze sığmayan çıktı yazdırmaya hazır kabul edilmez.</p>
        </div>}
        {smartFallbackMessage && <p role="alert" className="my-3 rounded border border-amber-300 bg-amber-50 p-3 text-sm text-amber-900">{smartFallbackMessage}</p>}

        {stage === "blank" && (
          <>
            <p className="my-3 text-sm text-slate-600">
              Önce tek sınavın sayfa ve cevap alanlarını
              aşağıdan düzenle. Öğrenci bilgileri bu aşamada
              boş kalır.
            </p>

            {!listening && <label className="mr-5">
              <input
                type="checkbox"
                checked={ab}
                onChange={(event) => {
                  setAb(event.target.checked);
                  setVariant("A");
                  setReadyA(false);
                  setReadyB(false);
                }}
              />{" "}
              A/B grupları oluştur
            </label>}

            <label>
              <input
                type="checkbox"
                checked={answers}
                onChange={(event) =>
                  setAnswers(event.target.checked)
                }
              />{" "}
              Cevap anahtarını göster
            </label>

            {ab && (
              <div className="my-3 flex gap-2">
                {(["A", "B"] as const).map((group) => (
                  <button
                    key={group}
                    type="button"
                    onClick={() => setVariant(group)}
                    className={`rounded-lg px-4 py-2 ${
                      variant === group
                        ? "bg-blue-600 text-white"
                        : "bg-slate-100"
                    }`}
                  >
                    {group} grubu
                  </button>
                ))}
              </div>
            )}

            <div className="my-3 flex flex-wrap gap-3">
              <label>
                Metin
                <select
                  value={position}
                  onChange={(event) => {
                    setPosition(
                      event.target.value as PassagePosition
                    );
                    setReadyA(false);
                    setReadyB(false);
                  }}
                  className="ml-2 rounded border p-2"
                >
                  <option value="above">Üstte</option>
                  <option value="below">Altta</option>
                  <option value="side">Yanda</option>
                </select>
              </label>

              <label>
                Cevap satırı
                <input
                  type="number"
                  min={2}
                  max={16}
                  value={lines}
                  onChange={(event) => {
                    setLines(
                      Math.max(
                        2,
                        Math.min(
                          16,
                          Number(event.target.value) || 2
                        )
                      )
                    );
                    setReadyA(false);
                    setReadyB(false);
                  }}
                  className="ml-2 w-16 rounded border p-2"
                />
              </label>
            </div>

            <button
              type="button"
              disabled={!loaded || !baseReady || answers}
              onClick={() => setStage("students")}
              className="rounded-xl bg-emerald-700 px-5 py-3 font-bold text-white disabled:opacity-40"
            >
              Öğrenci bilgilerini doldur →
            </button>

            {ab && (
              <p className="mt-2 text-sm">
                A ve B grubunu ayrı ayrı açıp iki sayfaya
                sığdığını kontrol et. Öğrenci çıktılarında
                aynı sayfa ayarları kullanılır.
              </p>
            )}
          </>
        )}

        {stage === "students" && (
          <>
            <p className="my-3">
              {selected.length} / {students.length} öğrenci seçili.
              Sürekli devamsız öğrenciler başlangıçta seçili değildir; gerekirse aşağıdan ekleyebilirsin.
            </p>

            {!students.length && (
              <p className="text-amber-800">
                Öğrenci listesi boş. Üstteki öğrenci listesini
                yeniden yükle düğmesini kullan.
              </p>
            )}

            <div className="mb-3 flex gap-3">
              <button
                type="button"
                onClick={() => setExcluded(absentIds)}
              >
                Tümünü seç
              </button>

              <button
                type="button"
                onClick={() =>
                  setExcluded(
                    students.map((student) => student.id)
                  )
                }
              >
                Seçimi kaldır
              </button>
            </div>

            <div className="max-h-96 overflow-y-auto rounded-xl border">
              {ordered.regular.map((student) => (
                <div
                  key={student.id}
                  className="flex items-center justify-between gap-3 border-b p-3"
                >
                  <label className="flex items-center gap-3">
                    <input
                      type="checkbox"
                      checked={
                        !excluded.includes(student.id)
                      }
                      onChange={(event) =>
                        setExcluded((current) =>
                          event.target.checked
                            ? current.filter(
                                (id) => id !== student.id
                              )
                            : [
                                ...new Set([
                                  ...current,
                                  student.id,
                                ]),
                              ]
                        )
                      }
                    />

                    {student.student_no}
                    {" · "}
                    {student.first_name} {student.last_name}
                  </label>

                  {ab && (
                    <select
                      aria-label={`${student.student_no} numaralı öğrencinin grubu`}
                      value={groupOf(student)}
                      onChange={(event) =>
                        setAssignments((current) => ({
                          ...current,
                          [student.id]:
                            event.target.value as GroupName,
                        }))
                      }
                      className="rounded border p-2"
                    >
                      <option value="A">A grubu</option>
                      <option value="B">B grubu</option>
                    </select>
                  )}
                </div>
              ))}
            </div>

            {ordered.permanentlyAbsent.length > 0 && (
              <details className="mt-3 rounded-xl border border-amber-200 bg-amber-50/30">
                <summary className="cursor-pointer p-3 font-semibold">
                  Sürekli devamsızlar · {ordered.permanentlyAbsent.length} öğrenci (isteğe bağlı)
                </summary>
                <div className="max-h-72 overflow-y-auto border-t">
              {ordered.permanentlyAbsent.map((student) => (
                <div
                  key={student.id}
                  className="flex items-center justify-between gap-3 border-b p-3 bg-amber-50/30"
                >
                  <label className="flex items-center gap-3">
                    <input
                      type="checkbox"
                      checked={
                        !excluded.includes(student.id)
                      }
                      onChange={(event) =>
                        setExcluded((current) =>
                          event.target.checked
                            ? current.filter(
                                (id) => id !== student.id
                              )
                            : [
                                ...new Set([
                                  ...current,
                                  student.id,
                                ]),
                              ]
                        )
                      }
                    />

                    {student.student_no}
                    {" · "}
                    {student.first_name} {student.last_name}
                  </label>

                  {ab && (
                    <select
                      aria-label={`${student.student_no} numaralı öğrencinin grubu`}
                      value={groupOf(student)}
                      onChange={(event) =>
                        setAssignments((current) => ({
                          ...current,
                          [student.id]:
                            event.target.value as GroupName,
                        }))
                      }
                      className="rounded border p-2"
                    >
                      <option value="A">A grubu</option>
                      <option value="B">B grubu</option>
                    </select>
                  )}
                </div>
              ))}
                </div>
              </details>
            )}

            <div className="mt-4 flex gap-3">
              <button
                type="button"
                onClick={() => setStage("blank")}
                className="rounded-xl border px-4 py-3"
              >
                ← Şablona dön
              </button>

              <button
                type="button"
                disabled={!loaded || !selected.length}
                onClick={() => {
                  setAnswers(false);
                  setReadyA(false);
                  setReadyB(false);
                  setStage("personal");
                }}
                className="rounded-xl bg-blue-600 px-5 py-3 font-bold text-white disabled:opacity-40"
              >
                {selected.length} öğrenci için çıktıları hazırla
              </button>
            </div>
          </>
        )}

        {personal && (
          <>
            <p className="my-3">
              {selected.length} öğrenci
              {" · "}
              {singleSide ? selected.length : selected.length * 2} {singleSide ? "A4 sayfa (tek yüz hedefi)" : "sayfa (ön/arka)"}
              {ab &&
                ` · A: ${aStudents.length}, B: ${bStudents.length}`}
              . Her öğrencinin ön ve arka yüzü art arda gelir.
            </p>

            <div className="flex gap-3">
              <button
                type="button"
                onClick={() => setStage("students")}
                className="rounded-xl border px-4 py-3"
              >
                ← Öğrenci seçimini değiştir
              </button>

              <button
                type="button"
                disabled={!ready}
                onClick={() => window.print()}
                className="rounded-xl bg-emerald-700 px-5 py-3 font-bold text-white disabled:opacity-40"
              >
                <span aria-hidden="true">📄 </span>Tüm öğrencileri tek PDF olarak yazdır
              </button>
              <button
                type="button"
                disabled={!ready || exporting}
                onClick={() => void exportStudentsZip()}
                className="rounded-xl border border-blue-700 px-5 py-3 font-bold text-blue-800 disabled:opacity-40"
              >
                {exporting ? "PDF dosyaları hazırlanıyor..." : "Öğrenci PDF’lerini ZIP olarak aktar"}
              </button>
            </div>

            {exportStatus && <p role="status" className="mt-3 text-sm">{exportStatus}</p>}

            {!ready && (
              <p
                role="status"
                className="mt-3 text-amber-800"
              >
                Sayfalar hazırlanıyor veya bir bölüm taşıyor.
                Şablona dönüp cevap alanlarını azaltabilir
                veya iki sütun seçebilirsin.
              </p>
            )}

            <p className="mt-3 text-sm">
              Tek PDF için açılan yazdırma penceresinde <strong>Hedef: PDF olarak kaydet</strong> seç.
              Böylece öğrencilerin kâğıtları okul numarası sırasıyla tek dosyada, her öğrenci yeni A4 sayfasında yer alır.
              Yazıcıdan çıktı alacaksan A4 ve %100 ölçek kullan; çift yüzlü sınavlarda uzun kenardan çift taraflı baskıyı seç.
              Tarayıcı üstbilgi ve altbilgisini kapat.
            </p>
          </>
        )}

        <div className="mt-3 flex flex-wrap items-center gap-3"><button type="button" className="rounded-xl border px-4 py-2" disabled={!preferences.ready||preferences.busy} onClick={()=>void savePreferences()}>Çıktı düzenini ve öğrenci seçimlerini hesabıma kaydet</button><p role="status" className="text-sm">{preferences.message}</p><button type="button" className="rounded-xl border px-4 py-2" disabled={!preferences.ready||preferences.busy} onClick={()=>{try{const raw=localStorage.getItem(key);if(!raw){setStorageNote("Bu bilgisayarda eski çıktı seçimi bulunamadı.");return;}if(!confirm("Bu bilgisayardaki eski A/B dağılımı ve öğrenci seçimleri açılsın mı? Sonra hesabıma kaydet düğmesine bas."))return;const saved=JSON.parse(raw);setExcluded(Array.isArray(saved.excluded)?saved.excluded.filter((v:unknown)=>typeof v==="string"):[]);setAssignments(saved.assignments&&typeof saved.assignments==="object"?Object.fromEntries(Object.entries(saved.assignments).filter(([,g])=>g==="A"||g==="B")) as Record<string,GroupName>:{});setAb(saved.ab===true);}catch{setStorageNote("Eski seçimler açılamadı.");}}}>Eski bilgisayar seçimlerini al</button></div>
        {storageNote && (
          <p
            role="status"
            className="mt-2 text-amber-800"
          >
            {storageNote}
          </p>
        )}
      </section>

      <p className="flow-print-warning">
        Çıktı hazır değil. Uygulamaya dönüp sayfa düzenini
        ve öğrenci seçimini kontrol ediniz.
      </p>

      {!personal && (
        <ExamPaper
          {...common}
          exam={ab && variant === "B" ? examB : exam}
          variant={ab ? variant : ""}
          students={[]}
          personal={false}
          printAnswers={answers}
          onReady={
            ab && variant === "B" ? setReadyB : setReadyA
          }
        />
      )}

      {personal && !!aStudents.length && (
        <ExamPaper
          {...common}
          exam={exam}
          variant={ab ? "A" : ""}
          students={aStudents}
          personal
          printAnswers={false}
          controls={false}
          onReady={setReadyA}
        />
      )}

      {personal && !!bStudents.length && (
        <ExamPaper
          {...common}
          exam={examB}
          variant="B"
          students={bStudents}
          personal
          printAnswers={false}
          controls={false}
          onReady={setReadyB}
        />
      )}
    </div>
  );
}
