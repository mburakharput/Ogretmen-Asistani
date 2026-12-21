"use client";
import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {useSearchParams} from "next/navigation";
import ExamQuestionScope from "./ExamQuestionScope";
import {readQuestionScope,type QuestionScopeRow} from "./exam-question-scope";
import DateInput from "../components/DateInput";
import type { SchoolClass } from "../data/school";
import useAccountPreference from "./usePreparationPreference";
import useGradeFivePlan from "./useGradeFivePlan";
import { checkScenarioScope, coverageLabels, type CoverageState } from "./exam-scope-check";
import { teachingKey, validClassTeachingRecords, type ClassTeachingRecords } from "./teaching-outcomes-model";
import { eligibleScenarios, scenarioCatalogKey, validScenarioCatalog, verificationLabels, type ScenarioCatalog } from "./meb-scenario-catalog-model";

const field = "w-full rounded-xl border border-slate-300 bg-white p-3 text-sm";
const chip = "inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold";
const wrap = "min-w-0 [overflow-wrap:anywhere]";
const stateStyle: Record<CoverageState, string> = {
  compatible: "bg-emerald-100 text-emerald-900",
  "in-progress": "bg-amber-100 text-amber-900",
  "not-taught": "bg-red-100 text-red-900",
  unmatched: "bg-violet-100 text-violet-900",
  "not-paper": "bg-slate-200 text-slate-800",
};

