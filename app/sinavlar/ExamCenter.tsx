"use client";
import Link from "next/link";
import {preparationStages,preparationQuery} from "./preparation-navigation";
import OriginLink from "../components/OriginLink";
import {wordingIssue} from "./short-question-wording";
import QuestionCoverage from "./QuestionCoverage";
import QuestionPoolReview from "./QuestionPoolReview";
import {AppDisclosure,DisclosureTitle} from "../components/AppDisclosure";
import {usePathname,useRouter} from "next/navigation";
import dynamic from "next/dynamic";
import ReturnLink from "../components/ReturnLink";
import {withReturnOrigin} from "../components/return-navigation";
import PageHeader from "../components/PageHeader";
import SectionMenu from "../components/SectionMenu";
import AppIcon, { iconTone } from "../components/AppIcon";
import {useAccountProfile} from "../components/AccountProfile";
import useAccountExamStore from "./useAccountExamStore";
import AccountSaveStatus from "./AccountSaveStatus";
import {EditScope,useEditExitGuard,requestEditExit,useBrowserExitWarning} from "./edit-exit-guard";

import {questionEditorTypes} from "./question-editor-types";
import QuestionFromText from "./QuestionFromText";
import QuestionPromptTemplates from "./QuestionPromptTemplates";
import {resolveSkillsForOutcome} from "./grade5-question-skill-resolution";
import {
  officialReferenceFor,
} from "./outcome-skill-catalog";

import { useEffect, useState, useSyncExternalStore } from "react";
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
import ReadingTextBank from "./ReadingTextBank";
import QuestionAnswerAssistant from "./QuestionAnswerAssistant";
import QuestionMediaEditor from "./QuestionMediaEditor";
import ExamBuilder from "./ExamBuilder";
import PreparationNavigation from "./PreparationNavigation";
import Grade5BankSeed from "./Grade5BankSeed";
import { createClient as createBrowserSupabase } from "../../utils/local-db/client";
import ExamOutcomeAnalysis from "./ExamOutcomeAnalysis";
import ExamScorePhotoImport from "./ExamScorePhotoImport";
import ExamGradeEntry from "./ExamGradeEntry";
import SaveExamPreview from "./SaveExamPreview";
import ExamPrintFlow from "./ExamPrintFlow";
import {LISTENING_TRANSFER_KEY,listeningTransferQuestions} from "../dinleme-sinavi/listening-transfer";
import {createListeningExam,listeningArchiveConflict} from "../dinleme-sinavi/listening-archive";
import {LISTENING_REOPEN_KEY,listeningDraftFromExam} from "../dinleme-sinavi/listening-reopen";

const KEY = "ogretmen-asistani:sinav-merkezi:v1";
const LISTENING_TRANSFER_CHANGED_EVENT = "ogretmen-asistani:listening-transfer-changed";

function subscribeListeningTransfer(onChange: () => void): () => void {
  window.addEventListener(LISTENING_TRANSFER_CHANGED_EVENT, onChange);
  return () => window.removeEventListener(LISTENING_TRANSFER_CHANGED_EVENT, onChange);
}

function getPendingListeningTransfer(): boolean {
  try { return !!sessionStorage.getItem(LISTENING_TRANSFER_KEY); }
  catch { return false; }
}

function notifyListeningTransferChanged(): void {
  window.dispatchEvent(new Event(LISTENING_TRANSFER_CHANGED_EVENT));
}


