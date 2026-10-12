"use client";
import Link from "next/link";
import {useSearchParams} from "next/navigation";
import {preparationQuery} from "./preparation-navigation";
import MebScenarioImport from "./MebScenarioImport";
import type {Scenario} from "./model";
import ScenarioExamGroups from "./ScenarioExamGroups";
import LegacyScenarioCatalog from "./LegacyScenarioCatalog";
import { useState,type ReactNode } from "react";
import { AppDisclosure, DisclosureTitle } from "../components/AppDisclosure";
import { officialGradeFiveOutcomes } from "./meb-2026-official-catalog";
import useAccountPreference from "./usePreparationPreference";
import {
  addScenario,
  sameScenarioRequirements,
  catalogBytes,
  draftErrors,
  draftFromExisting,
  draftOf,
  emptyScenarioCatalog,
  officialScenarioSourceError,
  reviseScenario,
  scenarioCatalogKey,
  scenarioCatalogMaxBytes,
  scopeItemStatus,
  validScenarioCatalog,
  verificationLabels,
  verifyScenario,
  type ExistingScenarioInput,
  type ScenarioCatalog,
  type ScenarioDraft,
  type ScenarioRecord,
} from "./meb-scenario-catalog-model";

const field = "w-full rounded-xl border border-slate-300 bg-white p-3 text-sm";
const chip = "inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold";
const wrap = "min-w-0 [overflow-wrap:anywhere]";
const titles = new Map(officialGradeFiveOutcomes.map((item) => [item.code, item.title]));
const stamp = (value: string) => new Date(value).toLocaleString("tr-TR", { dateStyle: "short", timeStyle: "short" });

const blank = (year: string): ScenarioDraft => ({
  id: "", year, grade: 5, subject: "Türkçe", term: 1, examNumber: 1, title: "", sourceUrl: "", sourceDocument: "", origin: "manual",
  requirements: [{ outcome: "", count: 1 }], scopeItems: [], restrictions: "",
});