export default function ExamScopeCheck({ classes, year }: { classes: SchoolClass[]; year: string }) {
  const incomingQuery=useSearchParams().toString();
  const gradeFive = classes.filter((item) => item.grade === 5);
  const [classId, setClassId] = useState(gradeFive[0]?.id ?? "");
  const [examDate, setExamDate] = useState("");
  const [term, setTerm] = useState(1);
  const [examNumber, setExamNumber] = useState(1);
  const [scenarioId, setScenarioId] = useState("");
  const [questionScope,setQuestionScope]=useState<QuestionScopeRow[]>([]);
  // eslint-disable-next-line react-hooks/set-state-in-effect -- read incoming exam scope from URL; localized legacy state synchronization.
  useEffect(()=>{const q=new URLSearchParams(incomingQuery);if(classes.some(c=>c.id===q.get("classId")&&c.grade===5))setClassId(q.get("classId")!);if(q.get("examDate"))setExamDate(q.get("examDate")!);if(q.get("scenarioId"))setScenarioId(q.get("scenarioId")!);if(q.get("term"))setTerm(Number(q.get("term")));if(q.get("examNumber"))setExamNumber(Number(q.get("examNumber")));try{const rows=JSON.parse(q.get("questionScope")||"[]");if(Array.isArray(rows)&&rows.every(r=>r&&["outcome","componentId","skillId","taskId","questionType","answerType"].every(k=>typeof r[k]==="string")))setQuestionScope(rows);}catch{}},[incomingQuery,classes]);

  const catalogStore = useAccountPreference<ScenarioCatalog>(scenarioCatalogKey);
  const recordStore = useAccountPreference<ClassTeachingRecords>(classId ? teachingKey(classId) : "teaching-outcomes-v1:none");
  const planState = useGradeFivePlan(year);

  const catalogInvalid = catalogStore.ready && catalogStore.value !== null && !validScenarioCatalog(catalogStore.value);
  const catalog = catalogStore.ready && !catalogInvalid ? catalogStore.value : null;
  const recordsInvalid = recordStore.ready && recordStore.value !== null && !validClassTeachingRecords(recordStore.value, classId);
  const records = recordStore.ready && !recordsInvalid ? (recordStore.value ?? { version: 1 as const, classId, records: [] }) : null;

  const scenarios = useMemo(() => eligibleScenarios(catalog, { year, term, examNumber }), [catalog, year, term, examNumber]);
  const scenario = scenarios.find((item) => item.id === scenarioId);
  const check = scenario ? checkScenarioScope({ scenario, examDate, records, plan: planState.plan }) : null;

  const outcomes=scenario?.requirements.map(r=>r.outcome)||[];
  const acceptedScope=readQuestionScope(JSON.stringify(questionScope),outcomes);
  const scopeComplete=outcomes.length>0&&acceptedScope.length===outcomes.length;
  useEffect(()=>{if(check?.verdict!=="compatible"||!scenario)return;const q=new URLSearchParams({classId,year,term:String(term),examNumber:String(examNumber),examDate,scenarioId});if(scopeComplete)q.set("questionScope",JSON.stringify(acceptedScope));window.history.replaceState(window.history.state,"","/sinavlar/kapsam-kontrolu?"+q.toString());},[classId,year,term,examNumber,examDate,scenarioId,check?.verdict,JSON.stringify(acceptedScope)]);
  if (!gradeFive.length) return <p className="ui-panel text-sm">Hesabında 5. sınıf şubesi bulunamadı.</p>;

  return (
    <section className="space-y-5" aria-label="Sınav kapsamı kontrolü">
      <div className="ui-panel space-y-2">
        <h2 className="text-xl font-bold">Sınav kapsamı kontrolü · 5. sınıf Türkçe</h2>
        <p className="text-sm text-slate-600">Resmî senaryodaki öğrenme çıktılarını seçtiğin şubenin işlenme kayıtlarıyla karşılaştırır. Bu ekran soru üretmez, cevap anahtarı hazırlamaz, sınav taslağı oluşturmaz ve eksik çıktıların yerine başka çıktı koymaz.</p>
      </div>

      <div className="ui-panel grid gap-3 md:grid-cols-5">
        <label className="text-sm font-semibold">Şube
          <select className={`${field} mt-1 font-normal`} value={classId} onChange={(event) => setClassId(event.target.value)}>{gradeFive.map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}</select>
        </label>
        <label className="text-sm font-semibold">Sınav tarihi
          <DateInput className={`${field} mt-1 font-normal`} value={examDate} onChange={(event) => setExamDate(event.target.value)} />
        </label>
        <label className="text-sm font-semibold">Dönem
          <select className={`${field} mt-1 font-normal`} value={term} onChange={(event) => { setTerm(Number(event.target.value)); setScenarioId(""); }}><option value={1}>1. dönem</option><option value={2}>2. dönem</option></select>
        </label>
        <label className="text-sm font-semibold">Yazılı numarası
          <select className={`${field} mt-1 font-normal`} value={examNumber} onChange={(event) => { setExamNumber(Number(event.target.value)); setScenarioId(""); }}>{[1, 2, 3, 4].map((item) => <option key={item} value={item}>{item}. yazılı</option>)}</select>
        </label>
        <p className="self-end text-sm text-slate-600">Eğitim öğretim yılı: {year}</p>
      </div>

      {(!catalogStore.ready || !recordStore.ready) && <p className="text-sm" role="status">Kayıtlar yükleniyor…</p>}
      {catalogInvalid && <p role="alert" className="rounded-xl border border-red-300 bg-red-50 p-3 text-sm">Senaryo kataloğu okunamadı; karşılaştırma yapılmadı.</p>}
      {recordsInvalid && <p role="alert" className="rounded-xl border border-red-300 bg-red-50 p-3 text-sm">Şubenin işlenme kayıtları okunamadı; karşılaştırma yapılmadı.</p>}

      <div className="ui-panel space-y-3">
        <h3 className="font-bold">{scenario ? "Önceki adımdan seçilen senaryo" : "Önce MEB Senaryoları ekranından senaryo seç"}</h3>
        {catalog && !scenarios.length && <p className="text-sm">{year}, {term}. dönem {examNumber}. yazılı için katalogda senaryo yok. Başka bir senaryo varsayılmaz; <Link className="underline" href="/sinavlar/meb-senaryolari">MEB Senaryoları</Link> ekranından resmî belgeye göre ekleyin.</p>}
        {!scenario&&<Link className="ui-button ui-button-secondary" href="/sinavlar/meb-senaryolari">MEB Senaryoları’ndan seç</Link>}
        <ul className="space-y-2">
          {scenarios.filter(item=>item.id===scenario?.id).map((item) => (
            <li key={item.id}>
              <button type="button" aria-pressed={item.id === scenarioId} onClick={() => setScenarioId(item.id)} className={`${wrap} w-full rounded-xl border-2 p-3 text-left text-sm ${item.id === scenarioId ? "border-blue-600 bg-blue-50" : "border-slate-200 bg-white"}`}>
                <span className="font-semibold">{item.title}</span>
                <span className={`${chip} ml-2 ${item.verification === "verified" ? "bg-emerald-100 text-emerald-900" : "bg-amber-100 text-amber-900"}`}>{verificationLabels[item.verification]}</span>
                <span className="block text-xs text-slate-500">{item.requirements.length} çıktı · {item.requirements.reduce((sum, row) => sum + row.count, 0)} soru</span>
              </button>
            </li>
          ))}
        </ul>
      </div>

      <div className="ui-panel space-y-2">
        <label className="block text-sm font-semibold">Yıllık plan (karşılaştırma için, isteğe bağlı)
          <select className={`${field} mt-1 font-normal`} value={planState.planId} onChange={(event) => planState.setPlanId(event.target.value || "none")} disabled={!planState.plans.length}>
            <option value="">{planState.plans.length ? "Plan seçilmedi" : "Bu yıl için kayıtlı 5. sınıf planı yok"}</option>
            {planState.plans.map((item) => <option key={item.fileId} value={item.fileId}>{item.title}</option>)}
          </select>
        </label>
        <p className="text-xs text-slate-500">{planState.loading ? "Plan yükleniyor…" : planState.problem || "Plan yalnızca planlanan zamanı gösterir; işlenme durumunu belirlemez."}</p>
      </div>


      {scenario && check && (
        <div className="space-y-4">
          {!check.ready && <p role="alert" className="rounded-xl border border-amber-300 bg-amber-50 p-3 text-sm">{check.problem}</p>}
          {check.ready && (
            <>
              <div role="status" className={`${wrap} rounded-xl border-2 p-4 ${check.verdict === "compatible" ? "border-emerald-500 bg-emerald-50" : "border-amber-500 bg-amber-50"}`}>
                <p className="font-bold">{check.verdict === "compatible" ? "Senaryodaki tüm çıktılar bu şubede sınav tarihinden önce işlenmiş görünüyor." : "Uyumsuzluk veya doğrulanamayan nokta var. Sistem hiçbir çıktıyı başka çıktıyla değiştirmedi."}</p>
                {!!check.issues.length && <ul className="mt-2 list-disc pl-5 text-sm">{check.issues.map((item) => <li key={item}>{item}</li>)}</ul>}
                {!!check.warnings.length && <ul role="note" className="mt-2 list-disc pl-5 text-sm text-amber-900">{check.warnings.map(item => <li key={item}>{item}</li>)}</ul>}
              </div>
              {check.verdict === "compatible" && <ExamQuestionScope outcomes={outcomes} value={questionScope} onChange={setQuestionScope}/>}
              {check.verdict === "compatible" && !scopeComplete && <p className="text-sm text-amber-800">Sınav hazırlamaya geçmeden önce her çıktının alt bileşenini, alt becerisini, kurgusunu, soru ve cevap tipini seç.</p>}
              {check.verdict === "compatible" && scopeComplete && <div className="flex flex-wrap gap-3">{[["wizard", "Bu kapsamla sınav hazırla →"], ["texts", "Bu kapsamla metinden soru üret →"]].map(([section, title]) => <Link key={section} className="ui-button ui-button-primary" href={"/sinavlar/" + section + "?" + new URLSearchParams({ classId, year, term: String(term), examNumber: String(examNumber), examDate, scenarioId, questionScope:JSON.stringify(acceptedScope) }).toString()}>{title}</Link>)}</div>}
              <div className="flex flex-wrap gap-2 text-sm">
                {(Object.keys(coverageLabels) as CoverageState[]).map((state) => <span key={state} className={`${chip} ${stateStyle[state]}`}>{coverageLabels[state]}: {check.counts[state]}</span>)}
                <span className={`${chip} bg-slate-100 text-slate-800`}>Toplam {check.totalQuestions} soru</span>
              </div>
              <ul className="space-y-3">
                {check.rows.map((row) => (
                  <li key={row.outcome} className="ui-panel space-y-2">
                    <div className="flex flex-wrap items-center gap-2">
                      <strong>{row.outcome}</strong>
                      <span className={`${chip} ${stateStyle[row.state]}`}>{coverageLabels[row.state]}</span>
                      <span className="status-badge">{row.count} soru</span>
                    </div>
                    <p className={wrap}>{row.title}</p>
                    <p className={`${wrap} text-sm`}>{row.reason}</p>
                    <dl className="grid gap-2 text-sm md:grid-cols-2">
                      <div><dt className="text-xs font-semibold text-slate-500">Fiilî işlenme (şube kaydı)</dt><dd>{row.actual}</dd></div>
                      <div><dt className="text-xs font-semibold text-slate-500">Yıllık plan</dt><dd className={wrap}>{row.plan}</dd></div>
                    </dl>
                    {row.planConflict && <p role="note" className="rounded-lg border border-amber-300 bg-amber-50 p-2 text-sm">Dikkat: yıllık plan ile işlenme kaydı ve sınav tarihi tutarsız. Durum plana göre değiştirilmedi; tarihleri kontrol et.</p>}
                  </li>
                ))}
              </ul>
              {!!check.unresolvedScope.length && (
                <div className="ui-panel space-y-2 border-violet-300">
                  <h3 className="font-bold">Eşleşmesi doğrulanamadı: kaynaktaki konu/içerik tanımları</h3>
                  <ul className="list-disc pl-5 text-sm">{check.unresolvedScope.map((item) => <li key={item.id} className={wrap}>{item.text}</li>)}</ul>
                  <p className="text-xs text-slate-500">Bu tanımlar öğrenme çıktılarıyla bire bir eşleşmediği için tahminle bağlanmadı; MEB Senaryoları ekranında onaylanmalı.</p>
                </div>
              )}
            </>
          )}
        </div>
      )}
    </section>
  );
}
