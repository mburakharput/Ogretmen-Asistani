"use client";
const steps = [["islenen-ciktilar", "1. İşlenen çıktılar"], ["meb-senaryolari", "2. MEB senaryoları"], ["kapsam-kontrolu", "3. Kapsam kontrolü"], ["wizard", "4. Sınav hazırla"]];
export default function PreparationNavigation({ active, onNavigate }: { active: string; onNavigate: (id:string)=>void }) {
  const index=steps.findIndex(([id])=>id===active);
  return <nav aria-label="Sınav hazırlama adımları" className="space-y-3 rounded-xl border bg-white p-3 text-sm">
    <div className="flex flex-wrap gap-2">{steps.map(([id,title])=><button type="button" key={id} aria-current={active===id?"step":undefined} className={`rounded-lg border px-3 py-2 ${active===id?"border-blue-600 bg-blue-50 font-bold":"border-slate-200"}`} onClick={()=>onNavigate(id)}>{title}</button>)}</div>
    <div className="flex flex-wrap items-center gap-2 border-t border-slate-100 pt-3">
      <button type="button" className="ui-button ui-button-secondary disabled:opacity-40" disabled={index<=0} onClick={()=>onNavigate(steps[index-1][0])}>← Geri</button>
      <button type="button" className="ui-button ui-button-primary disabled:opacity-40" disabled={index<0||index>=steps.length-1} onClick={()=>onNavigate(steps[index+1][0])}>İleri →</button>
      <span className="text-xs text-slate-500" aria-live="polite">{index+1} / {steps.length}</span>
    </div>
  </nav>;
}
