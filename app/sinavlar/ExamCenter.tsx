"use client";

import { useEffect, useState } from "react";
import type { SchoolClass } from "../data/school";
import {
  candidates,
  decodeStore,
  emptyStore,
  examErrors,
  parseRequirements,
  questionErrors,
  scenarioErrors,
  selectQuestions,
} from "./model";
import type {
  Exam,
  Question,
  Scenario,
  Store,
  Student,
} from "./model";
import "./print.css";
import ExamImport from "./ExamImport";
import { MEB_SCENARIOS, randomQuestions } from "./meb-curriculum";
import ExamPaper from "./ExamPaper";
import type { PassagePosition } from "./ExamPaper";
import MebScenarioImport from "./MebScenarioImport";
import ReadingTextBank from "./ReadingTextBank";
import ScenarioList from "./ScenarioList";
import QuestionAnswerAssistant from "./QuestionAnswerAssistant";
import QuestionMediaEditor from "./QuestionMediaEditor";
import ExamBuilder from "./ExamBuilder";
import Grade5BankSeed from "./Grade5BankSeed";
import { createClient as createBrowserSupabase } from "../../utils/supabase/client";
import ExamOutcomeAnalysis from "./ExamOutcomeAnalysis";
import ExamScorePhotoImport from "./ExamScorePhotoImport";
import ExamGradeEntry from "./ExamGradeEntry";
import SaveExamPreview from "./SaveExamPreview";
import ExamPrintFlow from "./ExamPrintFlow";

const KEY = "ogretmen-asistani:sinav-merkezi:v1";

const input =
  "w-full rounded-xl border border-slate-300 bg-white p-3 text-sm";

const button =
  "rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white disabled:opacity-40";

const secondary =
  "rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 disabled:opacity-40";

type Props = {
  classes: SchoolClass[];
  school: string;
  year: string;
  defaultClass: string;
  students: Student[];
  studentError: string;
};

const blankQuestion = (): Question => ({
  id: "",
  subject: "Türkçe",
  grade: 5,
  program: "2026–2027",
  outcome: "",
  text: "",
  answer: "",
  rubric: "",
  points: 10,
  source: "Kendi sorum",
  approved: false,
});

const blankScenario = (): Scenario => ({
  id: "",
  title: "",
  source: "",
  subject: "Türkçe",
  grade: 5,
  program: "2026–2027",
  requirements: [],
});

function Field({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <label className="block space-y-1.5 text-sm font-medium text-slate-700">
      <span>{title}</span>
      {children}
    </label>
  );
}

