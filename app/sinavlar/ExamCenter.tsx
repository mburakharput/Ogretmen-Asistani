"use client";
import {useAccountProfile} from "../components/AccountProfile";
import useAccountExamStore from "./useAccountExamStore";
import {EditScope,useEditExitGuard,requestEditExit,useBrowserExitWarning} from "./edit-exit-guard";
import QuestionPoolList from "./QuestionPoolList";
import QuestionPromptTemplates from "./QuestionPromptTemplates";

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
import ExamCloudBackup from "./ExamCloudBackup";
import AccountFileArchive from "./AccountFileArchive";
import useLocalDraft from "./useLocalDraft";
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
  school: fallbackSchool,
  year: fallbackYear,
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
  const profile=useAccountProfile();
  const school=profile.schoolName||fallbackSchool,year=profile.academicYear||fallbackYear;
  const account=useAccountExamStore();
  const store=account.store,loaded=account.ready,locked=account.locked;
  const [restoreRevision,setRestoreRevision]=useState(0);


  const [message, setMessage] = useState("");
  const [tab, setTab] = useState("home");
  const [question, setQuestion] = useState<Question>(blankQuestion);
  const [scenario, setScenario] = useState<Scenario>(blankScenario);
  const [requirements, setRequirements] = useState("");
  const [search, setSearch] = useState("");
  const [poolEditorOpen,setPoolEditorOpen]=useState(false);
  const [exitRevision,setExitRevision]=useState<Record<string,number>>({});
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


  const questionDirty=JSON.stringify(question)!==JSON.stringify(store.questions.find(q=>q.id===question.id)||blankQuestion());
  useEditExitGuard(poolEditorOpen&&questionDirty,()=>{setQuestion(blankQuestion());setPoolEditorOpen(false);},"pool");
  useEditExitGuard(!!scenario.title.trim()||!!requirements.trim(),()=>{setScenario(blankScenario());setRequirements("");},"scenarios");
  useEditExitGuard(gradesDirty,()=>{setGradesDirty(false);setGradingId(null);},"exams");
  function closePoolEditor(){if(!requestEditExit("pool"))return;setQuestion(blankQuestion());setPoolEditorOpen(false);setExitRevision(r=>({...r,pool:(r.pool||0)+1}));}
  function navigateTab(id:string){if(id===tab)return;if(!requestEditExit(tab==="grades"?"exams":tab))return;setExitRevision(r=>({...r,[tab]:(r[tab]||0)+1}));setPoolEditorOpen(false);setQuestion(blankQuestion());setScenario(blankScenario());setRequirements("");setGradesDirty(false);setGradingId(null);setPhotoExamId(null);setAnalysisId(null);setPreview(null);setTab(id);setMessage("");}
  const formDraft=useLocalDraft("center-forms",{version:1,question,scenario,requirements,tab,poolEditorOpen},value=>{
    const data=value as Record<string,unknown>;if(!data||data.version!==1||!data.question||!data.scenario)throw Error("Form taslağı geçersiz");
    const q=data.question as Question,sc=data.scenario as Scenario;if(typeof q.text!=="string"||typeof sc.title!=="string")throw Error("Form taslağı geçersiz");
    setQuestion(q);setPoolEditorOpen(data.poolEditorOpen===true);setScenario(sc);setRequirements(typeof data.requirements==="string"?data.requirements:"");if(typeof data.tab==="string"&&["home","import","pool","scenarios","wizard","exams","grades","texts","backups"].includes(data.tab))setTab(data.tab);
  },loaded&&!locked,restoreRevision);
  const allScenarios = [
    ...store.scenarios,
    ...MEB_SCENARIOS.filter(
      (item) =>
        !store.scenarios.some((saved) => saved.id === item.id)
    ),
  ];

  function persist(next:Store){const ok=account.persist(next);if(!ok)setMessage("Kayıt tamamlanamadı. Hesap kayıt durumunu kontrol et.");return ok;}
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

      if(!persist(next))throw Error("Yedek hesabına aktarılamadı. Bağlantı durumunu kontrol et.");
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
      setPoolEditorOpen(false);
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
  ["backups", "Yedekler"],
  ["files", "Dosya arşivim"],
  ["scenarios", "Senaryolar"],
  ["wizard", "Sınav hazırla"],
  ["exams", "Sınavlarım"],
  ["grades", "Puan ve analizler"],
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
              navigateTab("wizard");
              setStep(0);
            }}
          >
            Yeni sınav hazırla →
          </button>
        </header>

        <section className="rounded-2xl border border-blue-200 bg-blue-50 p-4 text-sm"><p className="font-semibold" role="status">{account.message}</p><p className="mt-2">Kaydettiğin sorular, metinler, sınavlar ve puanlar hesabına aktarılır. Başka bilgisayarda aynı hesapla açabilirsin. Buluta aktarılmayı bekleyen kayıt varken tarayıcı verilerini silme.</p><div className="mt-3 flex flex-wrap gap-2">{account.legacy&&<button type="button" className={button} onClick={account.importLegacy}>Mevcut kayıtlarımı hesabıma aktar</button>}<button type="button" className={secondary} onClick={account.download} disabled={!loaded}>Koruma kopyasını indir</button><button type="button" className={secondary} onClick={account.retry}>Bağlantıyı yeniden dene</button>{account.locked&&!account.legacy&&loaded&&<button type="button" className={secondary} onClick={()=>void account.reload()}>Güncel hesap kayıtlarını aç</button>}</div></section>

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
          {[
            {title:"Soru hazırlama",ids:["import","pool","texts"]},
            {title:"Sınav",ids:["scenarios","wizard","exams"]},
            {title:"Not ve analiz",ids:["grades"]},
            {title:"Genel",ids:["home","backups","files"]},
          ].map(group=><div key={group.title} className="rounded-2xl border border-slate-200 bg-white p-3"><p className="mb-2 text-xs font-bold uppercase tracking-wide text-slate-500">{group.title}</p><div className="flex flex-wrap gap-2">{tabs.filter(([id])=>group.ids.includes(id)).map(([id,label])=><button key={id} type="button" aria-current={tab===id?"page":undefined} className={tab===id?button:secondary} onClick={()=>navigateTab(id)}>{label}</button>)}</div></div>)}
        </nav>

        {!loaded ? (
          <p>Kayıtlar yükleniyor…</p>
        ) : (
          <>
            {tab === "files" && <AccountFileArchive />}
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
      onClick={() => navigateTab("pool")}
    >
      Soru havuzunu aç →
    </button>
  </div>

  <EditScope scope="import"><ExamImport key={exitRevision.import||0}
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
  /></EditScope>
</section>

<EditScope key={"pool:"+(exitRevision.pool||0)} scope="pool"><section id="question-pool-top" hidden={tab !== "pool"} className="space-y-5">
<div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-blue-200 bg-blue-50 p-5"><div><h2 className="text-lg font-bold">Soru havuzu</h2><p className="mt-1 text-sm">Soruları bul, ayrıntılarını aç veya düzenle.</p></div><div className="flex flex-wrap gap-2">{poolEditorOpen?<button type="button" className={secondary} onClick={closePoolEditor}>← Soru listesine dön</button>:<><button type="button" className={button} disabled={!loaded||locked} onClick={()=>{if(!requestEditExit("pool"))return;setQuestion(blankQuestion());setPoolEditorOpen(true);setExitRevision(r=>({...r,pool:(r.pool||0)+1}));}}>+ Yeni soru</button>{(question.id||question.text.trim()||question.sharedPassage||question.images?.length)&&<button type="button" className={secondary} onClick={()=>setPoolEditorOpen(true)}>Taslağa dön</button>}</>}</div></div>
<div hidden={poolEditorOpen}><details className="rounded-xl border bg-white p-4"><summary className="cursor-pointer font-semibold">5. sınıf başlangıç soru paketi</summary><div className="mt-3">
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
</div></details></div>
                <div hidden={!poolEditorOpen} className="rounded-2xl border bg-white p-5">
                  <h2 className="text-lg font-bold">
                    {question.id ? "Soruyu düzenle" : "Soru ekle"}
                  </h2>
<QuestionPromptTemplates question={question} disabled={!loaded||locked} onApply={text=>setQuestion({...question,text,layout:question.layout?{...question.layout,prompt:text}:undefined,answer:"",rubric:"",approved:false})}/>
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
                        {if(requestEditExit("pool")){setQuestion(blankQuestion());setExitRevision(r=>({...r,pool:(r.pool||0)+1}));}}
                      }
                    >
                      Formu temizle
                    </button>
                  </div>
                </div>
<div hidden={poolEditorOpen}><QuestionPoolList questions={store.questions} disabled={!loaded||locked} onDelete={deleteQuestion} onDeleteAll={deleteAllQuestions} onEdit={item=>{if(poolEditorOpen)return;if(question.text.trim()&&JSON.stringify(question)!==JSON.stringify(store.questions.find(q=>q.id===question.id))&&!window.confirm("Açık taslağı bırakıp bu soru düzenlensin mi?"))return;setQuestion(structuredClone(item));setPoolEditorOpen(true);document.getElementById("question-pool-top")?.scrollIntoView({behavior:"smooth",block:"start"});}}/></div>
</section></EditScope>

            <EditScope scope="texts"><div hidden={tab!=="texts"}><ReadingTextBank key={restoreRevision+":"+(exitRevision.texts||0)} store={store} year={year} disabled={!loaded||locked} onPersist={persist}/></div></EditScope>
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

            <EditScope scope="wizard"><div hidden={tab !== "wizard"}>
  <ExamBuilder key={restoreRevision+":"+(exitRevision.wizard||0)}
    classes={classes}
    pool={store.questions}
    scenarios={allScenarios}
    year={year}
    defaultClass={defaultClass}
    disabled={!loaded || locked}
    onPreview={(exam) => {
      setPreview(exam);
      setPrintAnswers(false);
      setExitRevision(r=>({...r,wizard:(r.wizard||0)+1}));setTab("exams");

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
        setExitRevision(r=>({...r,wizard:(r.wizard||0)+1}));setTab("exams");
        setMessage("Sınav kaydedildi.");
      }

      return saved;
    }}
  />
