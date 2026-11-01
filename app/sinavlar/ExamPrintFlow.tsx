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

type Props = {
  exam: Exam;
  school: string;
  className: string;
  students: Student[];
  studentNotice?: ReactNode;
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
}: Props) {
  const [stage, setStage] = useState<
    "blank" | "students" | "personal"
  >("blank");

  const [ab, setAb] = useState(false);
  const [variant, setVariant] = useState<GroupName>("A");
  const [answers, setAnswers] = useState(false);
  const listening = !!exam.listening?.text.trim() || (exam.questions.length > 0 && exam.questions.every(q => q.source.startsWith("Dinleme sınavı:")));
  const [singleSide, setSingleSide] = useState(listening);
  const [smartLayout, setSmartLayout] = useState(true);
  const [smartFallbackMessage, setSmartFallbackMessage] = useState("");

  const [position, setPosition] =
    useState<PassagePosition>("above");

  const [lines, setLines] = useState(6);

  const [layout, setLayout] = useState<PaperLayout>({
    columns: 1,
    areas: {},
  });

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
   const ab=saved?.ab===true;const position:PassagePosition=["above","below","side"].includes(saved?.position||"")?saved!.position:"above";const lines=Number.isInteger(saved?.lines)&&saved!.lines>=2&&saved!.lines<=16?saved!.lines:6;
   const layout:PaperLayout=saved?.layout&&[1,2].includes(saved.layout.columns)&&saved.layout.areas&&typeof saved.layout.areas==="object"?saved.layout:{columns:1,areas:{}};
   setExcluded(excluded);setAssignments(assignments);setAb(ab);setPosition(position);setLines(lines);setLayout(layout);setBaseline(JSON.stringify({excluded,assignments,ab,position,lines,layout}));setLoaded(true);
  },[preferences.ready]);
  async function savePreferences(){if(await preferences.save(selections)){setBaseline(JSON.stringify(selections));setStorageNote("Çıktı seçimleri hesabına kaydedildi.");}}


  const groupOf = (student: Student): GroupName => printedGroup(student.id,students,{ab,assignments});

  const selected = students.filter(
    (student) => !excluded.includes(student.id)
  );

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

            <label className="mr-5">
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
            </label>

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
              Öğrencilere çıktı hazırla →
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
              {selected.length} / {students.length} öğrenci
              seçili. Sınava katılmayacak öğrencilerin
              işaretini kaldır.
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
                onClick={() => setExcluded([])}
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
              {students.map((student) => (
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
              {selected.length * 2} sayfa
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
                Seçilen öğrenciler için yazdır / PDF kaydet
              </button>
            </div>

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
              Yazdırırken A4, %100 ölçek ve uzun kenardan
              çift taraflı baskı seç. Tarayıcı üstbilgi ve
              altbilgisini kapat.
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
