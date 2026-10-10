"use client";
import Link from "next/link";
export default function PreparationNavigation({ active }: { active: string }) {
  return <nav aria-label="Sınav hazırlama adımları" className="flex flex-wrap gap-2 rounded-xl border bg-white p-3 text-sm">{[["islenen-ciktilar", "1. İşlenen çıktılar"], ["meb-senaryolari", "2. MEB senaryoları"], ["kapsam-kontrolu", "3. Kapsam kontrolü"], ["wizard", "4. Sınav hazırla"]].map(([id, title]) => <Link key={id} aria-current={active === id ? "step" : undefined} className={`rounded-lg border px-3 py-2 ${active === id ? "border-blue-600 bg-blue-50 font-bold" : "border-slate-200"}`} href={`/sinavlar/${id}`}>{title}</Link>)}</nav>;
}
