"use client";
import {useSearchParams} from "next/navigation";
import { useMemo, useState } from "react";
import DateInput from "../components/DateInput";
import TeachingAreaGroups from "./TeachingAreaGroups";
import type {LessonSchedule} from "../components/lesson-schedule";
import {plannedTeachingDate} from "./planned-teaching-date";
import { teachingOutcomeGroups } from "./teaching-outcome-groups";
import { AppDisclosure, DisclosureTitle } from "../components/AppDisclosure";
import type { SchoolClass } from "../data/school";
import { officialGradeFiveOutcomes } from "./meb-2026-official-catalog";
import useAccountPreference from "./usePreparationPreference";
import useGradeFivePlan from "./useGradeFivePlan";
import {
  emptyClassRecords,
  planPresence,
  recordFor,
  teachingKey,
  teachingStatusLabels,
  upsertTeachingRecord,
  validClassTeachingRecords,
  type ClassTeachingRecords,
  type TeachingStatus,
} from "./teaching-outcomes-model";

const field = "w-full rounded-xl border border-slate-300 bg-white p-3 text-sm";
const chip = "inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold";
const wrap = "min-w-0 [overflow-wrap:anywhere]";
const statusStyle: Record<TeachingStatus, string> = { "not-started": "bg-slate-100 text-slate-700", "in-progress": "bg-amber-100 text-amber-900", done: "bg-emerald-100 text-emerald-900" };
const fieldSkills = [...new Set(officialGradeFiveOutcomes.map((item) => item.fieldSkill))];
const fold = (value: string) => value.toLocaleLowerCase("tr-TR");
const date = (value: string) => (value ? `${value.slice(8, 10)}.${value.slice(5, 7)}.${value.slice(0, 4)}` : "—");
const stamp = (value: string) => new Date(value).toLocaleString("tr-TR", { dateStyle: "short", timeStyle: "short" });

type Form = { status: TeachingStatus; date: string; note: string };

