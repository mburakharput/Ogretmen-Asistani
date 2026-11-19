"use client";

import {useMemo,useState} from "react";
import {applyTurkishSuggestion,auditTurkish} from "./turkish-language-audit";
import {auditQuestionStem} from "./question-stem-audit";

type Props = {
  value: string;
  onApply: (updated: string) => void;
  label?: string;
  mode?: "text" | "question";
  grade?: number;
};

/**
 * Metnin denetimi yalnız tarayıcıda yapılır. Uygulama ancak öğretmen tek tek
 * "Uygula"ya bastığında ilgili metni günceller.
 */
export default function TurkishLanguageAudit({value,onApply,label="metin",mode="text",grade=5}:Props) {
  const [dismissed,setDismissed]=useState<{value:string;ids:string[]}>({value,ids:[]});
  const findings=useMemo(()=>[...auditTurkish(value),...(mode==="question"?auditQuestionStem(value,grade):[])].sort((a,b)=>a.start-b.start),[value,mode,grade]);
  // Yoksayılan bulgular, metin değiştiğinde yeni denetimi gizleyemez.
  const ignored= dismissed.value===value ? dismissed.ids : [];
  const visible=findings.filter(item=>!ignored.includes(item.id));

  return <details className="my-2 rounded-lg border border-slate-200 bg-slate-50 p-3 print:hidden">
    <summary className="cursor-pointer text-sm font-semibold text-slate-800">
      {mode==="question"?"Türkçe ve soru kökü açıklığı":"Türkçe yazım ve anlatım önerileri"} {visible.length ? `(${visible.length} öneri)` : "(sınırlı denetimde uyarı yok)"}
    </summary>
    <p className="mt-2 text-xs text-slate-600">
      {label} yalnızca bu cihazda denetlenir. Bu denetim soru doğruluğunu, kazanım uyumunu veya
      metnin yapay zekâ ile yazılıp yazılmadığını belirlemez. Yalnızca tanımlı yazım kalıpları, bazı üslup ifadeleri ve soru köklerinde açıklık uyarıları taranır; tüm yazım, dil bilgisi veya noktalama yanlışlarını bulamaz. Her değişiklik öğretmen onayına bağlıdır.
    </p>
    {visible.length===0 ? <p className="mt-2 text-sm text-slate-600">
      Tanımlı kurallarda uyarı bulunmadı. Bu, metnin hatasız, dil bilgisi açısından doğru ya da yaş düzeyine uygun olduğu anlamına gelmez.
    </p> : <ul className="mt-3 space-y-2">
      {visible.slice(0,12).map(item=><li key={item.id} className="rounded border border-slate-200 bg-white p-3 text-sm">
        <p className="font-semibold text-slate-900">{item.category==="yazim"?"Yazım":item.category==="soru"?"Soru açıklığı":"Üslup"}: {item.label}</p>
        <p className="mt-1 text-slate-700"><strong>Metinde:</strong> <span className="rounded bg-amber-100 px-1">{item.original}</span></p>
        {item.suggestion&&<p className="mt-1 text-slate-700"><strong>Öneri:</strong> {item.suggestion}</p>}
        {"example" in item && typeof item.example==="string" &&<p className="mt-1 text-slate-700"><strong>Örnek sade ifade (otomatik uygulanmaz):</strong> {item.example}</p>}
        <p className="mt-1 text-xs text-slate-600">{item.reason}</p>
        <div className="mt-2 flex gap-2">
          {item.suggestion&&<button type="button" className="rounded bg-indigo-700 px-3 py-1 text-xs font-semibold text-white" onClick={()=>{
            const next=applyTurkishSuggestion(value,item);
            if(next!==null)onApply(next);
          }}>Uygula</button>}
          <button type="button" className="rounded border px-3 py-1 text-xs" onClick={()=>setDismissed(current=>({value,ids:[...(current.value===value?current.ids:[]),item.id]}))}>Yoksay</button>
        </div>
      </li>)}
      {visible.length>12&&<li className="text-xs text-slate-600">İlk 12 öneri gösteriliyor. Düzenledikçe yeniden denetlenir.</li>}
    </ul>}
  </details>;
}