export default function ExamCenter({
  classes,
  school,
  year,
  defaultClass,
  students: initialStudents,
  studentError: initialStudentError,
}: Props) {
  const [students, setStudents] =
    useState<Student[]>(initialStudents);

  const [studentError, setStudentError] =
    useState(initialStudentError);

  const [studentsBusy, setStudentsBusy] =
    useState(false);
  const [store, setStore] = useState<Store>(emptyStore);
  const [loaded, setLoaded] = useState(false);
  const [locked, setLocked] = useState(false);
  const [message, setMessage] = useState("");
  const [tab, setTab] = useState("home");
  const [question, setQuestion] = useState<Question>(blankQuestion);
  const [scenario, setScenario] = useState<Scenario>(blankScenario);
  const [requirements, setRequirements] = useState("");
  const [search, setSearch] = useState("");
  const [step, setStep] = useState(0);
  const [classId, setClassId] = useState(defaultClass);
  const [title, setTitle] = useState("Türkçe Yazılı Sınavı");
  const [date, setDate] = useState("");
  const [term, setTerm] = useState("1");
  const [number, setNumber] = useState("1");
  const [duration, setDuration] = useState(40);
  const [scenarioId, setScenarioId] = useState("");
  const [selectionMode, setSelectionMode] = useState("random");
  const [selected, setSelected] = useState<Question[]>([]);
  const [analysisId,setAnalysisId] = useState<string | null>(null);
  const [photoExamId,setPhotoExamId] = useState<string|null>(null);
  const [gradingId, setGradingId] = useState<string | null>(null);
  const [gradesDirty, setGradesDirty] = useState(false);
  const [preview, setPreview] = useState<Exam | null>(null);
  const [printAnswers, setPrintAnswers] = useState(false);
  const [personal, setPersonal] = useState(true);
  const [passagePosition, setPassagePosition] =
    useState<PassagePosition>("above");
  const [answerLines, setAnswerLines] = useState(6);

  const allScenarios = [
    ...store.scenarios,
    ...MEB_SCENARIOS.filter(
      (item) =>
        !store.scenarios.some((saved) => saved.id === item.id)
    ),
  ];

  useEffect(() => {
    const frame = requestAnimationFrame(() => {
      try {
        const raw = localStorage.getItem(KEY);
        if (raw) setStore(decodeStore(raw));
      } catch {
        setLocked(true);
        setMessage(
          "Kayıt okunamadı. Mevcut verinin üzerine yazılmadı. Geçerli bir yedek yükleyebilirsin."
        );
      }

      setLoaded(true);
    });

    return () => cancelAnimationFrame(frame);
  }, []);

  function persist(next: Store) {
    if (!loaded || locked) {
      setMessage("Kayıt hazır değil.");
      return false;
    }

    try {
      localStorage.setItem(KEY, JSON.stringify(next));
      setStore(next);
      return true;
    } catch {
      setMessage(
        "Kaydetme başarısız. Tarayıcı depolamasını kontrol et; önce yedek al."
      );
      return false;
    }
  }
function deleteQuestion(id: string) {
  if (!loaded || locked) return;

  if (
    persist({
      ...store,
      questions: store.questions.filter(
        (item) => item.id !== id
      ),
    })
  ) {
    if (question.id === id) {
      setQuestion(blankQuestion());
    }

    setMessage("Soru havuzdan silindi.");
  }
}

function deleteAllQuestions() {
  if (!loaded || locked || !store.questions.length) return;

  if (
    !window.confirm(
      `Soru havuzundaki ${store.questions.length} sorunun tamamı silinsin mi?`
    )
  ) {
    return;
  }

  if (
    persist({
      ...store,
      questions: [],
    })
  ) {
    setQuestion(blankQuestion());
    setSearch("");
    setMessage("Soru havuzunun tamamı silindi.");
  }
}async function reloadStudents() {
  if (studentsBusy) return;

  setStudentsBusy(true);
  setStudentError("");

  const controller = new AbortController();

  const timeoutId = setTimeout(
    () => controller.abort(),
    15000
  );

  try {
    const supabase = createBrowserSupabase();

    const { data, error } = await supabase
      .from("students")
      .select(
        "id, first_name, last_name, student_no, class_id"
      )
      .in(
        "class_id",
        classes.map((item) => item.id)
      )
      .abortSignal(controller.signal);

    if (error) {
      throw new Error(error.message);
    }

    const incoming: Student[] = (data ?? [])
      .map((student) => ({
        id: String(student.id),
        first_name: String(student.first_name ?? ""),
        last_name: String(student.last_name ?? ""),
        student_no: String(student.student_no ?? ""),
        class_id: String(student.class_id ?? ""),
      }))
      .sort((a, b) =>
        a.student_no.localeCompare(
          b.student_no,
          "tr",
          { numeric: true }
        )
      );

    setStudents(incoming);

    if (!incoming.length) {
      setStudentError(
        "Bağlantı kuruldu ancak öğrenci kaydı gelmedi. " +
          "Sınıflarım bölümündeki listeyi ve oturumunu kontrol et."
      );
    }
  } catch (error) {
    setStudentError(
      controller.signal.aborted
        ? "Öğrenci bağlantısı 15 saniyede tamamlanamadı."
        : "Öğrenci listesi yüklenemedi: " +
            (error instanceof Error
              ? error.message
              : "Bilinmeyen bağlantı hatası.")
    );
  } finally {
    clearTimeout(timeoutId);
    setStudentsBusy(false);
  }
}
  function downloadBackup() {
    const blob = new Blob([JSON.stringify(store, null, 2)], {
      type: "application/json",
    });

    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "sinav-merkezi-yedek.json";
    link.click();
    URL.revokeObjectURL(url);
  }

  async function restore(file?: File) {
    if (!file) return;

    try {
      if (file.size > 10000000) {
        throw new Error("Dosya 10 MB sınırını aşıyor.");
      }

      const next = decodeStore(await file.text());

      if (
        !window.confirm(
          "Bu yedek mevcut soru, senaryo ve sınav kayıtlarının yerine geçecek. Devam edilsin mi?"
        )
      ) {
        return;
      }

      localStorage.setItem(KEY, JSON.stringify(next));
      setStore(next);
      setLocked(false);
      setPreview(null);
      setSelected([]);
      setMessage("Yedek yüklendi.");
    } catch (error) {
      setMessage(
        error instanceof Error
          ? error.message
          : "Yedek yüklenemedi."
      );
    }
  }

  function saveQuestion() {
    const item = {
      ...question,
      id: question.id || crypto.randomUUID(),
    };

    const validation = questionErrors(item);

    if (validation.length) {
      setMessage(validation.join(" "));
      return;
    }

    if (
      persist({
        ...store,
        questions: [
          ...store.questions.filter(
            (saved) => saved.id !== item.id
          ).map(saved=>item.sharedPassage && saved.sharedPassage?.id===item.sharedPassage.id ? {...saved,sharedPassage:structuredClone(item.sharedPassage),approved:false} : saved),
          item,
        ],
      })
    ) {
      setQuestion(blankQuestion());
      setMessage("Soru kaydedildi.");
    }
  }

  function saveScenario() {
    const item = {
      ...scenario,
      id: scenario.id || crypto.randomUUID(),
      requirements: parseRequirements(requirements),
    };

    const validation = scenarioErrors(item);

    if (validation.length) {
      setMessage(validation.join(" "));
      return;
    }

    if (
      persist({
        ...store,
        scenarios: [
          ...store.scenarios.filter(
            (saved) => saved.id !== item.id
          ),
          item,
        ],
      })
    ) {
      setScenario(blankScenario());
      setRequirements("");
      setMessage("Senaryo kaydedildi.");
    }
  }

  const currentClass = classes.find(
    (item) => item.id === classId
  );

  const activeScenario = allScenarios.find(
    (item) => item.id === scenarioId
  );

  const suitable = allScenarios.filter((item) => {
    const metadata = item as Scenario & {
      term?: number;
      examNumber?: number;
    };

    const builtIn = MEB_SCENARIOS.find(
      (saved) => saved.id === item.id
    );

    const scenarioTerm = metadata.term ?? builtIn?.term;
    const scenarioExam =
      metadata.examNumber ?? builtIn?.examNumber;

    return (
      item.grade === currentClass?.grade &&
      item.subject === currentClass?.branch &&
      (scenarioTerm === undefined ||
        scenarioTerm === Number(term)) &&
      (scenarioExam === undefined ||
        scenarioExam === Number(number))
    );
  });

  const errors = activeScenario
    ? examErrors(selected, activeScenario)
    : ["Senaryo seç."];

  const classStudents = students.filter(
    (student) => student.class_id === preview?.classId
  );

  function buildDraft() {
    if (!activeScenario) return;

    const questions =
      selectionMode === "random"
        ? randomQuestions(store.questions, activeScenario)
        : selectQuestions(store.questions, activeScenario);

    setSelected(questions);
    setStep(2);
  }

  function saveExam() {
    if (
      !activeScenario ||
      errors.length ||
      !suitable.some((item) => item.id === activeScenario.id) ||
      !title.trim() ||
      !date ||
      !currentClass ||
      activeScenario.grade !== currentClass.grade ||
      activeScenario.subject !== currentClass.branch ||
      !Number.isInteger(duration) ||
      duration < 1 ||
      duration > 240
    ) {
      setMessage(
        "Sınav bilgilerini, süreyi, senaryoyu ve puanları kontrol et."
      );
      return;
    }

    const exam: Exam = {
      id: crypto.randomUUID(),
      title: title.trim(),
      classId,
      date,
      year,
      term,
      number,
      duration,
      scenario: structuredClone(activeScenario),
      questions: structuredClone(selected),
      createdAt: new Date().toISOString(),
    };

    if (
      persist({
        ...store,
        exams: [...store.exams, exam],
      })
    ) {
      setPreview(exam);
      setPrintAnswers(false);
      setTab("exams");
      setMessage(
        "Sınav kaydedildi. Sorular ve senaryo bu sınavın kopyasında sabitlendi."
      );
    }
  }

  const tabs = [
  ["home", "Genel bakış"],
  ["import", "Sınav yükle"],
  ["pool", "Soru havuzu"],
  ["texts", "Metin havuzu"],
  ["scenarios", "Senaryolar"],
  ["wizard", "Sınav hazırla"],
  ["exams", "Sınavlarım"],
];

  return (
    <main className="min-h-screen p-5 md:p-8">
      <div className="exam-ui mx-auto max-w-6xl space-y-6">
        <header className="rounded-3xl bg-gradient-to-br from-blue-700 to-indigo-800 p-7 text-white shadow-sm">
          <p className="text-sm text-blue-100">
            Öğretmen Asistanı · {year}
          </p>

          <h1 className="mt-2 text-3xl font-bold">
            📝 Sınav Merkezi
          </h1>

          <p className="mt-3 max-w-2xl text-sm leading-6 text-blue-100">
            Sorularını biriktir, senaryo dağılımını belirle,
            sınıfına özel sınavını hazırla.
          </p>

          <button
            className="mt-5 rounded-xl bg-white px-5 py-3 text-sm font-bold text-blue-800"
            onClick={() => {
              setTab("wizard");
              setStep(0);
            }}
          >
            Yeni sınav hazırla →
          </button>
        </header>

        <div className="rounded-2xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-950">
          Kayıtlar bu tarayıcıda saklanır; başka cihazla
          eşitlenmez. Düzenli yedek al. MEB senaryolarını
          Senaryolar bölümünden getirebilirsin. Fotoğraftan
          puan okuma henüz eklenmedi.
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-amber-200 bg-amber-50 p-3 text-sm">
  <p role={studentError ? "alert" : "status"}>
    {studentError ||
      `Öğrenci listesi hazır: ${students.length} öğrenci.`}
  </p>

  <button
  type="button"
  disabled={studentsBusy}
  onClick={() => void reloadStudents()}
  className="rounded-lg bg-blue-600 px-4 py-2 font-semibold text-white hover:bg-blue-700 disabled:opacity-50"
>
  {studentsBusy
    ? "Öğrenciler yükleniyor…"
    : "🔄 Öğrenci listesini yeniden yükle"}
</button>
</div>

        {message && (
          <p
            role="status"
            className="rounded-xl border border-blue-200 bg-blue-50 p-4 text-sm text-blue-900"
          >
            {message}
          </p>
        )}

        <nav
          aria-label="Sınav Merkezi"
          className="flex flex-wrap gap-2"
        >
          {tabs.map(([id, label]) => (
            <button
              key={id}
              className={tab === id ? button : secondary}
              onClick={() => {
                if (gradesDirty && id !== tab && !window.confirm("Kaydedilmemiş puanlar var. Kaydetmeden bu ekrandan çıkılsın mı?")) return;
                if(id !== tab) {setGradesDirty(false);setGradingId(null);}
                setTab(id);
                setMessage("");
              }}
            >
              {label}
            </button>
          ))}
        </nav>

        {!loaded ? (
          <p>Kayıtlar yükleniyor…</p>
        ) : (
          <>
            {tab === "home" && (
              <>
                <div className="grid gap-4 sm:grid-cols-3">
                  {[
                    ["Sorular", store.questions.length],
                    [
                      "Onaylı sorular",
                      store.questions.filter(
                        (item) => item.approved
                      ).length,
                    ],
                    ["Hazırlanan sınavlar", store.exams.length],
                  ].map(([label, value]) => (
                    <div
                      key={label}
                      className="rounded-2xl border border-slate-200 bg-white p-6"
                    >
                      <p className="text-sm text-slate-500">
                        {label}
                      </p>
                      <strong className="mt-2 block text-3xl">
                        {value}
                      </strong>
                    </div>
                  ))}
                </div>

                <section className="rounded-2xl border bg-white p-6">
                  <h2 className="text-lg font-bold">
                    İlk sınavını hazırlamak için
                  </h2>
                  <ol className="mt-3 list-inside list-decimal space-y-2 text-sm text-slate-600">
                    <li>
                      Soruları, cevapları ve puanlama
                      ölçütlerini havuza ekleyip onayla.
                    </li>
                    <li>
                      Senaryolar bölümünden MEB
                      senaryolarını getir.
                    </li>
                    <li>
                      Sihirbazda sınıfını ve zümrenin
                      seçtiği senaryoyu belirle.
                    </li>
                    <li>
                      Soruları kontrol et, sınavı kaydet ve
                      çıktı önizlemesini aç.
                    </li>
                  </ol>
                </section>
              </>
            )}

            <section
  hidden={tab !== "import"}
  className="space-y-5"
  aria-label="Hazır sınavdan soru ayırma"
>
  <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-blue-200 bg-blue-50 p-5">
    <div>
      <h2 className="text-lg font-bold text-blue-950">
        Hazır sınavdan soru ayır
      </h2>

      <p className="mt-1 text-sm text-slate-600">
        Dosyayı yükle, soruları ve kazanımlarını
        kontrol edip havuza ekle. Kaydedilen soruları
        Soru havuzu sekmesinde düzenleyebilirsin.
      </p>
    </div>

    <button
      type="button"
      className={button}
      onClick={() => setTab("pool")}
    >
      Soru havuzunu aç →
    </button>
  </div>

  <ExamImport
    scenarios={allScenarios}
    onSave={(questions) =>
      persist({
        ...store,
        questions: [
          ...store.questions,
          ...questions,
        ],
      })
    }
  />
</section>

{tab === "pool" && (
  <section className="space-y-5">
<Grade5BankSeed
  existing={store.questions}
  disabled={!loaded || locked}
  onAdd={(incoming) => {
    const existingIds = new Set(
      store.questions.map((question) => question.id)
    );

    const newQuestions = incoming.filter(
      (question) => !existingIds.has(question.id)
    );

    return persist({
      ...store,
      questions: [
        ...store.questions,
        ...newQuestions,
      ],
    });
  }}
/>
                <div className="rounded-2xl border bg-white p-5">
                  <h2 className="text-lg font-bold">
                    {question.id ? "Soruyu düzenle" : "Soru ekle"}
                  </h2>
<QuestionMediaEditor key={question.id || "new-question"} question={question} disabled={!loaded || locked}
  onChange={patch => setQuestion(current => ({ ...current, ...patch, approved: false }))} />
<QuestionAnswerAssistant
  question={question}
  disabled={!loaded || locked}
  onApply={(original, patch) => {
    setQuestion((current) =>
      JSON.stringify(current) === JSON.stringify(original)
        ? {
            ...current,
            ...patch,
            approved: false,
          }
        : current
    );
  }}
/>
                  <div className="mt-4 grid gap-3 sm:grid-cols-2">
                    <Field title="Ders">
                      <input
                        className={input}
                        value={question.subject}
                        onChange={(event) =>
                          setQuestion({
                            ...question,
                            subject: event.target.value,
                            approved: false,
                          })
                        }
                      />
                    </Field>

                    <Field title="Sınıf seviyesi">
                      <select
                        className={input}
                        value={question.grade}
                        onChange={(event) =>
                          setQuestion({
                            ...question,
                            grade: Number(event.target.value),
                            approved: false,
                          })
                        }
                      >
                        {[5, 6, 7, 8].map((value) => (
                          <option key={value}>{value}</option>
                        ))}
                      </select>
                    </Field>

                    <Field title="Öğretim programı sürümü">
                      <input
                        className={input}
                        value={question.program}
                        onChange={(event) =>
                          setQuestion({
                            ...question,
                            program: event.target.value,
                            approved: false,
                          })
                        }
                      />
                    </Field>

                    <Field title="Kazanım / öğrenme çıktısı kodu">
                      <input
                        className={input}
                        value={question.outcome}
                        onChange={(event) =>
                          setQuestion({
                            ...question,
                            outcome: event.target.value,
                            approved: false,
                          })
                        }
                      />
                    </Field>

                    <Field title="Soru metni">
                      <textarea
                        rows={5}
                        className={input}
                        value={question.text}
                        onChange={(event) =>
                          setQuestion({
                            ...question,
                            text: event.target.value,
                            approved: false,
                          })
                        }
                      />
                    </Field>

                    <Field title="Cevap anahtarı">
                      <textarea
                        rows={5}
                        className={input}
                        value={question.answer}
                        onChange={(event) =>
                          setQuestion({
                            ...question,
                            answer: event.target.value,
                            approved: false,
                          })
                        }
                      />
                    </Field>

                    <Field title="Puanlama ölçütleri">
                      <textarea
                        className={input}
                        value={question.rubric}
                        onChange={(event) =>
                          setQuestion({
                            ...question,
                            rubric: event.target.value,
                            approved: false,
                          })
                        }
                      />
                    </Field>

                    <Field title="Kaynak / bağlantı">
                      <input
                        className={input}
                        value={question.source}
                        onChange={(event) =>
                          setQuestion({
                            ...question,
                            source: event.target.value,
                            approved: false,
                          })
                        }
                      />
                    </Field>

                    <Field title="Azami puan">
                      <input
                        type="number"
                        min={1}
                        max={100}
                        className={input}
                        value={question.points}
                        onChange={(event) =>
                          setQuestion({
                            ...question,
                            points: Number(event.target.value),
                            approved: false,
                          })
                        }
                      />
                    </Field>
                  </div>

                  <label className="my-4 flex items-center gap-2 text-sm">
                    <input
                      type="checkbox"
                      checked={question.approved}
                      onChange={(event) =>
                        setQuestion({
                          ...question,
                          approved: event.target.checked,
                        })
                      }
                    />
                    Soru, kazanım, cevap ve puanlama
                    anahtarını kontrol ettim.
                  </label>

                  <div className="flex gap-2">
                    <button
                      className={button}
                      disabled={locked}
                      onClick={saveQuestion}
                    >
                      Soruyu kaydet
                    </button>

                    <button
                      className={secondary}
                      onClick={() =>
                        setQuestion(blankQuestion())
                      }
                    >
                      Formu temizle
                    </button>
                  </div>
                </div>
<div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white p-4">
  <p className="font-semibold text-slate-800">
    Havuzda {store.questions.length} soru var
  </p>

  <button
    type="button"
    disabled={!loaded || locked || !store.questions.length}
    onClick={deleteAllQuestions}
    className="rounded-xl bg-red-600 px-4 py-2 font-semibold text-white hover:bg-red-700 disabled:opacity-40"
  >
    🗑️ Havuzun tamamını sil
  </button>
</div>
                <input
                  aria-label="Havuzda ara"
                  placeholder="Soru veya kazanım ara…"
                  className={input}
                  value={search}
                  onChange={(event) =>
                    setSearch(event.target.value)
                  }
                />

                {store.questions
                  .filter((item) =>
                    `${item.text} ${item.outcome}`
                      .toLocaleLowerCase("tr")
                      .includes(search.toLocaleLowerCase("tr"))
                  )
                  .map((item) => (
                    <article
                      key={item.id}
                      className="rounded-2xl border bg-white p-5"
                    >
                      <div className="flex flex-wrap justify-between gap-3">
                        <p className="text-sm text-blue-700">
                          {item.subject} · {item.grade}. sınıf ·{" "}
                          {item.outcome} · {item.points} puan ·{" "}
                          {item.approved
                            ? "Onaylı"
                            : "İnceleme bekliyor"}
                        </p>

                        <div className="flex items-center gap-2">
  <button
    type="button"
    className={secondary}
    onClick={() => {
      setQuestion({ ...item });
      window.scrollTo({
        top: 0,
        behavior: "smooth",
      });
    }}
  >
    Düzenle
  </button>

  <button
    type="button"
    disabled={!loaded || locked}
    onClick={() => deleteQuestion(item.id)}
    aria-label="Bu soruyu havuzdan sil"
    className="rounded-xl border border-red-200 bg-red-50 px-4 py-2 font-semibold text-red-700 hover:bg-red-100 disabled:opacity-40"
  >
    🗑️ Sil
  </button>
</div>
                      </div>

                      <p className="mt-3 whitespace-pre-wrap">
                        {item.text}
                      </p>
                    </article>
                  ))}

                {!store.questions.length && (
                  <p className="p-8 text-center text-slate-500">
                    Henüz soru yok. İlk sorunu yukarıdan ekle.
                  </p>
                )}
              </section>
            )}

            <div hidden={tab!=="texts"}><ReadingTextBank store={store} year={year} disabled={!loaded||locked} onPersist={persist}/></div>
            {tab === "scenarios" && (
              <section className="space-y-4">
                <MebScenarioImport
                  disabled={!loaded || locked}
                  onImport={(incoming) => {
                    const incomingIds = new Set(
                      incoming.map((item) => item.id)
                    );

                    return persist({
                      ...store,
                      scenarios: [
                        ...store.scenarios.filter(
                          (item) => !incomingIds.has(item.id)
                        ),
                        ...incoming,
                      ],
                    });
                  }}
                />

                <a
                  href="https://odsgm.meb.gov.tr/"
                  target="_blank"
                  rel="noreferrer"
                  className="inline-block text-sm font-semibold text-blue-700"
                >
                  MEB Ölçme, Değerlendirme ve Sınav
                  Hizmetleri →
                </a>

                <ScenarioList scenarios={allScenarios} manualEditor={
<div className="rounded-2xl border bg-white p-5">
                  <h2 className="text-lg font-bold">
                    Senaryo dağılımını elle ekle
                  </h2>

                  <p className="mt-2 text-sm text-slate-500">
                    Otomatik getirmenin dışında bir kaynak
                    kullanacaksan dağılımı buradan girebilirsin.
                  </p>

                  <div className="mt-4 grid gap-3 sm:grid-cols-2">
                    {(
                      [
                        "title",
                        "subject",
                        "program",
                        "source",
                      ] as const
                    ).map((key, index) => (
                      <Field
                        key={key}
                        title={
                          [
                            "Senaryo başlığı",
                            "Ders",
                            "Öğretim programı sürümü",
                            "Resmî belge bağlantısı / kaynak",
                          ][index]
                        }
                      >
                        <input
                          className={input}
                          value={scenario[key]}
                          onChange={(event) =>
                            setScenario({
                              ...scenario,
                              [key]: event.target.value,
                            })
                          }
                        />
                      </Field>
                    ))}

                    <Field title="Sınıf seviyesi">
                      <select
                        className={input}
                        value={scenario.grade}
                        onChange={(event) =>
                          setScenario({
                            ...scenario,
                            grade: Number(event.target.value),
                          })
                        }
                      >
                        {[5, 6, 7, 8].map((value) => (
                          <option key={value}>{value}</option>
                        ))}
                      </select>
                    </Field>

                    <Field title="Her satırda kazanım kodu = soru adedi">
                      <textarea
                        rows={5}
                        className={input}
                        placeholder={
                          "KAZANIM-KODU-1 = 2\nKAZANIM-KODU-2 = 3"
                        }
                        value={requirements}
                        onChange={(event) =>
                          setRequirements(event.target.value)
                        }
                      />
                    </Field>
                  </div>

                  <button
                    className={`${button} mt-4`}
                    disabled={locked}
                    onClick={saveScenario}
                  >
                    Dağılımı kaydet
                  </button>
                </div>
                } />
            </section>
          )}

            <div hidden={tab !== "wizard"}>
  <ExamBuilder
    classes={classes}
    pool={store.questions}
    scenarios={allScenarios}
    year={year}
    defaultClass={defaultClass}
    disabled={!loaded || locked}
    onPreview={(exam) => {
      setPreview(exam);
      setPrintAnswers(false);
      setTab("exams");

      setMessage(
        "Taslak önizleme açıldı. Bu taslak kayıtlı sınav listesine eklenmedi."
      );
    }}
    onSave={(exam) => {
      if (!loaded || locked) return false;

      const saved = persist({
        ...store,
        exams: [...store.exams, exam],
      });

      if (saved) {
        setPreview(exam);
        setPrintAnswers(false);
        setTab("exams");
        setMessage("Sınav kaydedildi.");
      }

      return saved;
    }}
  />
</div>
            {tab === "exams" && (
              <section className="space-y-4">
                {preview && !store.exams.some(exam=>exam.id===preview.id) && <SaveExamPreview key={preview.id} exam={preview} disabled={!loaded||locked} onSave={exam=>{const saved=persist({...store,exams:[...store.exams,exam]});if(saved){setPreview(exam);setMessage("Sınav programa kaydedildi. Puanları gir düğmesini kullanabilirsin.");}return saved;}} />}
                {!store.exams.length && (
                  <p className="p-8 text-center text-slate-500">
                    Henüz sınav hazırlanmadı.
                  </p>
                )}

                {store.exams.map((exam) => (
                  <article
                    key={exam.id}
                    className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border bg-white p-5"
                  >
                    <div>
                      <h2 className="font-bold">{exam.title}</h2>
                      <p className="mt-1 text-sm text-slate-500">
                        {
                          classes.find(
                            (item) => item.id === exam.classId
                          )?.name
                        }{" "}
                        · {exam.date} · {exam.questions.length} soru
                      </p>
                    </div>

                    <button type="button" className={secondary} onClick={()=>{if(gradesDirty && !window.confirm("Kaydedilmemiş puanlar var. Kaydetmeden analize geçilsin mi?"))return;setGradesDirty(false);setGradingId(null);setPreview(null);setPhotoExamId(null);setAnalysisId(analysisId===exam.id?null:exam.id);}}>Kazanım analizi</button>
                    <button type="button" className={button} disabled={!loaded || locked} onClick={()=>{if(gradesDirty && gradingId!==exam.id && !window.confirm("Kaydedilmemiş puanlar var. Kaydetmeden diğer sınava geçilsin mi?"))return; if(gradingId!==exam.id)setGradesDirty(false);setAnalysisId(null);setPhotoExamId(null);setGradingId(exam.id);setPreview(null);}}>Puanları gir</button>
                    <button
                      className={secondary}
                      onClick={() => {
                        if(gradesDirty && !window.confirm("Kaydedilmemiş puanlar var. Kaydetmeden önizlemeye geçilsin mi?"))return;
                        setGradesDirty(false);setGradingId(null);setAnalysisId(null);setPhotoExamId(null);
                        setPreview(exam);
                        setPrintAnswers(false);
                      }}
                    >
                      Çıktı önizle
                    </button>
                    <button type="button" className={secondary} disabled={!loaded||locked} onClick={()=>{if(gradesDirty&&!window.confirm("Kaydedilmemiş puanlar var. Fotoğraf okumaya geçilsin mi?"))return;setGradesDirty(false);setGradingId(null);setAnalysisId(null);setPreview(null);setPhotoExamId(photoExamId===exam.id?null:exam.id);}}>Fotoğraftan puan oku</button>
                    {gradingId===exam.id && <div className="w-full min-w-0 basis-full"><ExamGradeEntry key={exam.id} exam={exam} students={students.filter(student=>student.class_id===exam.classId)} disabled={!loaded||locked} onDirtyChange={setGradesDirty} onClose={()=>{setGradesDirty(false);setGradingId(null);}} onSave={grades=>persist({...store,exams:store.exams.map(item=>item.id===exam.id?{...item,grades}:item)})}/></div>}
                    {photoExamId===exam.id && <div className="w-full min-w-0 basis-full"><ExamScorePhotoImport exam={exam} students={students.filter(student=>student.class_id===exam.classId)} disabled={!loaded||locked} onClose={()=>setPhotoExamId(null)} onSave={grades=>persist({...store,exams:store.exams.map(item=>item.id===exam.id?{...item,grades}:item)})}/></div>}
                    {analysisId===exam.id && <div className="w-full min-w-0 basis-full"><ExamOutcomeAnalysis key={exam.id} exam={exam} onClose={()=>setAnalysisId(null)}/></div>}
                  </article>
                ))}

              </section>
            )}

            <footer className="flex flex-wrap items-center gap-3 rounded-2xl border bg-white p-4">
              <button
                className={secondary}
                disabled={locked}
                onClick={downloadBackup}
              >
                Yedeği indir
              </button>

              <label className={secondary}>
                Yedek yükle
                <input
                  aria-label="Yedek yükle"
                  type="file"
                  accept=".json"
                  className="ml-3 max-w-48 text-xs"
                  onChange={(event) => {
                    void restore(event.target.files?.[0]);
                    event.target.value = "";
                  }}
                />
              </label>

              <p className="text-xs text-slate-500">
                Yedek, bu tarayıcıdaki sınav kayıtlarını korur.
              </p>
            </footer>
          </>
        )}
      </div>

      {tab === "exams" && preview && !gradingId && !photoExamId && !analysisId && (
  <section className="w-full">
    <div className="mb-3 flex items-center justify-between gap-3 print:hidden"><h2 className="font-bold">Çıktı önizle · {preview.title}</h2><button type="button" className={secondary} onClick={()=>setPreview(null)}>Önizlemeyi kapat</button></div>
  <ExamPrintFlow
    key={`${preview.id}:${preview.createdAt}`}
    exam={preview}
    school={school}
    className={
      classes.find(
        (item) => item.id === preview.classId
      )?.name ?? preview.classId
    }
    students={classStudents}
  />
  </section>
)}
    </main>
  );
}