export default function MebScenarioCatalog({ year, existing,legacyRecords,legacyDisabled,onLegacyImport,legacyManualEditor,onGradeChange }: { year: string; existing: ExistingScenarioInput[];legacyRecords:Scenario[];legacyDisabled:boolean;onLegacyImport:(rows:Scenario[])=>boolean|Promise<boolean>;legacyManualEditor:ReactNode;onGradeChange:(grade:number)=>boolean }) {
 const preparation=preparationQuery(new URLSearchParams(useSearchParams().toString()));
  const [grade,setGrade]=useState(5);
  const [selectedScenario,setSelectedScenario]=useState(preparation.get("scenarioId")||"");
  const [expandedScenario,setExpandedScenario]=useState("");
  function selectScenario(record:ScenarioRecord){setSelectedScenario(record.id);const q=new URLSearchParams(window.location.search);q.set("scenarioId",record.id);q.set("year",record.year);q.set("term",String(record.term));q.set("examNumber",String(record.examNumber));q.delete("questionScope");window.history.replaceState(window.history.state,"","/sinavlar/meb-senaryolari?"+q.toString());}
  const store = useAccountPreference<ScenarioCatalog>(scenarioCatalogKey);
  const invalid = store.ready && store.value !== null && !validScenarioCatalog(store.value);
  const catalog = store.ready && !invalid ? (store.value ?? emptyScenarioCatalog()) : null;
  const [draft, setDraft] = useState<ScenarioDraft | null>(null);
  const [editingId, setEditingId] = useState("");
  const [reason, setReason] = useState("");
  const [message, setMessage] = useState("");

  async function persist(next: ScenarioCatalog, done: string) {
    if (catalogBytes(next) > scenarioCatalogMaxBytes) {
      setMessage("Senaryo kataloğu kayıt sınırına ulaştı; yeni değişiklik kaydedilmedi, mevcut kayıtlar ve geçmiş korunuyor.");
      return false;
    }
    if (await store.save(next)) {
      setMessage(done);
      return true;
    }
    return false;
  }

  async function submit() {
    if (!catalog || !draft) return;
    try {
      const now = new Date().toISOString();
      const next = editingId ? reviseScenario(catalog, draft, reason, now) : addScenario(catalog, { ...draft, id: `manual-${crypto.randomUUID()}` }, now);
      if (await persist(next, editingId ? "Senaryo güncellendi; önceki sürüm geçmişte saklandı." : "Senaryo eklendi (Doğrulanmadı).")) {
        setDraft(null); setEditingId(""); setReason("");
      }
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Kayıt yapılamadı.");
    }
  }

  async function verify(id: string) {
    if (!catalog) return;
    if (!window.confirm("Senaryodaki kaynak bilgisi, soru dağılımı ve eşleşmeleri resmî belgeyle karşılaştırdın mı? Doğrulandı olarak işaretlenecek.")) return;
    try {
      await persist(verifyScenario(catalog, id, new Date().toISOString()), "Senaryo doğrulandı olarak işaretlendi.");
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Doğrulanamadı.");
    }
  }

  async function importScenarios(incoming: ExistingScenarioInput[]) {
    if (!catalog || store.busy || draft) return false;
    try {
      const drafts = incoming.flatMap(input => { const row = draftFromExisting(input); return row ? [row] : []; });
      if (!drafts.length) throw Error("Bu dosyada tanınabilen 5. sınıf Türkçe senaryosu bulunamadı.");
      const changes = drafts.filter(row => { const old = catalog.records.find(item => item.id === row.id); return old && !sameScenarioRequirements(old.requirements, row.requirements); });
      if (changes.length && !window.confirm(changes.map(row => { const old = catalog.records.find(item => item.id === row.id)!; return `${row.title}: ${old.requirements.map(item=>item.outcome+":"+item.count).join(", ")} → ${row.requirements.map(item=>item.outcome+":"+item.count).join(", ")}`; }).join("\n") + "\nBu dağılımlar güncellensin mi? Önceki sürümler saklanır; doğrulamaları kaldırılır.")) return false;
      let next = catalog;
      const now = new Date().toISOString();
      for (const row of drafts) {
        const old = next.records.find(item => item.id === row.id);
        if (!old) next = addScenario(next, row, now);
        else if (!sameScenarioRequirements(old.requirements, row.requirements)) next = reviseScenario(next, {...draftOf(old), requirements:row.requirements, sourceUrl:row.sourceUrl, sourceDocument:row.sourceDocument}, "Öğretmenin incelediği Excel/önceki kayıt dağılımıyla güncellendi.", now);
      }
      return await persist(next, "5. sınıf senaryoları kataloğa alındı. Yeni ve değişen kayıtları resmî kaynakla karşılaştırıp doğrula.");
    } catch (error) { setMessage(error instanceof Error ? error.message : "Aktarım yapılamadı."); return false; }
  }
  const missing = existing.filter(input => { const row = draftFromExisting(input); return row && !catalog?.records.some(record => record.id === row.id); });

  const errors = draft ? draftErrors(draft) : [];
  const update = (patch: Partial<ScenarioDraft>) => setDraft((current) => (current ? { ...current, ...patch } : current));

  return (
    <><div className="mb-5"><MebScenarioImport disabled={!catalog || store.busy || !!draft || legacyDisabled} onImport={async incoming=>{
      const five=incoming.filter(row=>row.grade===5),other=incoming.filter(row=>[6,7,8].includes(row.grade));
      if(five.length&&!await importScenarios(five))return false;
      if(other.length&&!await onLegacyImport(other)){setMessage("6–8. sınıf kayıtları kaydedilemedi. 5. sınıf aktarımı tamamlandıysa korunuyor; hesap kayıt durumunu kontrol et.");return false;}
      return five.length+other.length>0;
    }}/></div><div className="mb-5 flex flex-wrap gap-3" aria-label="Sınıf seçimi">{[5,6,7,8].map(number=><button type="button" key={number} aria-pressed={grade===number} disabled={!!draft||store.busy} onClick={()=>{if(number!==grade&&onGradeChange(number))setGrade(number);}} className={`rounded-xl px-6 py-3 font-semibold ${grade===number?"bg-blue-600 text-white shadow-md":"border border-slate-200 bg-white text-slate-600 hover:bg-blue-50"}`}>{number}. Sınıf</button>)}</div>
    {grade!==5?<LegacyScenarioCatalog key={grade} grade={grade} year={year} records={legacyRecords} disabled={legacyDisabled} manualEditor={legacyManualEditor}/>: (
    <section className="space-y-5" aria-label="MEB senaryoları">
      {!store.ready && <p className="text-sm" role="status">Senaryo kataloğu yükleniyor…</p>}
      {store.message && <p className="text-sm" role="status">{store.message}</p>}
      {invalid && <p role="alert" className="rounded-xl border border-red-300 bg-red-50 p-3 text-sm">Senaryo kataloğu okunamadı; kayıtların üzerine yazılmadı. Düzenleme kapalı.</p>}
      {message && <p role="status" className="rounded-xl border border-blue-200 bg-blue-50 p-3 text-sm">{message}</p>}

      {!!missing.length && <button type="button" className="ui-button ui-button-secondary" disabled={!catalog || store.busy || !!draft} onClick={()=>void importScenarios(missing)}>Önceki {missing.length} kaydı koruyarak kataloğa al</button>}

      <div className="flex flex-wrap items-center justify-between gap-3">
        <h3 className="text-lg font-bold">Katalog ({catalog?.records.length ?? 0} senaryo)</h3>
        <button type="button" className="ui-button ui-button-primary" disabled={!catalog || !!draft} onClick={() => { setDraft(blank(year)); setEditingId(""); setReason(""); setMessage(""); }}>Senaryoyu elle ekle</button>
      </div>

      {draft && (
        <div className="ui-panel space-y-4 border-blue-300">
          <h3 className="font-bold">{editingId ? "Senaryoyu güncelle" : "Senaryoyu elle ekle"}</h3>
          <p className="text-xs text-slate-500">Resmî belgedeki tabloyu olduğu gibi gir. Kaynakla eşleşmeyen veya kodu olmayan konu tanımlarını “Konu/içerik kapsamı” bölümüne yaz; sistem bunları tahminle bir çıktıya bağlamaz.</p>
          <div className="grid gap-3 md:grid-cols-4">
            <label className="text-sm font-semibold">Eğitim öğretim yılı<input className={`${field} mt-1 font-normal`} value={draft.year} onChange={(event) => update({ year: event.target.value })} /></label>
            <label className="text-sm font-semibold">Dönem<select className={`${field} mt-1 font-normal`} value={draft.term} onChange={(event) => update({ term: Number(event.target.value) })}><option value={1}>1. Dönem</option><option value={2}>2. Dönem</option></select></label>
            <label className="text-sm font-semibold">Yazılı sınav numarası<input className={`${field} mt-1 font-normal`} type="number" min={1} max={4} value={draft.examNumber} onChange={(event) => update({ examNumber: Number(event.target.value) })} /></label>
            <p className="self-end text-sm text-slate-600">5. sınıf · Türkçe</p>
          </div>
          <label className="block text-sm font-semibold">Senaryo adı/numarası<input className={`${field} mt-1 font-normal`} value={draft.title} onChange={(event) => update({ title: event.target.value })} /></label>
          <div className="grid gap-3 md:grid-cols-2">
            <label className="text-sm font-semibold">Resmî kaynak bağlantısı (https)<input className={`${field} mt-1 font-normal`} value={draft.sourceUrl} onChange={(event) => update({ sourceUrl: event.target.value })} /></label>
            <label className="text-sm font-semibold">Kaynak belge (ad, tarih, sayfa)<input className={`${field} mt-1 font-normal`} value={draft.sourceDocument} onChange={(event) => update({ sourceDocument: event.target.value })} /></label>
          </div>
          <div className="space-y-2">
            <h4 className="text-sm font-bold">Öğrenme çıktıları ve soru sayıları</h4>
            {draft.requirements.map((item, index) => (
              <div key={index} className="grid gap-2 md:grid-cols-[1fr_120px_auto]">
                <select className={field} aria-label="Öğrenme çıktısı" value={item.outcome} onChange={(event) => update({ requirements: draft.requirements.map((row, i) => (i === index ? { ...row, outcome: event.target.value } : row)) })}>
                  <option value="">Çıktı seç</option>
                  {officialGradeFiveOutcomes.map((outcome) => <option key={outcome.code} value={outcome.code}>{outcome.code} · {outcome.title.slice(0, 80)}</option>)}
                </select>
                <input className={field} type="number" min={1} max={100} aria-label="Soru sayısı" value={item.count} onChange={(event) => update({ requirements: draft.requirements.map((row, i) => (i === index ? { ...row, count: Number(event.target.value) } : row)) })} />
                <button type="button" className="ui-button ui-button-secondary" onClick={() => update({ requirements: draft.requirements.filter((_, i) => i !== index) })}>Sil</button>
              </div>
            ))}
            <button type="button" className="ui-button ui-button-secondary" onClick={() => update({ requirements: [...draft.requirements, { outcome: "", count: 1 }] })}>Çıktı satırı ekle</button>
          </div>
          <div className="space-y-2">
            <h4 className="text-sm font-bold">Konu/içerik kapsamı (isteğe bağlı)</h4>
            {draft.scopeItems.map((item, index) => (
              <div key={item.id} className="space-y-2 rounded-xl border border-slate-200 p-3">
                <input className={field} aria-label="Konu/içerik tanımı" placeholder="Kaynaktaki konu/içerik tanımı" value={item.text} onChange={(event) => update({ scopeItems: draft.scopeItems.map((row, i) => (i === index ? { ...row, text: event.target.value, mappingApproved: false } : row)) })} />
                <input className={field} aria-label="Eşleşen çıktı kodları" placeholder="Kaynak açıkça belirtiyorsa çıktı kodları (örn. T.O.5.6, T.O.5.7)" value={item.outcomeCodes.join(", ")} onChange={(event) => update({ scopeItems: draft.scopeItems.map((row, i) => (i === index ? { ...row, outcomeCodes: event.target.value.split(/[,\s]+/u).filter(Boolean), mappingApproved: false } : row)) })} />
                <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={item.mappingApproved} disabled={!item.outcomeCodes.length} onChange={(event) => update({ scopeItems: draft.scopeItems.map((row, i) => (i === index ? { ...row, mappingApproved: event.target.checked } : row)) })} /> Bu eşleşmeyi kaynakla karşılaştırıp onaylıyorum</label>
                <p className="text-xs text-slate-500">{scopeItemStatus(item)}</p>
                <button type="button" className="ui-button ui-button-secondary" onClick={() => update({ scopeItems: draft.scopeItems.filter((_, i) => i !== index) })}>Sil</button>
              </div>
            ))}
            <button type="button" className="ui-button ui-button-secondary" onClick={() => update({ scopeItems: [...draft.scopeItems, { id: crypto.randomUUID(), text: "", outcomeCodes: [], mappingApproved: false }] })}>Konu/içerik satırı ekle</button>
          </div>
          <label className="block text-sm font-semibold">Resmî kısıtlar (isteğe bağlı)<textarea className={`${field} mt-1 font-normal`} rows={2} maxLength={1500} value={draft.restrictions} onChange={(event) => update({ restrictions: event.target.value })} /></label>
          {editingId && <label className="block text-sm font-semibold">Değişiklik gerekçesi (zorunlu)<input className={`${field} mt-1 font-normal`} maxLength={300} value={reason} onChange={(event) => setReason(event.target.value)} /></label>}
          {editingId && <p className="text-xs text-amber-800">Kaynak, yıl, dönem/sınav veya soru dağılımı değişirse doğrulama kalkar; önceki sürüm geçmişte kalır.</p>}
          {!!errors.length && <ul className="list-disc pl-5 text-sm text-red-700" role="alert">{errors.map((item) => <li key={item}>{item}</li>)}</ul>}
          <div className="flex gap-2">
            <button type="button" className="ui-button ui-button-primary" disabled={store.busy || !!errors.length || (!!editingId && !reason.trim())} onClick={() => void submit()}>Kaydet</button>
            <button type="button" className="ui-button ui-button-secondary" onClick={() => { setDraft(null); setEditingId(""); }}>Vazgeç</button>
          </div>
        </div>
      )}

      <ScenarioExamGroups year={year} records={catalog?.records ?? []}>{(record: ScenarioRecord) => (
          <li key={record.id}>
            <AppDisclosure open={expandedScenario===record.id} className={`rounded-2xl border-2 bg-white p-4 ${selectedScenario===record.id?"border-blue-600 bg-blue-50":"border-slate-200"}`}>
              <DisclosureTitle aria-label={record.title+(selectedScenario===record.id?" · Seçili":" · Seç")} className="cursor-pointer" onClick={event=>{event.preventDefault();selectScenario(record);}}>
                <span className={`${wrap} flex-1`}>
                  <span className="block font-semibold">{record.title} {selectedScenario===record.id&&<span className={`${chip} bg-blue-100 text-blue-900`}>Seçili</span>}</span>
                  <span className={`${chip} mt-1 mr-2 bg-slate-100 text-slate-800`}>{record.year} · {record.term}. Dönem · {record.examNumber}. Yazılı</span>
                  <span className={`${chip} mt-1 ${record.verification === "verified" ? "bg-emerald-100 text-emerald-900" : "bg-amber-100 text-amber-900"}`}>{verificationLabels[record.verification]}</span>
                </span>
                <span className="rounded-full bg-emerald-50 px-3 py-1 text-sm font-semibold text-emerald-700">{record.requirements.reduce((sum,item)=>sum+item.count,0)} Soru</span>
                <button type="button" aria-label={record.title+" ayrıntılarını "+(expandedScenario===record.id?"kapat":"aç")} className="rounded-lg border px-3 py-2 text-sm" onClick={event=>{event.preventDefault();event.stopPropagation();setExpandedScenario(expandedScenario===record.id?"":record.id);}}>{expandedScenario===record.id?"⌃":"⌄"}</button>
              </DisclosureTitle>
              <div className="space-y-4">
                <dl className="space-y-2 text-sm">
                  <div className={wrap}><dt className="font-semibold">Resmî kaynak</dt><dd>{record.sourceUrl ? <a className="text-blue-700 underline" href={record.sourceUrl} target="_blank" rel="noopener noreferrer">{record.sourceUrl}</a> : "Bağlantı girilmedi"}{officialScenarioSourceError(record.sourceUrl) ? " (MEB/EBA kaynak bağlantısı gerekli; sınavda kullanılamaz)" : ""}</dd></div>
                  <div><dt className="font-semibold">Eklenme biçimi</dt><dd>{record.origin === "manual" ? "Elle girildi" : "Senaryolar sekmesindeki içe aktarmadan"} · sürüm {record.revision} · son güncelleme {stamp(record.updatedAt)}{record.verifiedAt ? ` · doğrulama ${stamp(record.verifiedAt)}` : ""}</dd></div>
                </dl>
                <table className="w-full text-left text-sm">
                  <thead><tr><th className="py-1 pr-2">Çıktı</th><th className="py-1 pr-2">Ad</th><th className="py-1">Soru</th></tr></thead>
                  <tbody>{record.requirements.map((item) => <tr key={item.outcome} className="border-t"><td className="py-1 pr-2 font-semibold">{item.outcome}</td><td className={`${wrap} py-1 pr-2`}>{titles.get(item.outcome) ?? "Resmî katalogda yok"}</td><td className="py-1">{item.count}</td></tr>)}</tbody>
                  <tfoot><tr className="border-t-2 bg-blue-50 font-bold"><th scope="row" colSpan={2} className="py-2 pr-2">Toplam soru</th><td className="py-2">{record.requirements.reduce((sum,item)=>sum+item.count,0)}</td></tr></tfoot>
                </table>
                {!!record.scopeItems.length && <div className="space-y-1 text-sm"><h4 className="font-bold">Konu/içerik kapsamı</h4>{record.scopeItems.map((item) => <p key={item.id} className={`${wrap} rounded-lg p-2 ${item.mappingApproved ? "bg-slate-50" : "border border-amber-300 bg-amber-50"}`}>{item.text} <span className="text-xs">· {item.outcomeCodes.join(", ") || "kod yok"} · {scopeItemStatus(item)}</span></p>)}</div>}
                {record.restrictions && <p className={`${wrap} rounded-lg bg-slate-50 p-2 text-sm`}><strong>Resmî kısıtlar: </strong>{record.restrictions}</p>}
                {!!record.history.length && (
                  <AppDisclosure className="rounded-2xl border border-slate-200 bg-white p-4">
                    <DisclosureTitle className="cursor-pointer text-sm font-semibold">Kayıt geçmişi ({record.history.length})</DisclosureTitle>
                    <ul className="space-y-2 text-sm">{[...record.history].reverse().map((entry) => <li key={entry.revision} className={wrap}><strong>Sürüm {entry.revision}</strong> · {stamp(entry.savedAt)} · {entry.reason}<br /><span className="text-xs text-slate-500">{entry.snapshot.year}, {entry.snapshot.term}. dönem {entry.snapshot.examNumber}. yazılı · {entry.snapshot.requirements.map((item) => `${item.outcome}:${item.count}`).join(" ")} · {verificationLabels[entry.snapshot.verification]}</span></li>)}</ul>
                  </AppDisclosure>
                )}
                <div className="flex flex-wrap gap-2">
                  {record.verification==="verified" && <Link className="ui-button ui-button-primary" href={"/sinavlar/kapsam-kontrolu?"+new URLSearchParams({...Object.fromEntries(preparation),scenarioId:record.id,year:record.year,term:String(record.term),examNumber:String(record.examNumber)}).toString()}>Bu senaryoyla kapsamı seç →</Link>}
                  <button type="button" className="ui-button ui-button-secondary" disabled={!!draft || store.busy} onClick={() => { setDraft(draftOf(record)); setEditingId(record.id); setReason(""); setMessage(""); }}>Düzenle</button>
                  {record.verification !== "verified" && <button type="button" className="ui-button ui-button-primary" disabled={store.busy || !!officialScenarioSourceError(record.sourceUrl)} onClick={() => void verify(record.id)}>Kaynakla karşılaştırdım, doğrula</button>}
                </div>
              </div>
            </AppDisclosure>
          </li>
        )}</ScenarioExamGroups>
      {catalog && !catalog.records.length && <p className="ui-panel text-sm">Katalogda henüz senaryo yok. Resmî belgeden ekleyin.</p>}
    </section>)} </>
  );
}
