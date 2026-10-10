"use client";
import { useState } from "react";
import { statusLabels, validLog, type TeachingLog } from "../planlama/plan-scope";
import useAccountPreference from "./useAccountPreference";
import { legacyTeachingCandidates, transferLegacyTeaching } from "./legacy-teaching-transfer";
import { teachingStatusLabels, type ClassTeachingRecords } from "./teaching-outcomes-model";
export default function LegacyTeachingTransfer({ classId, planId, records, busy, onSave }: { classId: string; planId: string; records: ClassTeachingRecords | null; busy: boolean; onSave: (data: ClassTeachingRecords) => Promise<boolean> }) {
  const old = useAccountPreference<TeachingLog>(`teaching-progress-v1:${classId}:${planId}`);
  const [message, setMessage] = useState("");
  const entries = validLog(old.value) ? legacyTeachingCandidates(old.value) : [];
  async function transfer(index: number) {
    if (!records || busy) return;
    if (await onSave(transferLegacyTeaching(records, entries[index], new Date().toISOString()))) setMessage("Seçilen kayıt ortak şube kaynağına aktarıldı. Eski kayıt korunuyor.");
  }
  return <details className="ui-panel space-y-3"><summary className="cursor-pointer font-semibold">Eski plan öğretim kayıtlarını incele ve aktar</summary>
    <p className="text-sm">Yalnız seçilen plan ve şubenin kayıtları gösterilir. Mevcut şube kaydı varsa seçtiğin kayıt onun yerini alır; tarih ve notu karşılaştırıp açıkça onayla. Eski plandaki gözlemler silinmez. Listede olmayan kodlara başka çıktı atanmaz.</p>
    {!old.ready && <p role="status">{old.message || "Eski kayıtlar yükleniyor…"}</p>}
    {old.ready && old.value !== null && !validLog(old.value) && <p role="alert">Eski kayıtlar okunamadı; aktarım kapalı.</p>}
    {old.ready && old.value === null && <p>Bu plan ve şube için eski kayıt yok.</p>}
    {validLog(old.value) && <p className="text-sm">{old.value.entries.length} eski gözlemden {entries.length} tanesi resmî 5. sınıf koduyla eşleşiyor.</p>}
    {entries.map((entry, index) => { const current = records?.records.find(r => r.outcome === entry.outcome); return <div className="rounded border p-3 text-sm" key={index}><p>{entry.outcome} · {statusLabels[entry.status]} · {entry.date} · {entry.note}</p><p>Ortak şube kaydı: {current ? `${teachingStatusLabels[current.status]} · ${current.date} · ${current.note}` : "Yok"}</p><button className="mt-2 rounded border px-3 py-2" disabled={!records || busy} onClick={() => { if (window.confirm(`${entry.outcome} için bu eski gözlemi ortak şube kaydı olarak kullanmayı onaylıyor musun?`)) void transfer(index); }}>Bu kaydı onaylayıp aktar</button></div>; })}
    {message && <p role="status">{message}</p>}
  </details>;
}
