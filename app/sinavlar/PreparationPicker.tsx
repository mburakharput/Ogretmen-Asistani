"use client";
import DateInput from "../components/DateInput";
import Link from "next/link";
import { classes } from "../data/school";
import type { PreparationContext } from "./exam-preparation";
import useExamPreparation from "./useExamPreparation";
export default function PreparationPicker({ value, onChange, disabled }: { value: PreparationContext; onChange: (value: PreparationContext) => void; disabled: boolean }) {
  const preparation = useExamPreparation(value);
  const field = "mt-1 w-full rounded border bg-white p-2";
  const change = (patch: Partial<PreparationContext>) => onChange({ ...value, scenarioId: "", ...patch });
  return <fieldset disabled={disabled} className="space-y-3 rounded-xl border bg-white p-4"><legend className="font-bold">Soru üretimi için sınav kapsamı · 5. sınıf Türkçe</legend>
    <p className="text-sm">İşlenme kayıtlarını ve resmî senaryoyu kontrol et. Yalnızca senaryodaki çıktılar için soru üretilir.</p>
    <div className="grid gap-3 sm:grid-cols-4">
      <label>Şube<select className={field} value={value.classId} onChange={e => change({ classId: e.target.value })}><option value="">Şube seçin</option>{classes.filter(c => c.grade === 5 && c.branch === "Türkçe").map(c => <option key={c.id} value={c.id}>{c.name}</option>)}</select></label>
      <label>Sınav tarihi<DateInput className={field} value={value.examDate} onChange={e => change({ examDate: e.target.value })}/></label>
      <label>Dönem<select className={field} value={value.term} onChange={e => change({ term: Number(e.target.value) })}>{[1, 2].map(n => <option key={n} value={n}>{n}. dönem</option>)}</select></label>
      <label>Yazılı<select className={field} value={value.examNumber} onChange={e => change({ examNumber: Number(e.target.value) })}>{[1, 2, 3, 4].map(n => <option key={n} value={n}>{n}. yazılı</option>)}</select></label>
    </div>
    <label className="block">MEB senaryosu · {value.year}<select className={field} value={value.scenarioId} onChange={e => change({ scenarioId: e.target.value })}><option value="">Senaryo seçin</option>{preparation.scenarios.map(s => <option key={s.id} value={s.id}>{s.title} · {s.verification === "verified" ? "Doğrulandı" : "Doğrulanmadı"}</option>)}</select></label>
    <p role="status" className="text-sm">{preparation.problem || "Kapsam uygun. Her üretim isteğinde hesap kayıtları yeniden doğrulanır."}</p>
    <nav className="flex flex-wrap gap-3 text-sm underline"><Link href="/sinavlar/islenen-ciktilar">1. İşlenme kayıtları</Link><Link href="/sinavlar/meb-senaryolari">2. MEB senaryoları</Link><Link href="/sinavlar/kapsam-kontrolu">3. Kapsam kontrolü</Link></nav>
  </fieldset>;
}
