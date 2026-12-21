"use client";
import {questionShortages} from "./preparation-navigation";
import YearInput from "../components/YearInput";
import DateInput from "../components/DateInput";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import useExamPreparation from "./useExamPreparation";
import { scenarioForBuilder, type PreparationContext } from "./exam-preparation";
import {readQuestionScope,questionMatchesScope} from "./exam-question-scope";
import ScenarioRecommendations from "./ScenarioRecommendations";
import { AppDisclosure, DisclosureTitle } from "../components/AppDisclosure";


import {useEditExitGuard} from "./edit-exit-guard";
import useLocalDraft from "./useLocalDraft";
import PassageMediaEditor from "./PassageMediaEditor";
import VocabularyPuzzleWizard from "./VocabularyPuzzleWizard";
import type { PlanAssessment } from "../planlama/plan-scope";
import { useCallback, useEffect, useRef, useState } from "react";
import type { SchoolClass } from "../data/school";
import { outcomesFor } from "./meb-curriculum";
import { examErrors } from "./model";
import type { Exam, Question, Scenario } from "./model";
import { scoreExamQuestions } from "./exam-scoring";
import { writingLast, scenarioOrder } from "./question-order";
import { randomScenarioQuestions } from "./random-question-selection";
import { paperTaskEligible } from "./question-task-adaptation";

type Props = {
  isActive?:boolean;
  classes: SchoolClass[];
  pool: Question[];
  scenarios: Scenario[];
  year: string;
  defaultClass: string;
  disabled: boolean;
  onPreview: (exam: Exam) => void;
  onSave: (exam: Exam) => boolean;
};

export function programKey(value: string) {
  return value.trim().replace(/[–—]/g, "-");
}

export function previewCandidates(
  pool: Question[],
  scenario: Scenario,
  includePending: boolean
) {
  return pool.filter(
    (q) =>
      paperTaskEligible(q) && q.pedagogicalReview?.status !== "needs-revision" &&
      (includePending || q.approved) &&
      q.text.trim() &&
      q.subject.trim() === scenario.subject.trim() &&
      q.grade === scenario.grade &&
      programKey(q.program) === programKey(scenario.program) &&
      scenario.requirements.some(
        (r) => r.outcome === q.outcome
      )
  );
}

export function draftQuestions(
  pool: Question[],
  scenario: Scenario,
  random: boolean
) {
  if (random) return randomScenarioQuestions(pool, scenario);
  const available = pool;
  const used = new Set<string>();

  return scenario.requirements.flatMap((requirement) => {
    const chosen = available
      .filter(
        (q) =>
          q.outcome === requirement.outcome &&
          !used.has(q.id)
      )
      .slice(0, requirement.count);

    chosen.forEach((q) => used.add(q.id));
    return chosen;
  });
}

export function customScenario(
  questions: Question[],
  subject: string,
  grade: number,
  program: string
): Scenario {
  const counts = new Map<string, number>();

  questions.forEach((q) => {
    const code = q.outcome.trim() || "SERBEST-ONIZLEME";
    counts.set(code, (counts.get(code) || 0) + 1);
  });

  return {
    id: `custom-${grade}-${programKey(program)}`,
    title: "Serbest soru seçimi — MEB senaryosu değildir",
    source:
      "Öğretmenin havuzdan seçtiği sorularla hazırladığı sınav.",
    subject,
    grade,
    program,
    requirements: [...counts].map(([outcome, count]) => ({
      outcome,
      count,
    })),
  };
}

const field =
  "w-full rounded-xl border border-slate-300 bg-white p-3 text-sm";

const button =
  "rounded-xl bg-blue-600 px-4 py-3 text-sm font-bold text-white disabled:opacity-40";

const secondary =
  "rounded-xl border border-slate-300 bg-white px-4 py-3 text-sm font-semibold disabled:opacity-40";

