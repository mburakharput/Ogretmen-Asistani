"use client";
import Link from "next/link";
import useAccountPreference from "./usePreparationPreference";
import { teachingKey, validClassTeachingRecords, type ClassTeachingRecords } from "./teaching-outcomes-model";
import type { Scenario } from "./model";
export default function GradeFiveScenarioRecommendations({ classId, date, scenarios }: { classId: string; date: string; scenarios: Scenario[] }) {
  const store = useAccountPreference<ClassTeachingRecords>(teachingKey(classId));
  const records = store.ready && validClassTeachingRecords(store.value, classId) ? store.value.records : [];
  return <section className="space-y-2 rounded-xl border bg-blue-50 p-4"><h3 className="font-bold">Şubenin ortak işlenme kayıtları</h3><p className="text-sm">Sınavdan önce tamamlandığı kaydedilen çıktılar esas alınır. Yıllık plan işlenmiş sayılmaz.</p>
    {!store.ready && <p role="status">{store.message || "Kayıtlar yükleniyor…"}</p>}
    {scenarios.map(s => <p className="text-sm" key={s.id}>{s.title}: {s.requirements.filter(r => records.some(e => e.outcome === r.outcome && e.status === "done" && e.date < date)).length}/{s.requirements.length} çıktı sınavdan önce işlendi.</p>)}
    <Link className="text-sm underline" href="/sinavlar/islenen-ciktilar">İşlenme durumlarını düzenle veya eski plan kayıtlarını aktar</Link>
  </section>;
}