</div></EditScope>
            {(tab === "exams" || tab === "grades") && (
              <section className="space-y-4">
                {tab==="grades"&&<div className="rounded-xl bg-blue-50 p-4"><h2 className="font-bold">Puan ve analizler</h2><p className="mt-1 text-sm">Sınavı seç; puanları elle veya fotoğraftan gir, sınıfın kazanım analizini aç.</p></div>}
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

                    {tab==="grades"&&<>
                    <button type="button" className={secondary} onClick={()=>{if(!requestEditExit("exams"))return;setGradesDirty(false);setGradingId(null);setPreview(null);setPhotoExamId(null);setAnalysisId(analysisId===exam.id?null:exam.id);}}>Kazanım analizi</button>
                    <button type="button" className={button} disabled={!loaded || locked} onClick={()=>{if(gradingId===exam.id)return;if(!requestEditExit("exams"))return;setGradesDirty(false);setAnalysisId(null);setPhotoExamId(null);setGradingId(exam.id);setPreview(null);}}>Puanları gir</button>
                    </>}
                    {tab==="exams"&&<>
<button type="button" className={button} disabled={!loaded||locked} onClick={()=>{if(!requestEditExit("exams"))return;setGradesDirty(false);setPhotoExamId(null);setAnalysisId(null);setPreview(null);setGradingId(exam.id);setTab("grades");}}>Puan ve analizler</button>
                    <button
                      className={secondary}
                      onClick={() => {
                        if(!requestEditExit("exams"))return;
                        setGradesDirty(false);setGradingId(null);setAnalysisId(null);setPhotoExamId(null);
                        setPreview(exam);
                        setPrintAnswers(false);
                      }}
                    >
                      Çıktı önizle
                    </button>
                    </>}
                    {gradingId===exam.id && <div className="w-full min-w-0 basis-full space-y-3">
                      <div className="flex flex-wrap gap-2 rounded-xl bg-slate-50 p-3" role="group" aria-label="Puan giriş yöntemi">
                        <button type="button" aria-pressed={photoExamId!==exam.id} className={photoExamId!==exam.id?button:secondary} onClick={()=>{if(photoExamId!==exam.id)return;if(!requestEditExit("exams"))return;setGradingId(exam.id);setPhotoExamId(null);}}>Elle gir</button>
                        <button type="button" aria-pressed={photoExamId===exam.id} className={photoExamId===exam.id?button:secondary} onClick={()=>{if(photoExamId===exam.id)return;if(!requestEditExit("exams"))return;setGradingId(exam.id);setPhotoExamId(exam.id);}}>Fotoğraftan puan oku</button>
                      </div>
                      {photoExamId===exam.id?<ExamScorePhotoImport exam={exam} className={classes.find(c=>c.id===exam.classId)?.name||""} students={students.filter(student=>student.class_id===exam.classId)} disabled={!loaded||locked} onClose={()=>{setPhotoExamId(null);setGradingId(null);}} onSave={grades=>persist({...store,exams:store.exams.map(item=>item.id===exam.id?{...item,grades}:item)})}/>:<ExamGradeEntry key={exam.id} exam={exam} className={classes.find(c=>c.id===exam.classId)?.name||""} students={students.filter(student=>student.class_id===exam.classId)} disabled={!loaded||locked} onDirtyChange={setGradesDirty} onClose={()=>{setGradesDirty(false);setGradingId(null);}} onSave={grades=>persist({...store,exams:store.exams.map(item=>item.id===exam.id?{...item,grades}:item)})}/>}
                    </div>}
                    {analysisId===exam.id && <div className="w-full min-w-0 basis-full"><ExamOutcomeAnalysis key={exam.id} exam={exam} allExams={store.exams} classNames={Object.fromEntries(classes.map(item=>[item.id,item.name]))} roster={students} school={school} onClose={()=>setAnalysisId(null)}/></div>}
                  </article>
                ))}

              </section>
            )}

            <div hidden={tab!=="backups"} className="space-y-3"><h2 className="text-xl font-bold">Yedekler</h2><p className="text-sm text-slate-600">Bulut kopyalarını veya bilgisayarına indirdiğin yedekleri buradan yönet.</p>
            <ExamCloudBackup disabled={!loaded||locked} onRestore={next=>{
              if(gradesDirty&&!window.confirm("Kaydedilmemiş puanlar var. Yedeği yüklemek için bu değişikliklerden vazgeçilsin mi?"))return false;
              if(!persist(next))return false;
              setGradesDirty(false);setGradingId(null);setPhotoExamId(null);setAnalysisId(null);setPreview(null);setPoolEditorOpen(false);setQuestion(blankQuestion());setScenario(blankScenario());localStorage.setItem(KEY+":draft-epoch",String(Date.now()));setRestoreRevision(value=>value+1);setTab("home");
              return true;
            }}/>
            {formDraft.status&&<p role="status" className="my-2 text-xs text-slate-500">{formDraft.status}</p>}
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
            </footer></div>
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