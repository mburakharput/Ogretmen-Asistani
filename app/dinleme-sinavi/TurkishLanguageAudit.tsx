"use client";

import {useMemo,useState} from "react";
import {applyTurkishSuggestion,auditTurkish} from "./turkish-language-audit";

type Props = {
  value: string;
  onApply: (updated: string) => void;
  label?: string;
};

/**
 * Metnin denetimi yalnız tarayıcıda yapılır. Uygulama ancak öğretmen tek tek
 * "Uygula"ya bastığında ilgili metni günceller.
 */
export default function TurkishLanguageAudit({value,onApply,label="metin"}:Props) {
  const [dismissed,setDismissed]=useState<string[]>([]);
  const findings=useMemo(()=>auditTurkish(value),[value]);
  const visible=findings.filter(item=>!dismissed.includes(item.id));

  return <details className="my-2 rounded-lg border border-slate-200 bg-slate-50 p-3 print:hidden">
    <summary className="cursor-pointer text-sm font-semibold text-slate-800">
      Türkçe dil ve anlatım kontrolü {findings.length ? `(${visible.length} öneri)` : "(uyarı yok)"}
    </summary>
    <p className="mt-2 text-xs text-slate-600">
      {label} yalnızca bu cihazda denetlenir. Bu denetim soru doğruluğunu, kazanım uyumunu veya
      metnin yapay zekâ ile yazılıp yazılmadığını belirlemez. Her değişiklik öğretmen onayına bağlıdır.
    </p>
    {visible.length===0 ? <p className="mt-2 text-sm text-slate-600">
      Gösterilecek uyarı yok. Bu, metnin hatasız ya da yaş düzeyine uygun olduğu anlamına gelmez.
    </p> : <ul className="mt-3 space-y-2">
      {visible.slice(0,12).map(item=><li key={item.id} className="rounded border border-slate-200 bg-white p-3 text-sm">
        <p className="font-semibold text-slate-900">{item.category==="yazim"?"Yazım":"Üslup"}: {item.label}</p>
        <p className="mt-1 text-slate-700"><strong>Metinde:</strong> <span className="rounded bg-amber-100 px-1">{item.original}</span></p>
        {item.suggestion&&<p className="mt-1 text-slate-700"><strong>Öneri:</strong> {item.suggestion}</p>}
        <p className="mt-1 text-xs text-slate-600">{item.reason}</p>
        <div className="mt-2 flex gap-2">
          {item.suggestion&&<button type="button" className="rounded bg-indigo-700 px-3 py-1 text-xs font-semibold text-white" onClick={()=>{
            const next=applyTurkishSuggestion(value,item);
            if(next!==null)onApply(next);
          }}>Uygula</button>}
          <button type="button" className="rounded border px-3 py-1 text-xs" onClick={()=>setDismissed(current=>[...current,item.id])}>Yoksay</button>
        </div>
      </li>)}
      {visible.length>12&&<li className="text-xs text-slate-600">İlk 12 öneri gösteriliyor. Düzenledikçe yeniden denetlenir.</li>}
    </ul>}
  </details>;
}