const QuestionInfrastructureReview = dynamic(() => import("./QuestionInfrastructureReview"), { loading: () => <p>Altyapı kayıtları yükleniyor…</p> });
const TeachingOutcomes = dynamic(() => import("./TeachingOutcomes"));
const MebScenarioCatalog = dynamic(() => import("./MebScenarioCatalog"));
const ExamScopeCheck = dynamic(() => import("./ExamScopeCheck"));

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
  // This is session state, not React state; hydrate from the browser snapshot.
  const pendingListeningImport = useSyncExternalStore(
    subscribeListeningTransfer,
    getPendingListeningTransfer,
    () => false,
  );
  const pathname=usePathname(),router=useRouter();
  const section=pathname.split("/")[2]||"home";
  const tab=section==="scenarios"?"meb-senaryolari":section;
  const setTab=(id:string)=>{const current=new URLSearchParams(window.location.search),origin=current.get("from") || "/sinavlar";const target=new URL(id==="home"?"/sinavlar":withReturnOrigin(`/sinavlar/${id}`,origin),window.location.origin);for(const key of ["classId","year","term","examNumber","examDate","scenarioId","questionScope"]){const value=current.get(key);if(value)target.searchParams.set(key,value);}if(preparationStages.includes(id)){const q=preparationQuery(current,{classId,year,term,examNumber:number,examDate:date});q.forEach((value,key)=>target.searchParams.set(key,value));}router.push(target.pathname+target.search);};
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
  const [listeningPreviewRaw,setListeningPreviewRaw]=useState<string|null>(null);
  // The listening studio hands off a temporary draft; nothing is written to the archive here.
  useEffect(()=>{
    if(!loaded || locked || tab!=="exams" || new URLSearchParams(window.location.search).get("listeningPreview")!=="1") return;
    let raw:string|null=null;
    // eslint-disable-next-line react-hooks/set-state-in-effect -- show a session storage access failure; localized legacy state synchronization.
    try{raw=sessionStorage.getItem(LISTENING_TRANSFER_KEY);}catch{setMessage("Tarayıcı oturumu okunamadı.");return;}
    if(!raw){setMessage("Dinleme sınavı ön izleme verisi bulunamadı.");return;}
    try{
      const payload=JSON.parse(raw) as {grade?:number};
      const preferred=classes.find(c=>c.id===classId&&c.grade===payload.grade&&c.branch.trim().toLocaleLowerCase("tr-TR")==="türkçe");
      const target=preferred || classes.find(c=>c.grade===payload.grade&&c.branch.trim().toLocaleLowerCase("tr-TR")==="türkçe");
      if(!target){setMessage("Ön izleme için uygun sınıf bulunamadı. Önce Okul/Sınıf Bilgileri bölümünden Türkçe sınıfını tanımlayın.");return;}
      const exam=createListeningExam(raw,{classId:target.id,classGrade:target.grade,classBranch:target.branch,year,
        date:new Date().toLocaleDateString("en-CA"),term,number});
      setClassId(target.id);setPreview(exam);setListeningPreviewRaw(raw);
      setMessage("Dinleme sınavı kâğıt ön izlemesi hazır. Bu bir taslaktır; arşive kaydedilmedi.");
      sessionStorage.removeItem(LISTENING_TRANSFER_KEY);
      notifyListeningTransferChanged();
      window.history.replaceState(null,"",window.location.pathname);
    }catch(error){setMessage(error instanceof Error?error.message:"Dinleme sınavı ön izlemesi açılamadı.");}
  },[loaded,locked,tab,classes,classId,year,term,number]);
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
  function navigateTab(id:string){if(id===tab)return;if(!requestEditExit(tab))return;setExitRevision(r=>({...r,[tab]:(r[tab]||0)+1}));setPoolEditorOpen(false);setQuestion(blankQuestion());setScenario(blankScenario());setRequirements("");setGradesDirty(false);setGradingId(null);setPhotoExamId(null);setAnalysisId(null);setPreview(null);setTab(id);setMessage("");}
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

  function updateQuestionContext(patch: Partial<Question>) {
    setQuestion((current) => ({
      ...current,
      ...patch,
      skillIds: undefined,
      questionType: undefined,
      expectedAnswerFormat: undefined,
      name: undefined,
      taskTemplateIds: undefined,questionVariationId:undefined,
      pedagogicalReview: undefined,
      approved: false,
    }));
  }

  function acceptListeningTransfer() {
    if (!loaded || locked) return;
    const raw = sessionStorage.getItem(LISTENING_TRANSFER_KEY);
    if (!raw) return setMessage("Aktarılacak dinleme sınavı taslağı bulunamadı.");
    try {
      const incoming = listeningTransferQuestions(raw);
      if (!window.confirm(`${incoming.length} dinleme sorusu mevcut soru havuzuna ONAYSIZ taslak olarak eklensin mi? Sınav kâğıdı için mevcut sınav hazırlama akışını kullanacaksınız.`)) return;
      if (persist({...store,questions:[...store.questions,...incoming]})) {
        sessionStorage.removeItem(LISTENING_TRANSFER_KEY);
        notifyListeningTransferChanged();
        setMessage(`${incoming.length} dinleme sorusu soru havuzuna aktarıldı. Soruları inceleyip onayladıktan sonra mevcut Sınav hazırla bölümünü kullanın.`);
      }
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Dinleme soruları aktarılamadı.");
    }
  }

  function archiveListeningTransfer() {
    if (!loaded || locked) return;
    const raw=sessionStorage.getItem(LISTENING_TRANSFER_KEY);
    if(!raw) return setMessage("Aktarılacak dinleme sınavı bulunamadı.");
    const current=classes.find(item=>item.id===classId);
    if(!current) return setMessage("Sınıf seçiniz.");
    try {
      const exam=createListeningExam(raw,{classId,classGrade:current.grade,classBranch:current.branch,year,date,term,number});
      if(listeningArchiveConflict(store.exams,exam)) {setMessage("Bu sınıf, öğretim yılı, dönem, sınav numarası ve tarih için zaten bir sınav kayıtlı. Tekrar kayıt oluşturmamak için sınav bilgilerini kontrol edin.");return;}
      if(!window.confirm(`${exam.questions.length} dinleme sorusunu okuyup doğruladığınızı, cevap anahtarlarını onayladığınızı ve sınavın ${current.name} için arşive kaydedilmesini onaylıyor musunuz?`))return;
      if(persist({...store,exams:[...store.exams,exam]})){
        sessionStorage.removeItem(LISTENING_TRANSFER_KEY);
        notifyListeningTransferChanged();
        setPreview(exam);setTab("exams");
        setMessage("Dinleme sınavı mevcut Sınavlarım arşivine kaydedildi. Kâğıt düzenini Sınavlarım üzerinden ayarlayın.");
      }
    }catch(error){setMessage(error instanceof Error?error.message:"Dinleme sınavı kaydedilemedi.");}
  }

  function saveQuestion() {
    const item = {
      ...question,
      id: question.id || crypto.randomUUID(),
    };

    const validation = questionErrors(item);
    if(item.grade===5&&item.subject==="Türkçe"&&item.approved&&wordingIssue(item.text))validation.push(wordingIssue(item.text));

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
      setMessage("Soru kaydetme sırasına alındı. Bulut durumunu üstteki göstergeden takip edebilirsin.");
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
      setMessage("Senaryo kaydetme sırasına alındı. Bulut durumunu üstteki göstergeden takip edebilirsin.");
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

  const flow = ["islenen-ciktilar", "meb-senaryolari", "kapsam-kontrolu", "wizard", "exams", "grades"];
  const flowIndex = flow.indexOf(tab);
  const nextTab = flowIndex >= 0 ? flow[flowIndex + 1] : undefined;
  const tabs = [
  ["home", "Sınav Merkezi"],
  ["import", "Sınav yükle"],
  ["pool", "Soru havuzu"],
  ["texts", "Metin havuzu"],
  ["altyapi", "Soru Bankası Altyapısını İncele"],
  ["islenen-ciktilar", "İşlenen Öğrenme Çıktıları"],
  ["meb-senaryolari", "MEB Senaryoları"],
  ["kapsam-kontrolu", "Sınav Kapsamı Kontrolü"],
  ["backups", "Yedekler"],
  ["files", "Sınav dosyalarım"],
  ["scenarios", "Senaryolar"],
  ["wizard", "Sınav hazırla"],
  ["exams", "Sınavlarım"],
  ["grades", "Puan ve analizler"],
];

  const classificationSkills =
    question.grade === 5 &&
    question.subject.trim().toLocaleLowerCase("tr-TR") === "türkçe"
      ? resolveSkillsForOutcome(question.outcome.trim()).selectedSkills.map(skill=>({...skill,name:"name" in skill?skill.name:skill.measurableBehavior,suitableTextFeatures:[]}))
      : [];
  const outcomeQuestionTypes = questionEditorTypes(question);
  const answerFormats = [...new Set(outcomeQuestionTypes.filter(type => !question.questionType || type.id === question.questionType).map(type => type.expectedAnswerFormat))];

  return (
    <main className="min-h-screen p-5 md:p-8">
      <div className="exam-ui mx-auto max-w-6xl space-y-6">
        <PageHeader title={tab === "home" ? "Sınav Merkezi" : (tabs.find(([id])=>id===tab)?.[1] || "Sınav Merkezi")} icon="exam" meta={year + " · Öğretmen çalışma alanı"}
 description="Sorularını biriktir, senaryo dağılımını belirle, sınıfına özel sınavını hazırla."
 actions={<div className="flex flex-wrap items-center gap-2"><button type="button" className="ui-button ui-button-primary" onClick={() => { navigateTab("islenen-ciktilar"); setStep(0); }}>Yeni sınav hazırla</button><OriginLink href="/dinleme-sinavi" className="ui-button ui-button-primary">🎧 Dinleme sınavı hazırla</OriginLink></div>}/>


        <AccountSaveStatus {...account} />



        {message && (
          <p
            role="status"
            className="rounded-xl border border-blue-200 bg-blue-50 p-4 text-sm text-blue-900"
          >
            {message}
          </p>
        )}

        <div className="flex flex-wrap items-center gap-2" aria-label="Çalışma adımları arasında geçiş">
          {tab !== "home" ? <button type="button" className="ui-button ui-button-secondary" onClick={()=>navigateTab("home")}>← Geri</button> : <ReturnLink fallbackHref={tab === "home" ? "/" : "/sinavlar"} className="ui-button ui-button-secondary" onClick={event=>{if(!requestEditExit(tab))event.preventDefault();}}>← Geri</ReturnLink>}
          {nextTab && <button type="button" className="ui-button ui-button-primary max-w-full whitespace-normal" onClick={()=>navigateTab(nextTab)}>İleri → {tabs.find(([id])=>id===nextTab)?.[1]}</button>}
        </div>
        {tab === "pool" && pendingListeningImport && <div className="ui-panel print:hidden"><h3 className="mb-2 font-semibold">Dinleme sınavını arşive kaydet</h3><div className="grid gap-2 sm:grid-cols-4"><label className="text-sm">Sınıf<select value={classId} onChange={e=>setClassId(e.target.value)} className={input}>{classes.filter(c=>c.branch.trim().toLocaleLowerCase("tr-TR")==="türkçe").map(c=><option key={c.id} value={c.id}>{c.name}</option>)}</select></label><label className="text-sm">Sınav tarihi<input type="date" value={date} onChange={e=>setDate(e.target.value)} className={input}/></label><label className="text-sm">Dönem<select value={term} onChange={e=>setTerm(e.target.value)} className={input}><option value="1">1</option><option value="2">2</option></select></label><label className="text-sm">Sınav numarası<input type="number" min={1} value={number} onChange={e=>setNumber(e.target.value)} className={input}/></label></div><button type="button" className="ui-button ui-button-primary mt-3" disabled={!loaded||locked} onClick={archiveListeningTransfer}>Soruları onayla ve mevcut Sınavlarım&apos;a kaydet</button><p className="mt-2 text-sm text-slate-600">Kaydetmeden önce soruları ve yanıtları dinleme ekranında gözden geçirin. Bu işlem ayrı bir sınav kâğıdı oluşturmaz.</p></div>}
        {tab === "pool" && pendingListeningImport && <div className="ui-panel print:hidden"><button type="button" className="ui-button ui-button-primary" disabled={!loaded || locked} onClick={acceptListeningTransfer}>🎧 Dinleme sınavı sorularını aktar</button><p className="mt-2 text-sm text-slate-600">Dinleme sınavından hazırladığınız soruları mevcut havuza onaysız taslak olarak ekler. Ardından bu merkezin kendi sınav kâğıdı kullanılır.</p></div>}
        {tab === "home" && (
          <section aria-label="Hızlı başlangıç" className="ui-panel space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-base font-semibold text-slate-800">Ne yapmak istiyorsun?</h2>
              <span className="text-xs text-slate-500">En sık kullanılan 4 işlem</span>
            </div>
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
              <button type="button" className="ui-menu-option" onClick={() => { navigateTab("islenen-ciktilar"); setStep(0); }}>
                <span className="ui-menu-icon" style={iconTone("exam")}><AppIcon name="exam" /></span>
                <span className="ui-menu-copy">
                  <span className="ui-menu-title">Yeni sınav hazırla</span>
                  <span className="ui-menu-description">1. adımdan başlayarak sınav kâğıdını hazırla.</span>
                </span>
              </button>
              <button type="button" className="ui-menu-option" onClick={() => navigateTab("pool")}>
                <span className="ui-menu-icon" style={iconTone("list")}><AppIcon name="list" /></span>
                <span className="ui-menu-copy">
                  <span className="ui-menu-title">Soru havuzunu aç</span>
                  <span className="ui-menu-description">Sorularını ara, düzenle ve yeni soru ekle.</span>
                </span>
              </button>
              <button type="button" className="ui-menu-option" onClick={() => navigateTab("exams")}>
                <span className="ui-menu-icon" style={iconTone("bookmark")}><AppIcon name="bookmark" /></span>
                <span className="ui-menu-copy">
                  <span className="ui-menu-title">Hazırlanan sınavlar</span>
                  <span className="ui-menu-description">Eski sınav kâğıtlarını aç, indir ve kopyala.</span>
                </span>
              </button>
              <button type="button" className="ui-menu-option" onClick={() => navigateTab("grades")}>
                <span className="ui-menu-icon" style={iconTone("chart")}><AppIcon name="chart" /></span>
                <span className="ui-menu-copy">
                  <span className="ui-menu-title">Notlar ve analiz</span>
                  <span className="ui-menu-description">Öğrenci puanlarını gir ve başarı raporu al.</span>
                </span>
              </button>
            </div>
            <div className="flex flex-wrap gap-2 pt-1">
              <Link className="ui-button ui-button-secondary" href="/evraklar/araclar/katilim">Ders içi katılım ölçeği</Link>
              <Link className="ui-button ui-button-secondary" href="/evraklar/araclar/performans">Türkçe performans rubriği</Link>
              <Link className="ui-button ui-button-secondary" href="/evraklar/araclar/proje">Proje değerlendirme</Link>
            </div>
          </section>
        )}
        {tab === "home" && (
          <button
            type="button"
            className="ui-menu-option flex w-full items-center justify-between"
            style={{ minHeight: 68 }}
            onClick={() => navigateTab("tum-araclar")}
          >
            <span className="flex items-center gap-3">
              <span className="ui-menu-icon" style={iconTone("toolbox")}>
                <AppIcon name="toolbox" />
              </span>
              <span className="ui-menu-copy">
                <span className="ui-menu-title">Tüm sınav araçları: Hazırlık, e-Okul, dosya ve yedekler (15)</span>
                <span className="ui-menu-description">Ayrı sayfada kategorilere ayrılmış ve aranabilir tam liste.</span>
              </span>
            </span>
            <span className="ui-menu-end">
              <AppIcon name="arrow" className="ui-menu-arrow h-5 w-5" />
            </span>
          </button>
        )}
        {tab === "tum-araclar" && (
          <SectionMenu
            label="Sınav Merkezi tüm araçlar"
            activeId={tab}
            onSelect={navigateTab}
            groups={[
              {
                title: "1. Hazırla (Soru ve Sınav)",
                items: [
                  { id: "islenen-ciktilar", title: "1. İşlenen Çıktılar", description: "Sınıfta işlediğin öğrenme çıktılarını işaretle.", icon: "outcomes" },
                  { id: "meb-senaryolari", title: "2. MEB Senaryoları", description: "Sınav dağılımını MEB senaryosuna göre seç.", icon: "plan" },
                  { id: "kapsam-kontrolu", title: "3. Kapsam Kontrolü", description: "Sınavın çıktılarla uyumunu kontrol et.", icon: "shield" },
                  { id: "wizard", title: "4. Sınav Oluştur", description: "Sınav kâğıdını oluştur, düzenle ve yazdır.", icon: "exam" },
                  { id: "texts", title: "Metin Havuzu", description: "Kayıtlı okuma metinlerini yönet ve soru üret.", icon: "book" },
                  { id: "pool", title: "Soru Havuzu", description: "Tüm sorularını ara, düzenle ve seç.", icon: "list" },
                  { id: "import", title: "Soru İçe Aktar", description: "PDF, Word veya metinden soru ekle.", icon: "documents" },
                  { id: "altyapi", title: "Sınav Altyapısı", description: "Soru türleri ve ortak ayarlar.", icon: "toolbox" },
                ],
              },
              {
                title: "2. Değerlendir ve Aktar",
                items: [
                  { id: "exams", title: "Hazırlanan Sınavlar", description: "Kayıtlı sınav kâğıtlarını aç, indir ve kopyala.", icon: "bookmark" },
                  { id: "grades", title: "Notlar ve Analiz", description: "Öğrenci puanlarını gir ve başarı analizi al.", icon: "chart" },
                  { id: "eokul-grades", title: "Hızlı Ders Notu Girişi", description: "Yazılı, dinleme ve konuşma puanlarını hazırla.", href: "/e-okul/not-girisi", icon: "transfer" },
                  { id: "eokul-activity", title: "Ders Etkinliğine Katılım", description: "Ölçek ve üç katılım puanını e-Okul'a işle.", href: "/e-okul/ders-ici-etkinlik", icon: "transfer" },
                  { id: "eokul-sync", title: "Not ve Tarih Aktarımı", description: "Sınav notlarını ve tarihleri e-Okul ile eşitle.", href: "/e-okul/esitle", icon: "transfer" },
                ],
              },
              {
                title: "3. Dosya ve Yedekler",
                items: [
                  { id: "files", title: "Sınav Dosyalarım", description: "Eklediğin PDF, Word ve görsel dosyalar.", icon: "folder" },
                  { id: "backups", title: "Yerel Yedekler", description: "Sınav havuzu yedekleri al ve geri yükle.", icon: "shield" },
                ],
              },
            ]}
          />
        )}


        {["islenen-ciktilar","meb-senaryolari","kapsam-kontrolu","wizard"].includes(tab) && <PreparationNavigation active={tab} onNavigate={navigateTab}/>}
        {tab === "altyapi" && <QuestionInfrastructureReview />}
        {tab === "islenen-ciktilar" && <TeachingOutcomes classes={classes} year={year} />}
        {tab === "meb-senaryolari" && <MebScenarioCatalog year={year} existing={store.scenarios} legacyRecords={allScenarios} legacyDisabled={!loaded||locked} onLegacyImport={incoming=>{const ids=new Set(incoming.map(row=>row.id));return persist({...store,scenarios:[...store.scenarios.filter(row=>!ids.has(row.id)),...incoming]});}} onGradeChange={grade=>{if(!requestEditExit("scenarios"))return false;setScenario({...blankScenario(),grade});setRequirements("");return true;}} legacyManualEditor={<div className="rounded-2xl border bg-white p-5">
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
                        {[6, 7, 8].map((value) => (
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
} />}
        {tab === "kapsam-kontrolu" && <ExamScopeCheck classes={classes} year={year} />}

        {!loaded ? (
          <p>Kayıtlar yükleniyor…</p>
        ) : (
          <>
            {tab === "files" && <AccountFileArchive />}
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
<div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-blue-200 bg-blue-50 p-5"><div><h2 className="text-lg font-bold">Soru havuzu</h2><p className="mt-1 text-sm">Soruları bul, ayrıntılarını aç veya düzenle.</p></div><div className="flex flex-wrap gap-2">{poolEditorOpen?<button type="button" className={secondary} onClick={closePoolEditor}>← Soru listesine dön</button>:<>{(question.id||question.text.trim()||question.sharedPassage||question.images?.length)&&<button type="button" className={secondary} onClick={()=>setPoolEditorOpen(true)}>Taslağa dön</button>}</>}</div></div>
<div hidden={poolEditorOpen}><AppDisclosure className="rounded-xl border bg-white p-4"><DisclosureTitle className="cursor-pointer font-semibold">5. sınıf başlangıç soru paketi</DisclosureTitle><div className="mt-3">
<Grade5BankSeed
  existing={[...store.questions,...(store.removedQuestions||[]).map(entry=>entry.question)]}
  disabled={!loaded || locked}
  onAdd={(incoming) => {
    const existingIds = new Set(
      [...store.questions,...(store.removedQuestions||[]).map(entry=>entry.question)].map((question) => question.id)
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
</div></AppDisclosure></div>
                <div hidden={!poolEditorOpen} className="rounded-2xl border bg-white p-5">
                  <h2 className="text-lg font-bold">
                    {question.id ? "Soruyu düzenle" : "Soru ekle"}
                  </h2>
<QuestionPromptTemplates question={question} disabled={!loaded||locked} onApply={(text,binding)=>{setQuestion(current=>({...current,...binding,questionVariationId:undefined,questionType:undefined,expectedAnswerFormat:undefined,text:binding?"":text,layout:undefined,answer:"",rubric:"",approved:false,pedagogicalReview:undefined}));requestAnimationFrame(()=>{const field=document.getElementById("question-editor-text-source");field?.scrollIntoView({behavior:"smooth",block:"center"});field?.focus({preventScroll:true});});}}/>
{!question.id&&question.taskTemplateIds?.length&&<div id="question-editor-text-source" tabIndex={-1} className="my-4"><QuestionFromText key={question.taskTemplateIds.join("|")} question={question} store={store} year={year} disabled={!loaded||locked} onPersist={persist}/></div>}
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
                          updateQuestionContext({ subject: event.target.value })
                        }
                      />
                    </Field>

                    <Field title="Sınıf seviyesi">
                      <select
                        className={input}
                        value={question.grade}
                        onChange={(event) =>
                          updateQuestionContext({ grade: Number(event.target.value) })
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
                          updateQuestionContext({ program: event.target.value })
                        }
                      />
                    </Field>

                    <Field title="Kazanım / öğrenme çıktısı kodu">
                      <input
                        className={input}
                        value={question.outcome}
                        onChange={(event) =>
                          updateQuestionContext({ outcome: event.target.value })
                        }
                      />
                    </Field>

                    {classificationSkills.length > 0 ? (
                      <div className="space-y-2 sm:col-span-2">
                        <p className="text-sm font-medium text-slate-700">
                          Alt beceriler
                        </p>
                        {officialReferenceFor(question.outcome) && <div className="rounded-lg border border-slate-200 bg-slate-50 p-3 text-sm">
                          <strong>Resmî programdaki süreç ve kapsam — özet</strong>
                          <p>{officialReferenceFor(question.outcome)!.officialSummary}</p>
                          <a className="underline" href={`${officialReferenceFor(question.outcome)!.sourceUrl}#page=${officialReferenceFor(question.outcome)!.sourcePage}`} target="_blank" rel="noreferrer">MEB programı · sayfa {officialReferenceFor(question.outcome)!.sourcePage}</a>
                        </div>}
                        <div className="flex flex-wrap gap-3">
                          {classificationSkills.map((skill) => (
                            <label key={skill.id} className="flex items-start gap-2 text-sm">
                              <input
                                type="checkbox"
                                checked={question.skillIds?.includes(skill.id) || false}
                                onChange={(event) =>
                                  setQuestion((current) => {
                                    const currentIds = current.skillIds || [];
                                    const nextIds = event.target.checked
                                      ? [...new Set([...currentIds, skill.id])]
                                      : currentIds.filter((id) => id !== skill.id);
                                    return {
                                      ...current,
                                      skillIds: nextIds.length ? nextIds : undefined,
                                      taskTemplateIds: undefined,questionVariationId:undefined,
                                      questionType: undefined,
                                      expectedAnswerFormat: undefined,
                                      approved: false,
                                    };
                                  })
                                }
                              />
                              <span>{skill.name}<small className="block text-xs text-slate-500">{skill.measurableBehavior}</small><small className="block text-xs text-slate-500">{skill.suitableTextFeatures.join(" ")}</small></span>
                            </label>
                          ))}
                        </div>
                        <p className="text-xs text-slate-500">
                          Bu sınıflandırmalar öğretmen taslağıdır; MEB&apos;in resmî süreç bileşenleri değildir.
                        </p>
                      </div>
                    ) : question.outcome.trim() ? (
                      <p className="text-sm text-slate-500 sm:col-span-2">
                        Bu öğrenme çıktısı için henüz alt beceri tanımlanmadı.
                      </p>
                    ) : null}

                    <Field title="Soru türü">
                      <select id="question-editor-type"
                        className={input}
                        value={question.questionType || ""}
                        disabled={!outcomeQuestionTypes.length}
                        onChange={(event) => {
                          const type = outcomeQuestionTypes.find(
                            (item) => item.id === event.target.value
                          );
                          setQuestion((current) => ({
                            ...current,
                            questionType: type?.id,
                            expectedAnswerFormat: type?.expectedAnswerFormat,
                            approved: false,
                          }));
                        }}
                      >
                        <option value="">
                          {outcomeQuestionTypes.length ? "Soru türü seç…" : "Önce alt beceri ve kurgu seç…"}
                        </option>
                        {outcomeQuestionTypes.map(type => <option key={type.id} value={type.id}>{type.name}</option>)}
                      </select>
                    </Field>

                    <Field title="Beklenen cevap biçimi">
                      <select
                        className={input}
                        value={question.expectedAnswerFormat || ""}
                        disabled={!answerFormats.length}
                        onChange={(event) =>
                          setQuestion((current) => ({
                            ...current,
                            expectedAnswerFormat: event.target.value || undefined,
                            approved: false,
                          }))
                        }
                      >
                        <option value="">Cevap biçimi seç…</option>
                        {answerFormats.map((format) => (
                          <option key={format} value={format}>{format}</option>
                        ))}
                      </select>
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
<div hidden={poolEditorOpen}><QuestionCoverage onNew={outcome=>{if(!requestEditExit("pool"))return;setQuestion({...blankQuestion(),program:year,outcome});setPoolEditorOpen(true);setExitRevision(r=>({...r,pool:(r.pool||0)+1}));document.getElementById("question-pool-top")?.scrollIntoView({behavior:"smooth",block:"start"});}} onDelete={deleteQuestion} onEdit={item=>{if(poolEditorOpen)return;if(question.text.trim()&&JSON.stringify(question)!==JSON.stringify(store.questions.find(q=>q.id===question.id))&&!window.confirm("Açık taslağı bırakıp bu soru düzenlensin mi?"))return;setQuestion(structuredClone(item));setPoolEditorOpen(true);document.getElementById("question-pool-top")?.scrollIntoView({behavior:"smooth",block:"start"});}} questions={store.questions} year={year} disabled={!loaded||locked||account.saving||account.pending} onAdd={incoming=>persist({...store,questions:[...store.questions,...incoming.filter(q=>!store.questions.some(old=>old.id===q.id))]})}/><AppDisclosure className="rounded-xl border p-3"><DisclosureTitle>Havuz yönetimi</DisclosureTitle><button type="button" className={secondary} disabled={!loaded||locked||!store.questions.length} onClick={deleteAllQuestions}>Havuzun tamamını sil</button></AppDisclosure><QuestionPoolReview store={store} disabled={!loaded||locked||account.saving||account.pending} onSave={persist}/></div>
</section></EditScope>

            <EditScope scope="texts"><div hidden={tab!=="texts"}><ReadingTextBank key={restoreRevision+":"+(exitRevision.texts||0)} store={store} year={year} disabled={!loaded||locked} onPersist={persist}/></div></EditScope>
            <EditScope scope="wizard"><div hidden={tab !== "wizard"}>
  <section className="ui-panel mb-5"><h2 className="font-semibold">Sorularını seç ve sınavını hazırla</h2><ol className="mt-3 list-inside list-decimal space-y-2 text-sm text-slate-600"><li>Kapsam kontrolünden gelen sınav bilgilerini kontrol et.</li><li>Önceki kapsam adımında seçilen çıktı, alt bileşen ve kurgulara uygun soruları seç.</li><li>Kâğıt önizlemesini aç; soru sırasını, sütunları ve cevap alanlarını düzenleyip kaydet.</li></ol></section>
  <ExamBuilder isActive={tab==="wizard"} key={restoreRevision+":"+(exitRevision.wizard||0)}
    classes={classes}
    pool={store.questions}
    scenarios={allScenarios}
    year={year}
    defaultClass={defaultClass}
    disabled={!loaded || locked}
    onPreview={(exam) => {
      setPreview(exam);
      setPrintAnswers(false);
      document.getElementById("exam-paper-preview")?.scrollIntoView({behavior:"smooth"});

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
        setMessage("Sınav kaydetme sırasına alındı. Bulut durumunu üstteki göstergeden takip edebilirsin.");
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

                    {tab==="exams" && exam.listening && <button type="button" className={secondary} onClick={()=>{try{sessionStorage.setItem(LISTENING_REOPEN_KEY,JSON.stringify(listeningDraftFromExam(exam)));window.location.assign("/dinleme-sinavi?from=archive");}catch(error){setMessage(error instanceof Error?error.message:"Dinleme metni açılamadı.");}}}>🎧 Dinleme metnini yeniden aç</button>}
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

      {["wizard","exams"].includes(tab) && preview && !gradingId && !photoExamId && !analysisId && (
  <section id="exam-paper-preview" className="w-full scroll-mt-5">

    {listeningPreviewRaw && <div className="mb-3 rounded-xl border bg-white p-3 print:hidden">
      <label className="block text-sm font-semibold">Öğrenci bilgileri için sınıf seçin
        <select className={input} value={preview.classId} onChange={event=>{
          const selectedClass=classes.find(c=>c.id===event.target.value);
          if(!selectedClass)return;
          try{
            const changed=createListeningExam(listeningPreviewRaw,{classId:selectedClass.id,classGrade:selectedClass.grade,
              classBranch:selectedClass.branch,year,date:preview.date,term:preview.term,number:preview.number});
            setPreview(changed);setClassId(selectedClass.id);
          }catch(error){setMessage(error instanceof Error?error.message:"Sınıf değiştirilemedi.");}
        }}>
          {classes.filter(c=>c.grade===preview.scenario.grade&&c.branch.trim().toLocaleLowerCase("tr-TR")==="türkçe").map(c=><option key={c.id} value={c.id}>{c.name}</option>)}
        </select>
      </label>
      <p className="mt-1 text-xs text-slate-600">Ön izleme henüz kaydedilmedi. Boş kâğıt veya öğrenciye özel çıktı seçeneklerini aşağıdan belirleyin.</p>
    </div>}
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
    studentNotice={        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-amber-200 bg-amber-50 p-3 text-sm">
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
</div>}
  />
  </section>
)}
    </main>
  );
}