export default function TeachingOutcomes({ classes, year }: { classes: SchoolClass[]; year: string }) {
  const gradeFive = classes.filter((item) => item.grade === 5);
  const incoming=useSearchParams();
  const initialClass=incoming.get("classId")||incoming.get("sinif");
  const [classId, setClassId] = useState(gradeFive.find(c=>c.id===initialClass)?.id||gradeFive[0]?.id||"");
  const [query, setQuery] = useState("");
  const [skill, setSkill] = useState("all");
  const [statusFilter, setStatusFilter] = useState<"all" | TeachingStatus>("all");
  const [editing, setEditing] = useState("");
  const [form, setForm] = useState<Form>({ status: "in-progress", date: "", note: "" });
  const [message, setMessage] = useState("");
  const [term, setTerm] = useState<1 | 2>(1);

  const store = useAccountPreference<ClassTeachingRecords>(classId ? teachingKey(classId) : "teaching-outcomes-v1:none");
  const planState = useGradeFivePlan(year);
  const scheduleStore = useAccountPreference<{schedule?:string;scheduleGrid?:LessonSchedule}>("daily-dashboard:v1");
  const invalid = store.ready && store.value !== null && !validClassTeachingRecords(store.value, classId);
  const records = store.ready && !invalid ? (store.value ?? emptyClassRecords(classId)) : null;

  const visible = useMemo(() => {
    const needle = fold(query.trim());
    return officialGradeFiveOutcomes.filter((item) => {
      if (skill !== "all" && item.fieldSkill !== skill) return false;
      const status = recordFor(records, item.code)?.status ?? "not-started";
      if (statusFilter !== "all" && status !== statusFilter) return false;
      return !needle || fold(`${item.code} ${item.title} ${item.fieldSkill}`).includes(needle);
    });
  }, [query, skill, statusFilter, records]);
  const groups = teachingOutcomeGroups(visible.map(item => item.code), planState.plan, year);
  const filtering = !!query.trim() || skill !== "all" || statusFilter !== "all";

  const totals = { "not-started": 0, "in-progress": 0, done: 0 } as Record<TeachingStatus, number>;
  for (const item of officialGradeFiveOutcomes) totals[recordFor(records, item.code)?.status ?? "not-started"] += 1;

  function startEdit(code: string) {
    const current = recordFor(records, code);
    setForm({ status: current?.status ?? "in-progress", date: current?.date ?? "", note: current?.note ?? "" });
    setEditing(code);
    setMessage("");
  }

  async function quickStatus(code:string,nextStatus:TeachingStatus,groupId:string){
    if(!records||store.busy||editing)return;
    const current=recordFor(records,code);if((current?.status??"not-started")===nextStatus)return;
    let proposedDate=nextStatus==="not-started"?"":current?.date??"";
    if(nextStatus==="done"){
      try{
        if(!scheduleStore.ready)throw Error("Ders programı henüz yüklenemedi; tarihi elle gir.");
        const today=new Intl.DateTimeFormat("en-CA",{timeZone:"Europe/Istanbul",year:"numeric",month:"2-digit",day:"2-digit"}).format(new Date());
        proposedDate=plannedTeachingDate({outcome:code,classId,year,plan:planState.plan,themeId:groupId.includes(":")?groupId.slice(groupId.indexOf(":")+1):"unmapped",schedule:typeof scheduleStore.value?.schedule==="string"?scheduleStore.value.schedule:"",scheduleGrid:scheduleStore.value?.scheduleGrid,today});
      }catch(error){startEdit(code);setForm({status:nextStatus,date:"",note:current?.note??""});setMessage(error instanceof Error?error.message:"Tarihi elle seç.");return;}
    }
    try{
      const next=upsertTeachingRecord(records,{outcome:code,status:nextStatus,date:proposedDate,note:current?.note??"",...(nextStatus==="done"?{dateSource:"plan-timetable" as const}:{})},new Date().toISOString());
      if(new TextEncoder().encode(JSON.stringify(next)).length>150000)throw Error("Kayıt sınırına ulaşıldı. Geçmiş korunuyor.");
      if(await store.save(next))setMessage(`${code}: ${teachingStatusLabels[nextStatus]}${nextStatus==="done"?` · ${date(proposedDate)} (plan ve ders programına göre önerilen tarih; ayrıntıdan değiştirebilirsin)`:""}.`);
    }catch(error){setMessage(error instanceof Error?error.message:"Kayıt yapılamadı.");}
  }

  async function save() {
    if (!records || !editing || store.busy) return;
    try {
      const next = upsertTeachingRecord(records, { outcome: editing, ...form }, new Date().toISOString());
      if (new TextEncoder().encode(JSON.stringify(next)).length > 150000) throw new Error("Kayıt sınırına ulaşıldı.");
      if (await store.save(next)) {
        setEditing("");
        setMessage(`${editing} için ${gradeFive.find((item) => item.id === classId)?.name ?? classId} şubesinin durumu hesabına kaydedildi.`);
      }
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Kayıt yapılamadı.");
    }
  }

  async function markEligibleDone(codes: string[], groupId: string) {
    if (!records || store.busy || editing || !scheduleStore.ready || planState.loading) return;
    const today = new Intl.DateTimeFormat("en-CA", {timeZone:"Europe/Istanbul",year:"numeric",month:"2-digit",day:"2-digit"}).format(new Date());
    const updatedAt = new Date().toISOString();
    let next = records;
    let count = 0;
    try {
      for (const code of new Set(codes)) {
        const current = recordFor(next, code);
        if (current?.status === "done") continue;
        let proposedDate: string;
        try {
          proposedDate = plannedTeachingDate({outcome:code,classId,year,plan:planState.plan,themeId:groupId.includes(":")?groupId.slice(groupId.indexOf(":")+1):"unmapped",schedule:typeof scheduleStore.value?.schedule==="string"?scheduleStore.value.schedule:"",scheduleGrid:scheduleStore.value?.scheduleGrid,today});
        } catch { continue; }
        next = upsertTeachingRecord(next, {outcome:code,status:"done",date:proposedDate,note:current?.note??"",dateSource:"plan-timetable"}, updatedAt);
        count++;
      }
      if (!count) { setMessage("Bu listedeki çıktılardan topluca işaretlenebilecek yeni bir çıktı yok. Uygun tarihi bulunmayanlar değiştirilmedi."); return; }
      if (new TextEncoder().encode(JSON.stringify(next)).length > 150000) throw Error("Kayıt sınırına ulaşıldı. Değişiklikler kaydedilmedi.");
      if (await store.save(next)) setMessage(`${count} çıktı işlendi olarak hesabına kaydedildi. Tarihler plan ve ders programına göre önerildi; uygun tarihi bulunmayanlar ve zaten işlenenler değiştirilmedi.`);
    } catch (error) { setMessage(error instanceof Error ? error.message : "Kayıt yapılamadı."); }
  }

  if (!gradeFive.length) return <p className="ui-panel text-sm">Hesabında 5. sınıf şubesi bulunamadı.</p>;

  return (
    <section className="space-y-5" aria-label="İşlenen öğrenme çıktıları">
      <div className="ui-panel space-y-2">
        <h2 className="text-xl font-bold">İşlenen öğrenme çıktıları · 5. sınıf Türkçe</h2>
        <p className="text-sm text-slate-600">Her şubenin kaydı ayrı tutulur ve hesabında saklanır. Yıllık plan yalnızca planlanan zamanı gösterir; bir çıktıyı otomatik olarak “İşlendi” yapmaz. Durumları sen güncellersin.</p>
      </div>

      <div className="flex flex-wrap gap-2" role="group" aria-label="Şube seçimi">
        {gradeFive.map((item) => (
          <button key={item.id} type="button" aria-pressed={item.id === classId} onClick={() => { setClassId(item.id);const query=new URLSearchParams(window.location.search);query.set("classId",item.id);window.history.replaceState(window.history.state,"",window.location.pathname+"?"+query.toString()); setEditing(""); setMessage(""); }}
            className={`rounded-xl border-2 px-4 py-2 text-sm font-semibold ${item.id === classId ? "border-blue-600 bg-blue-50" : "border-slate-200 bg-white"}`}>{item.name}</button>
        ))}
      </div>

      {!store.ready && <p className="text-sm" role="status">Şube kayıtları yükleniyor…</p>}
      {store.message && <p className="text-sm" role="status">{store.message}</p>}
      {invalid && <p role="alert" className="rounded-xl border border-red-300 bg-red-50 p-3 text-sm">Bu şubenin kayıtları okunamadı; mevcut kayıtların üzerine yazılmadı. Düzenleme kapalı.</p>}

      <div className="ui-panel space-y-3">
        <div className="grid gap-3 md:grid-cols-[1fr_1fr_auto]">
          <label className="text-sm font-semibold">Dönem ve tema düzeni için yıllık plan
            <select className={`${field} mt-1 font-normal`} value={planState.planId} onChange={(event) => planState.setPlanId(event.target.value || "none")} disabled={!planState.plans.length}>
              <option value="">{planState.plans.length ? "Plan seçilmedi" : "Bu yıl için kayıtlı 5. sınıf planı yok"}</option>
              {planState.plans.map((item) => <option key={item.fileId} value={item.fileId}>{item.title}</option>)}
            </select>
          </label>
          <p className="self-end text-xs text-slate-500">{planState.loading ? "Plan yükleniyor…" : planState.problem || planState.message || "Plan yalnızca bilgi amaçlıdır."}</p>
          <p className="self-end text-sm">
            <span className={`${chip} mr-1 ${statusStyle.done}`}>{totals.done} işlendi</span>
            <span className={`${chip} mr-1 ${statusStyle["in-progress"]}`}>{totals["in-progress"]} işleniyor</span>
            <span className={`${chip} ${statusStyle["not-started"]}`}>{totals["not-started"]} işlenmedi</span>
          </p>
        </div>
        <div className="grid gap-3 md:grid-cols-[1fr_220px_200px]">
          <input className={field} placeholder="Kod, ad veya alan ara" aria-label="Çıktı ara" value={query} onChange={(event) => setQuery(event.target.value)} />
          <select className={field} aria-label="Dil becerisi alanı" value={skill} onChange={(event) => setSkill(event.target.value)}>
            <option value="all">Tüm alanlar</option>
            {fieldSkills.map((item) => <option key={item} value={item}>{item}</option>)}
          </select>
          <select className={field} aria-label="Durum" value={statusFilter} onChange={(event) => setStatusFilter(event.target.value as "all" | TeachingStatus)}>
            <option value="all">Tüm durumlar</option>
            {(Object.keys(teachingStatusLabels) as TeachingStatus[]).map((item) => <option key={item} value={item}>{teachingStatusLabels[item]}</option>)}
          </select>
        </div>
        <p className="text-xs text-slate-500" role="status">{visible.length} farklı çıktı. Bir çıktı birden fazla temada yer alabilir; işlenme kaydı şube için tektir.</p>
      </div>


      {message && <p role="status" className="rounded-xl border border-blue-200 bg-blue-50 p-3 text-sm">{message}</p>}
      <div className="flex gap-2" role="group" aria-label="Dönem seçimi">{([1, 2] as const).map(value => <button key={value} type="button" aria-pressed={term === value} className={`rounded-xl border-2 px-5 py-3 font-semibold ${term === value ? "border-blue-600 bg-blue-50" : "border-slate-200"}`} onClick={() => setTerm(value)}>{value}. dönem · {new Set(groups.filter(g => g.term === value).flatMap(g => g.codes)).size} çıktı</button>)}</div>
      <p className="text-sm text-slate-600">Temayı, ardından öğrenme alanını aç. Çıktının sağındaki “Henüz işlenmedi” seçeneğinden “İşlendi” seç. Her seçim otomatik olarak hesabına kaydedilir; ayrıca toplu Kaydet düğmesine basman gerekmez. Tarih önerilemezse açılan ayrıntıda tarihi girip Kaydet düğmesine bas.</p>
      {!groups.some(group => group.term === term) && <p className="text-sm">{term}. dönem için bu filtrelerle eşleşen tema yok.</p>}
      {groups.filter(group => group.term === term || group.term === null).map(group => <AppDisclosure key={`${classId}:${planState.planId}:${term}:${group.id}:${filtering}`} open={filtering || group.codes.includes(editing) ? true : undefined} className="ui-panel">
        <DisclosureTitle className="flex flex-wrap items-center justify-between gap-2 font-semibold"><span>{group.term === null && group.id !== "unmapped" ? "Dönemi belirlenemedi · " : ""}{group.title}</span><span className="text-sm font-normal">{group.codes.length} çıktı · {group.codes.filter(code => recordFor(records, code)?.status === "done").length} çıktının işlenme kaydı var</span></DisclosureTitle>
        {group.dates && <p className="my-2 text-xs text-slate-500">{group.dates}</p>}
        <p className="my-2 text-xs text-slate-500">Aynı çıktı kodunun bu şubedeki kaydı bütün temalarda gösterilir. Önceki temada işlenen bir çıktı burada da kayıtlı görünebilir; bu, bu temanın tamamlandığı anlamına gelmez.</p>
        {!group.verified && <p className="my-2 text-xs text-amber-800">Tema eşleşmesi henüz doğrulanmamış veya dönem bilgisi belirlenememiş. İşlenme kaydı bundan bağımsızdır.</p>}
        <TeachingAreaGroups outcomes={visible.filter(outcome => group.codes.includes(outcome.code))} expanded={filtering} editing={editing} doneCodes={records?.records.filter(record => record.status === "done").map(record => record.outcome) ?? []}>{areaOutcomes => (
        <div><ul className="mt-3 space-y-2">
        {areaOutcomes.map((outcome) => {
          const record = recordFor(records, outcome.code);
          const status: TeachingStatus = record?.status ?? "not-started";
          const presence = planPresence(outcome.code, planState.plan);
          let planSelectable = false;
          let planSelectionReason = "";
          const checkingPlanSelection = !records || !scheduleStore.ready || planState.loading;
          if (records && scheduleStore.ready && !planState.loading) {
            try {
              plannedTeachingDate({outcome:outcome.code,classId,year,plan:planState.plan,themeId:group.id.includes(":")?group.id.slice(group.id.indexOf(":")+1):"unmapped",schedule:typeof scheduleStore.value?.schedule==="string"?scheduleStore.value.schedule:"",scheduleGrid:scheduleStore.value?.scheduleGrid,today:new Intl.DateTimeFormat("en-CA",{timeZone:"Europe/Istanbul",year:"numeric",month:"2-digit",day:"2-digit"}).format(new Date()),random:()=>0});
              planSelectable = true;
            } catch (error) { planSelectionReason = error instanceof Error ? error.message : "Bu tema için uygun plan ve ders günü bulunamadı."; }
          }
          const planText = !planState.planId ? "Plan seçilmedi" : planState.loading ? "Yükleniyor…" : !planState.plan ? "Plan okunamadı" : presence.state === "present" ? "Evet" : "Hayır";
          return (
            <li key={outcome.code}>
              <AppDisclosure open={editing === outcome.code ? true : undefined} className={`rounded-xl border p-3 ${planSelectable ? "border-emerald-300 bg-emerald-50" : "bg-white"}`}>
              <DisclosureTitle className="flex flex-wrap items-center gap-2 text-sm">
                <strong>{outcome.code}</strong>
                <span className={`${wrap} min-w-0 flex-1`}>{outcome.title}</span>
                {checkingPlanSelection ? <span className={`${chip} bg-slate-100 text-slate-600`}>Plan kontrol ediliyor…</span> : <span title={planSelectable ? "Bu tema için plan ve ders programına uygun tarih bulunuyor." : planSelectionReason} className={`${chip} ${planSelectable ? "bg-emerald-100 text-emerald-900" : "bg-red-100 text-red-800"}`}>{planSelectable ? "Plana göre seçilebilir" : "Plana göre seçilemez"}</span>}
                <select aria-label={`${outcome.code} işlenme durumu`} title="İşlendi seçilince tarih plan ve ders programına göre önerilir" className={`${chip} ${statusStyle[status]} cursor-pointer border-0 pr-6`} disabled={!records || store.busy || !!editing} value={status} onClick={event=>event.stopPropagation()} onKeyDown={event=>event.stopPropagation()} onChange={event=>void quickStatus(outcome.code,event.target.value as TeachingStatus,group.id)}>{(Object.keys(teachingStatusLabels) as TeachingStatus[]).map(value=><option key={value} value={value}>{teachingStatusLabels[value]}</option>)}</select>
              </DisclosureTitle>
              <div className="mt-3 space-y-3">
              <span className="status-badge">{outcome.fieldSkill}</span>
              <dl className="grid gap-2 text-sm md:grid-cols-4">
                <div><dt className="text-xs font-semibold text-slate-500">Planda bulunuyor</dt><dd>{planText}{presence.state === "present" && !presence.verified ? " (tema eşleşmesi doğrulanmadı)" : ""}</dd></div>
                <div><dt className="text-xs font-semibold text-slate-500">Planlanan tarih</dt><dd className={wrap}>{presence.state === "present" ? presence.ranges : "—"}</dd></div>
                <div><dt className="text-xs font-semibold text-slate-500">Fiilî işlenme ({status === "in-progress" ? "başlangıç" : "tarih"})</dt><dd>{teachingStatusLabels[status]} · {date(record?.date ?? "")}{record?.dateSource === "plan-timetable" && <span className="block text-xs text-amber-800">Plan ve ders programına göre önerilen tarih; kesin tarihi biliyorsan düzenleyebilirsin.</span>}</dd></div>
                <div><dt className="text-xs font-semibold text-slate-500">Son güncelleme</dt><dd>{record ? stamp(record.updatedAt) : "Kayıt yok"}</dd></div>
              </dl>
              {record?.note && <p className={`${wrap} rounded-lg bg-slate-50 p-2 text-sm`}>{record.note}</p>}
              {!!records?.history?.some(item => item.outcome === outcome.code) && <details className="text-sm"><summary className="cursor-pointer font-semibold">Önceki işlenme kayıtları</summary>{records.history.filter(item => item.outcome === outcome.code).map((item, index) => <p className={wrap} key={index}>{teachingStatusLabels[item.status]} · {date(item.date)} · {item.note} · {stamp(item.updatedAt)}</p>)}</details>}
              <AppDisclosure className="bg-white">
                <DisclosureTitle className="cursor-pointer text-sm font-semibold">Resmî süreç bileşenleri ({outcome.processComponents.length})</DisclosureTitle>
                {outcome.processComponents.length
                  ? <ol className="space-y-2 text-sm">{outcome.processComponents.map((component) => <li key={component.id} className={wrap}><strong>{component.letter})</strong> {component.text}</li>)}</ol>
                  : <p className="text-sm">Bu çıktı için programda resmî süreç bileşeni yoktur.</p>}
              </AppDisclosure>
              {editing === outcome.code
                ? (
                  <div className="space-y-3 rounded-xl border border-blue-200 bg-blue-50 p-3">
                    <div className="grid gap-3 md:grid-cols-2">
                      <label className="text-sm font-semibold">Durum
                        <select className={`${field} mt-1 font-normal`} value={form.status} onChange={(event) => { const next = event.target.value as TeachingStatus; setForm({ ...form, status: next, date: next === "not-started" ? "" : form.date }); }}>
                          {(Object.keys(teachingStatusLabels) as TeachingStatus[]).map((item) => <option key={item} value={item}>{teachingStatusLabels[item]}</option>)}
                        </select>
                      </label>
                      <label className="text-sm font-semibold">{form.status === "done" ? "İşlenme tarihi (zorunlu)" : "Başlangıç tarihi (isteğe bağlı)"}
                        <DateInput className={`${field} mt-1 font-normal`} disabled={form.status === "not-started"} value={form.date} onChange={(event) => setForm({ ...form, date: event.target.value })} />
                      </label>
                    </div>
                    <label className="block text-sm font-semibold">Açıklama (isteğe bağlı)
                      <textarea className={`${field} mt-1 font-normal`} rows={2} maxLength={500} value={form.note} onChange={(event) => setForm({ ...form, note: event.target.value })} />
                    </label>
                    <div className="flex gap-2">
                      <button type="button" className="ui-button ui-button-primary" disabled={store.busy} onClick={() => void save()}>Kaydet</button>
                      <button type="button" className="ui-button ui-button-secondary" onClick={() => setEditing("")}>Vazgeç</button>
                    </div>
                  </div>
                )
                : <button type="button" className="ui-button ui-button-secondary" disabled={!records || store.busy} onClick={() => startEdit(outcome.code)}>Durumu güncelle</button>}
              </div></AppDisclosure>
            </li>
          );
        })}
        </ul></div>)}</TeachingAreaGroups>
        <div className="px-4 pb-4 pt-3 sm:px-5">
        <button type="button" className="ui-button ui-button-primary max-w-full whitespace-normal text-left" disabled={!records || store.busy || !!editing || !scheduleStore.ready || planState.loading} onClick={() => void markEligibleDone(group.codes, group.id)}>{store.busy ? "Kaydediliyor…" : "Bu temadaki uygun çıktıların tümünü işlendi seç"}</button>
        <p className="mt-2 text-xs text-slate-500">Bu temanın bütün öğrenme alanlarındaki yeşil çıktılar otomatik kaydedilir. Bugün veya öncesinde ders programına uyan plan günü bulunmayan çıktılar ve zaten işlenenler değiştirilmez. İleri tarihli temalar zamanı gelince yeşil görünür.</p>
        </div>
        </AppDisclosure>)}
        {!visible.length && <p className="text-sm">Bu ölçütlere uyan çıktı yok.</p>}
    </section>
  );
}