export default function ExamBuilder({
  isActive=true,
  classes,
  pool,
  scenarios,
  year,
  defaultClass,
  disabled,
  onPreview,
  onSave,
}: Props) {
  const preparationQuery = useSearchParams().toString();
  const [review, setReview] = useState(false);
const [reviewApproved, setReviewApproved] = useState(false);
const reviewTop = useRef<HTMLFieldSetElement>(null);

useEffect(() => {
  if (review) {
    reviewTop.current?.scrollIntoView({ block: "start" });
  }
}, [review]);
  const [mode, setMode] =
    useState<"scenario" | "custom">("scenario");

  const [classId, setClassId] = useState(defaultClass);
  const [program, setProgram] = useState(year);
  const [term, setTerm] = useState("1");
  const [number, setNumber] = useState("1");
  const [title, setTitle] = useState("Türkçe Yazılı Sınavı");
  const [date, setDate] = useState(() => new Intl.DateTimeFormat("en-CA", {timeZone:"Europe/Istanbul",year:"numeric",month:"2-digit",day:"2-digit"}).format(new Date()));
  const [duration, setDuration] = useState(40);
  const [scenarioId, setScenarioId] = useState("");
  const planAssessment=useRef<PlanAssessment|null>(null);
  const receiveAssessment=useCallback((value:PlanAssessment|null)=>{planAssessment.current=value;},[]);
  const [includePending, setIncludePending] = useState(true);
  const [questionOverrides, setQuestionOverrides] = useState<Record<string, Partial<Question>>>({});
  const [ids, setIds] = useState<string[]>([]);
  // Invalidate approval at the same time as selection changes, not in a cascading effect.
  const updateIds = (next: React.SetStateAction<string[]>) => {
    setReviewApproved(false);
    setIds(next);
  };
  const [search, setSearch] = useState("");
  const [limit, setLimit] = useState(40);
  const [message, setMessage] = useState("");

  const [initialDate]=useState(date);
  useEditExitGuard(isActive&&(ids.length>0||Object.keys(questionOverrides).length>0||!!scenarioId||mode!=="scenario"||classId!==defaultClass||program!==year||term!=="1"||number!=="1"||title!=="Türkçe Yazılı Sınavı"||date!==initialDate||duration!==40),()=>{},"wizard");
  const draft = useLocalDraft("exam-builder",{version:1,mode,classId,program,term,number,title,date,duration,scenarioId,includePending,questionOverrides,ids,review},value=>{
    const data=value as Record<string,unknown>;if(!data||data.version!==1||!Array.isArray(data.ids)||!data.ids.every(id=>typeof id==="string")||!data.questionOverrides||typeof data.questionOverrides!=="object")throw Error("Taslak geçersiz");
    const stringFields=["classId","program","term","number","title","date","scenarioId"];if(stringFields.some(key=>typeof data[key]!=="string"))throw Error("Taslak geçersiz");
    if(!classes.some(item=>item.id===data.classId))throw Error("Taslağın sınıfı artık bulunamıyor");
    setMode(data.mode==="custom"?"custom":"scenario");setClassId(data.classId as string);setProgram(data.program as string);setTerm(data.term as string);setNumber(data.number as string);setTitle(data.title as string);setDate(data.date as string);setDuration(typeof data.duration==="number"&&data.duration>=1&&data.duration<=240?data.duration:40);setScenarioId(classes.some(c=>c.id===data.classId&&c.grade===5&&c.branch==="Türkçe")?data.scenarioId as string:scenarios.some(item=>item.id===data.scenarioId)?data.scenarioId as string:"");setIncludePending(data.includePending!==false);
    const available=new Set(pool.map(q=>q.id));updateIds((data.ids as string[]).filter(id=>available.has(id)));setQuestionOverrides(Object.fromEntries(Object.entries(data.questionOverrides as Record<string,Partial<Question>>).filter(([id])=>available.has(id))));setReview(data.review===true);setReviewApproved(false);
  },!disabled);

  const currentClass = classes.find(
    (item) => item.id === classId
  );
  useEffect(() => {
    const query = new URLSearchParams(preparationQuery);
    if (!isActive || !query.get("scenarioId")) return;
    const selectedClass = classes.find(c => c.id === query.get("classId") && c.grade === 5 && c.branch === "Türkçe");
    if (!selectedClass) return;
    // eslint-disable-next-line react-hooks/set-state-in-effect -- hydrate scenario selection from incoming preparation URL; localized legacy state synchronization.
    setClassId(selectedClass.id); setProgram(query.get("year") || year); setTerm(query.get("term") || "1"); setNumber(query.get("examNumber") || "1"); setDate(query.get("examDate") || ""); setScenarioId(query.get("scenarioId") || ""); setMode("scenario");
    updateIds([]); setQuestionOverrides({}); setReview(false); setReviewApproved(false);
  }, [classes, year, preparationQuery,isActive]);

  const gradeFiveTurkish = currentClass?.grade === 5 && currentClass.branch.trim() === "Türkçe";
  const context: PreparationContext = { classId, year: program, term: Number(term), examNumber: Number(number), examDate: date, scenarioId };
  const preparation = useExamPreparation(context, gradeFiveTurkish);
  const [checkingPreparation, setCheckingPreparation] = useState(false);
  const queryScope=readQuestionScope(new URLSearchParams(preparationQuery).get("questionScope"),preparation.checked?.scenario.requirements.map(r=>r.outcome)||[]);
  const queryScopeValid=queryScope.length>0;
  const preparationReady = !gradeFiveTurkish || (mode === "scenario" && !!preparation.checked && !!queryScopeValid);
  // eslint-disable-next-line react-hooks/set-state-in-effect -- enforce fifth-grade Turkish scenario mode; localized legacy state synchronization.
  useEffect(() => { if (gradeFiveTurkish) setMode("scenario"); }, [gradeFiveTurkish]);
  const suitable = gradeFiveTurkish ? preparation.scenarios.map(scenarioForBuilder) : scenarios.filter((scenario) => {
    const metadata = scenario as Scenario & {
      term?: number;
      examNumber?: number;
    };

    return (
      scenario.grade === currentClass?.grade &&
      scenario.subject.trim() === currentClass?.branch.trim() &&
      programKey(scenario.program) === programKey(program) &&
      (metadata.term === undefined ||
        Number(metadata.term) === Number(term)) &&
      (metadata.examNumber === undefined ||
        Number(metadata.examNumber) === Number(number))
    );
  });

  const active = suitable.find(
    (scenario) => scenario.id === scenarioId
  );

  const classPool = pool.filter(
    (q) =>
      currentClass &&
      (!gradeFiveTurkish || questionMatchesScope(q,queryScope)) &&
      q.text.trim() &&
      q.grade === currentClass.grade &&
      q.subject.trim() === currentClass.branch.trim() &&
      programKey(q.program) === programKey(program)
  );

  const eligible =
    mode === "scenario"
      ? active
        ? previewCandidates(classPool, active, includePending)
        : []
      : classPool.filter(
          (q) => includePending || q.approved
        );

  const selected = ids
    .map((id) => classPool.find((q) => q.id === id))
    .filter((q): q is Question => !!q).map(q=>({...q,...questionOverrides[q.id]}));

  const effectiveScenario =
    mode === "scenario"
      ? active
      : currentClass && selected.length
        ? customScenario(
            selected,
            currentClass.branch,
            currentClass.grade,
            program
          )
        : undefined;

  const snapshot = scoreExamQuestions(
  writingLast(
    selected.map((q) => ({
      ...structuredClone(q),
      program: effectiveScenario?.program || q.program,
    }))
  )
);
const scoringWarning =
  selected.length > 0 &&
  (selected.length < 4 || selected.length > 20)
    ? "Her soru 5–30 puan ve toplam 100 olacak şekilde 4–20 soru seçmelisin."
    : "";
  const reviewedSnapshot = reviewApproved ? snapshot.map(question=>({...question,approved:true})) : snapshot;
  const errors = effectiveScenario
    ? examErrors(reviewedSnapshot, effectiveScenario)
    : [
        mode === "scenario"
          ? "Senaryo seç."
          : "En az bir soru seç.",
      ];

  const total = snapshot.reduce(
  (sum, q) => sum + q.points,
  0
);
  const basicReady =
    preparationReady &&
    !!currentClass &&
    !!title.trim() &&
    !!date &&
    !!program.trim() &&
    Number.isInteger(duration) &&
    duration >= 1 &&
    duration <= 240 &&
    selected.length >= 4 &&
selected.length <= 20 &&
    !!effectiveScenario;

  const visible = eligible.filter((q) =>
    `${q.text} ${q.outcome}`
      .toLocaleLowerCase("tr-TR")
      .includes(search.toLocaleLowerCase("tr-TR"))
  );

  function resetContext() {
    setReview(false);
setReviewApproved(false);
    updateIds([]);
    setScenarioId("");
    setSearch("");
    setLimit(40);
    setMessage("");
  }

  function toggle(id: string) {
    updateIds((current) =>
      current.includes(id)
        ? current.filter((value) => value !== id)
        : [...current, id]
    );
  }

  function move(index: number, direction: number) {
    updateIds((current) => {
      const next = current.filter((id) =>
        classPool.some((q) => q.id === id)
      );

      const target = index + direction;

      if (target < 0 || target >= next.length) {
        return current;
      }

      [next[index], next[target]] = [
        next[target],
        next[index],
      ];

      return next;
    });
  }

  async function createExam(draft: boolean) {
    if (gradeFiveTurkish) {
      if (!preparationReady || !effectiveScenario || checkingPreparation) { setMessage(preparation.problem || "5. sınıf Türkçe için doğrulanmış MEB senaryosu gerekir."); return; }
      setCheckingPreparation(true);
      try {
        const response = await fetch("/api/sinav-hazirlik", { method: "POST", headers: { "Content-Type": "application/json" }, signal: AbortSignal.timeout(20000), body: JSON.stringify({ context, requirements: effectiveScenario.requirements }) });
        const result = await response.json();
        if (!response.ok) throw Error(result.error);
      } catch (error) { setMessage(error instanceof Error ? error.message : "Kapsam doğrulanamadı."); setCheckingPreparation(false); return; }
      setCheckingPreparation(false);
    }
    if (
      disabled ||
      !basicReady ||
      !effectiveScenario
    ) {
      return;
    }

    if (!draft && (!reviewApproved || errors.length)) {
      setMessage(reviewApproved ? errors.join(" ") : "Önce seçilen soruları kontrol edip onay kutusunu işaretle.");
      return;
    }

    const exam: Exam = {
      id: crypto.randomUUID(),
      title: `${draft ? "[TASLAK] " : ""}${title.trim()}`,
      classId,
      date,
      year: gradeFiveTurkish ? program : year,
      term,
      number,
      duration,
      scenario: structuredClone(effectiveScenario),
      questions: draft ? snapshot : reviewedSnapshot,
      createdAt: new Date().toISOString(),
      ...(planAssessment.current?.scenarioId===effectiveScenario.id&&planAssessment.current.classId===classId?{planAssessment:structuredClone(planAssessment.current)}:{}),
    };

    if (draft) {
      onPreview(exam);
    } else if (onSave(exam)) {
      setMessage("Sınav kaydedildi.");
    }
  }

  return (
    <section className="space-y-5 rounded-2xl border bg-white p-5">
      {draft.status&&<p role="status" className="rounded-xl bg-blue-50 p-3 text-sm">{draft.status}</p>}
      <div>
        <h2 className="text-xl font-bold">
          Sınav hazırla
        </h2>

        <p className="mt-2 text-sm text-slate-600">
          Onay bekleyen sorularla taslak önizleyebilirsin.
          Kaydetme için soruların onaylı, gerekli alanların
          tamamlanmış ve toplamın 100 puan olması gerekir.
        </p>
      </div>
      {gradeFiveTurkish && <section className="space-y-2 rounded-xl border border-blue-200 bg-blue-50 p-4"><h3 className="font-bold">5. sınıf Türkçe hazırlık kontrolü</h3><p role="status" className="text-sm">{preparation.problem || (mode === "scenario" ? "Senaryo doğrulandı ve tüm çıktılar sınavdan önce işlendi." : "Sınav için MEB senaryosunu seçin.")}</p><nav className="flex flex-wrap gap-3 text-sm underline"><Link href="/sinavlar/islenen-ciktilar">1. İşlenen çıktılar</Link><Link href="/sinavlar/meb-senaryolari">2. MEB senaryosu</Link><Link href="/sinavlar/kapsam-kontrolu">3. Kapsam kontrolü</Link></nav></section>}
      {review && !preparationReady && <button type="button" className={secondary} onClick={() => setReview(false)}>Sınav bilgilerine dön</button>}
<fieldset disabled={checkingPreparation} hidden={review} className="space-y-5">
      <div hidden={gradeFiveTurkish} className="flex flex-wrap gap-3">
        {(
          [
            ["scenario", "Senaryoya göre"],
            ["custom", "Serbest soru seçimi"],
          ] as const
        ).map(([value, label]) => (
          <button
            key={value}
            type="button"
            disabled={disabled || (gradeFiveTurkish && value === "custom")}
            aria-pressed={mode === value}
            className={mode === value ? button : secondary}
            onClick={() => {
              if (gradeFiveTurkish && value === "custom") return;
              setMode(value);
              resetContext();
            }}
          >
            {label}
          </button>
        ))}
      </div>

      <div className="grid gap-3 sm:grid-cols-2">
        <label>
          Sınıf
          <select
            className={field}
            value={classId}
            disabled={gradeFiveTurkish}
            onChange={(e) => {
              setClassId(e.target.value);
              resetContext();
            }}
          >
            <option value="">Sınıf seç…</option>

            {classes.map((item) => (
              <option key={item.id} value={item.id}>
                {item.name}
              </option>
            ))}
          </select>
        </label>

        <label>
          Program / eğitim yılı
          <YearInput
            className={field}
            value={program}
            disabled={gradeFiveTurkish}
            onChange={(e) => {
              setProgram(e.target.value);
              resetContext();
            }}
          />
        </label>

        <label>
          Sınav başlığı
          <input
            className={field}
            value={title}
            onChange={(e) => setTitle(e.target.value)}
          />
        </label>

        <label>
          Tarih
          <DateInput
            className={field}
            type="date"
            value={date}
            disabled={gradeFiveTurkish}
            onChange={(e) => setDate(e.target.value)}
          />
        </label>

        <label>
          Dönem
          <select
            className={field}
            value={term}
            disabled={gradeFiveTurkish}
            onChange={(e) => {
              setTerm(e.target.value);
              resetContext();
            }}
          >
            <option>1</option>
            <option>2</option>
          </select>
        </label>

        <label>
          Sınav numarası
          <select
            className={field}
            value={number}
            disabled={gradeFiveTurkish}
            onChange={(e) => {
              setNumber(e.target.value);
              resetContext();
            }}
          >
            <option>1</option>
            <option>2</option>
            <option>3</option>
          </select>
        </label>

        <label>
          Süre (dakika)
          <input
            className={field}
            type="number"
            min={1}
            max={240}
            value={duration}
            onChange={(e) =>
              setDuration(Number(e.target.value))
            }
          />
        </label>
      </div>

      <label className="block rounded-xl bg-blue-50 p-3 text-sm">
        <input
          type="checkbox"
          checked={includePending}
          onChange={(e) =>
            setIncludePending(e.target.checked)
          }
        />{" "}
        Onay bekleyen soruları da göster
      </label>

      {mode === "scenario" ? (
        <div className="space-y-3">
          <div hidden={gradeFiveTurkish}><ScenarioRecommendations classId={classId} grade={currentClass?.grade||0} year={program} date={date} scenarios={suitable} selectedId={scenarioId} disabled={disabled} onAssessment={receiveAssessment} onSelect={id=>{setScenarioId(id);updateIds([]);}}/>
          <label className="block">
            Senaryo
            <select
              className={field}
              value={scenarioId}
              onChange={(e) => {
                setScenarioId(e.target.value);
                updateIds([]);
              }}
            >
              <option value="">Senaryo seç…</option>

              {suitable.map((scenario) => (
                <option
                  key={scenario.id}
                  value={scenario.id}
                >
                  {scenario.title}
                </option>
              ))}
            </select>
          </label>

          {!suitable.length && (
            <p className="text-sm text-amber-800">
              Bu sınıf, program, dönem ve sınav için
              senaryo bulunamadı. {gradeFiveTurkish ? "MEB Senaryoları ekranından kaynakla doğrulanmış senaryo ekleyin." : "Serbest soru seçimiyle devam edebilirsin."}
            </p>
          )}

          </div>
          {gradeFiveTurkish && <p className="rounded-xl border border-blue-200 bg-blue-50 p-3 text-sm">{queryScopeValid ? "Önceki adımdaki çıktı, alt bileşen ve kurgu seçimlerine uyan sorular listeleniyor." : "Önce kapsam kontrolünde senaryoyu, alt bileşenleri ve kurguları seçin."} <Link className="underline" href={"/sinavlar/kapsam-kontrolu?"+new URLSearchParams({classId,year:program,term,examNumber:number,examDate:date,scenarioId,questionScope:JSON.stringify(queryScope)}).toString()}>Kapsam kontrolüne dön</Link></p>}
          {active&&queryScopeValid&&questionShortages(active.requirements,eligible).length>0&&<div role="status" className="rounded-xl border border-amber-200 bg-amber-50 p-4"><h3 className="font-semibold">Bu kapsam için soru havuzunu tamamla</h3><p className="mt-1 text-sm">{questionShortages(active.requirements,eligible).map(r=>`${r.outcome}: ${r.missing} soru eksik`).join(" · ")}</p><p className="mt-2 text-sm">Seçilen beceri ve kurguya uygun sorular henüz yeterli değil. Metinden soru oluşturabilir veya havuza soru ekleyebilirsin.</p><Link className="ui-button ui-button-secondary mt-3" href={"/sinavlar/texts?"+new URLSearchParams({classId,year:program,term,examNumber:number,examDate:date,scenarioId,questionScope:JSON.stringify(queryScope)}).toString()}>Bu kapsamla metinden soru oluştur →</Link></div>}
          {active?.requirements.map((requirement) => (
            <p
              key={requirement.outcome}
              className="rounded-xl bg-slate-50 p-3 text-sm"
            >
              {requirement.outcome}:{" "}
              {requirement.count} gerekli ·{" "}
              {
                eligible.filter(
                  (q) => q.outcome === requirement.outcome
                ).length
              }{" "}
              seçilebilir ·{" "}
              {
                selected.filter(
                  (q) => q.outcome === requirement.outcome
                ).length
              }{" "}
              seçildi
            </p>
          ))}

          <div className="flex flex-wrap gap-3">
            <button
              className={button}
              type="button"
              disabled={disabled || !active || !preparationReady}
              onClick={() => {
                if (active && preparationReady) {
                  updateIds(
                    draftQuestions(
                      eligible,
                      active,
                      true
                    ).map((q) => q.id)
                  );
                  setReview(true);
                }
              }}
            >
              Rastgele uygun soruları seç
            </button>

            <button
              className={secondary}
              type="button"
              disabled={disabled || !active || !preparationReady}
              onClick={() => {
                if (active && preparationReady) {
                  updateIds(
                    draftQuestions(
                      eligible,
                      active,
                      false
                    ).map((q) => q.id)
                  );
                }
              }}
            >
              İlk uygun soruları seç
            </button>
          </div>
        </div>
      ) : (
        <p className="rounded-xl bg-emerald-50 p-4 text-sm">
          Bu sınav MEB senaryosuna bağlı değildir.
          Seçtiğin sınıf ve programın havuzundan istediğin
          soruları ekleyebilirsin.
        </p>
      )}

<button
  type="button"
  className={secondary}
  disabled={disabled || !preparationReady || (mode === "scenario" && !active)}
  onClick={() => setReview(true)}
>
  Soruları elle seç / kontrol et →
</button>
{ids.length > 0 && <div className="rounded-xl border border-blue-200 bg-blue-50 p-3"><p className="mb-2 text-sm">Seçtiğin sorular ve düzenlemeler korunuyor. Yeniden rastgele seçim yapmadan devam edebilirsin.</p><button type="button" className={button} disabled={disabled || !preparationReady} onClick={()=>setReview(true)}>Seçilen sorulara geri dön →</button></div>}
</fieldset>

<fieldset disabled={checkingPreparation || !preparationReady} hidden={!review} ref={reviewTop} className="space-y-5 scroll-mt-5">
    <div className="flex flex-wrap items-center justify-between gap-3">
      <h3 className="text-lg font-bold">
        2. Soruları kontrol et
      </h3>

      <button
        type="button"
        className={secondary}
        onClick={() => setReview(false)}
      >
        ← Sınav bilgilerine dön
      </button>
    </div>

    <p className="text-sm text-slate-600">
      {title} · {currentClass?.name} ·{" "}
      {active?.title || "Serbest sınav"}
    </p>

    <AppDisclosure
      className="rounded-xl border p-4"
      open={mode === "custom" && !selected.length}
    >
      <DisclosureTitle className="cursor-pointer font-semibold">
        Havuzdan soru ekle / değiştir
      </DisclosureTitle>

      <div className="space-y-3">
        <h3 className="font-bold">
          Havuzdan soru seç
        </h3>

        <input
          className={field}
          placeholder="Soru veya kazanım ara…"
          value={search}
          onChange={(e) => {
            setSearch(e.target.value);
            setLimit(40);
          }}
        />

        {!visible.length && (
          <p className="text-sm text-slate-500">
            Bu seçim için soru bulunamadı.
          </p>
        )}

        {visible.slice(0, limit).map((q) => (
          <label
            key={q.id}
            className={`block cursor-pointer rounded-xl border p-4 ${
              ids.includes(q.id)
                ? "border-blue-500 bg-blue-50"
                : ""
            }`}
          >
            <span className="flex items-center gap-2">
              <input
                type="checkbox"
                checked={ids.includes(q.id)}
                disabled={disabled}
                onChange={() => toggle(q.id)}
              />

              <strong className="text-sm">
                {q.outcome || "Kazanım belirtilmemiş"}
                {" · "}
                {q.points} puan ·{" "}
                {q.approved ? "Onaylı" : "Onay bekliyor"}
              </strong>
            </span>

            <p className="mt-2 whitespace-pre-wrap text-sm">
              {q.text}
            </p>

            {q.sharedPassage && (
              <span className="mt-2 inline-block rounded bg-violet-100 px-2 py-1 text-xs">
                Ortak metne bağlı
              </span>
            )}
          </label>
        ))}

        {visible.length > limit && (
          <button
            className={secondary}
            type="button"
            onClick={() => setLimit(limit + 40)}
          >
            Daha fazla soru göster
          </button>
        )}
      </div>
</AppDisclosure>
      <div className="space-y-3 rounded-xl border p-4">
        <h3 className="font-bold">
          Seçilen sorular: {selected.length}
          {" · "}
          Toplam: {total} / 100 puan
        </h3>
{scoringWarning && (
  <p
    role="alert"
    className="rounded-xl bg-amber-50 p-3 text-sm text-amber-800"
  >
    {scoringWarning}
  </p>
)}
        {snapshot.map((q, index) => (
          <div
            key={q.id}
            className="flex flex-wrap items-center justify-between gap-2 rounded-lg bg-slate-50 p-3"
          >
            <div className="w-full rounded-lg border border-blue-200 bg-blue-50 px-3 py-2 text-sm text-blue-950">
              <strong>Soru {index + 1} · {q.outcome.trim() || "Kazanım seçilmedi"}</strong>
              <p className="mt-1">{outcomesFor(q.grade, q.program).find(outcome => outcome.code === q.outcome.trim())?.title || "Bu kazanımın açıklaması seçilen sınıf ve program kataloğunda bulunamadı."}</p>
            </div>
            <span className="whitespace-pre-wrap text-sm">
              {index + 1}. {q.text}
              {" · "}
              {q.points} puan
            </span>

            <div className="flex gap-2">
              <button
                className={secondary}
                type="button"
                disabled={index === 0}
                onClick={() => move(index, -1)}
                aria-label={`${index + 1}. soruyu yukarı taşı`}
              >
                ↑
              </button>

              <button
                className={secondary}
                type="button"
                disabled={index === selected.length - 1}
                onClick={() => move(index, 1)}
                aria-label={`${index + 1}. soruyu aşağı taşı`}
              >
                ↓
              </button>

              <button
                className={secondary}
                type="button"
                onClick={() => toggle(q.id)}
              >
                Çıkar
              </button>
            </div>
            <PassageMediaEditor key={q.id+":passage"} question={q} disabled={disabled} onApply={patch=>{setQuestionOverrides(previous=>{const next={...previous,[q.id]:{...previous[q.id],...patch}};if(patch.sharedPassage)for(const other of selected)if(q.sharedPassage?.id && other.id!==q.id && other.sharedPassage?.id===q.sharedPassage.id)next[other.id]={...previous[other.id],sharedPassage:structuredClone(patch.sharedPassage),approved:false};return next;});setReviewApproved(false);}} />
            <VocabularyPuzzleWizard question={q} disabled={disabled} onApply={patch=>{setQuestionOverrides(previous=>({...previous,[q.id]:{...previous[q.id],...patch}}));setReviewApproved(false);}} onRemove={()=>{setQuestionOverrides(previous=>{const next={...previous};delete next[q.id];return next;});setReviewApproved(false);}} />
          </div>
        ))}

        {!!selected.length && (
          <p className="text-sm text-amber-800">
            {errors.length
              ? `Kaydetmeden önce: ${errors.join(" ")}`
              : "Sınav kaydetmeye uygun."}
          </p>
        )}
<label className="block rounded-xl bg-blue-50 p-3 text-sm">
  <input
    type="checkbox"
    checked={reviewApproved}
    disabled={!selected.length || disabled}
    onChange={(e) => setReviewApproved(e.target.checked)}
  />{" "}
  Seçilen soruları, cevap anahtarlarını ve puanlama ölçütlerini kontrol ettim; bu sınav için onaylıyorum
</label>
        {!basicReady && <p role="status" className="rounded-xl bg-amber-50 p-3 text-sm text-amber-900">Devam etmek için: {[
          !currentClass && "sınıfı seç",
          !title.trim() && "sınav başlığını yaz",
          !date && "sınav tarihini gir",
          !program.trim() && "program sürümünü gir",
          (!Number.isInteger(duration)||duration<1||duration>240) && "süreyi 1–240 dakika arasında gir",
          (selected.length<4||selected.length>20) && "4–20 soru seç",
          !effectiveScenario && "senaryo seç"
        ].filter(Boolean).join("; ")}. Önceki adıma dönerek eksik bilgileri tamamlayabilirsin.</p>}
        <div className="flex flex-wrap gap-3">
          <button
            className={button}
            type="button"
            disabled={disabled || !basicReady || !reviewApproved}
            onClick={() => createExam(true)}
          >
            Taslağı ön izle →
          </button>

          <button
            className={secondary}
            type="button"
            disabled={
              disabled ||
              !basicReady ||
              !reviewApproved ||
              !!errors.length
            }
            onClick={() => createExam(false)}
          >
            Kontrol ettim, sınavı kaydet
          </button>
        </div>

        <p className="text-xs text-slate-500">
          Taslak önizleme Sınavlarım listesine kaydedilmez.
          Senaryoda eksik soru olsa veya toplam 100 olmasa
          da önizlenebilir.
        </p>

        {message && (
          <p
            role="status"
            className="text-sm text-blue-800"
          >
            {message}
          </p>
        )}
           </div>
        </fieldset>
    </section>
  );
}
