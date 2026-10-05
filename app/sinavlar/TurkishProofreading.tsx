"use client";
import LocalAiNotice,{useLocalAiAvailable} from "./LocalAiNotice";
import {useState} from "react";
import {applySpelling,spellingChunks,type SpellingSuggestion} from "./turkish-proofreading";
export default function TurkishProofreading({text,disabled,onChange,onBusyChange}:{text:string;disabled:boolean;onChange:(text:string)=>void;onBusyChange:(busy:boolean)=>void}){
 const localAi=useLocalAiAvailable();
 const [base,setBase]=useState(""),[suggestions,setSuggestions]=useState<SpellingSuggestion[]>([]),[selected,setSelected]=useState<number[]>([]),[busy,setBusy]=useState(false),[message,setMessage]=useState("");
 const stale=base!==text;
 async function check(){if(!localAi||disabled||busy||!text.trim())return;setBusy(true);onBusyChange(true);setSuggestions([]);setSelected([]);setBase(text);const parts=spellingChunks(text),all:SpellingSuggestion[]=[];let failed=0;
  try{for(let i=0;i<parts.length;i++){setMessage(`Türkçe yazım denetimi · ${i+1}/${parts.length} bölüm…`);try{const response=await fetch("/api/turkce-yazim",{method:"POST",headers:{"Content-Type":"application/json"},signal:AbortSignal.timeout(100000),body:JSON.stringify({text:parts[i].text})}),data=await response.json();if(!response.ok)throw Error(data.error);all.push(...data.suggestions.map((s:SpellingSuggestion)=>({...s,start:s.start+parts[i].offset,end:s.end+parts[i].offset})));}catch{failed++;}}
   setSuggestions(all);setMessage(`${all.length} yazım önerisi bulundu.${failed?` ${failed} bölüm denetlenemedi; Ollama’yı kontrol edip yeniden dene.`:""} Önerileri kaynakla karşılaştırarak seç. Özel adlar otomatik değiştirilmez.`);
  }finally{setBusy(false);onBusyChange(false);}
 }
 function apply(){if(stale){setMessage("Metin değişti. Denetimi yeniden çalıştır.");return;}try{onChange(applySpelling(text,suggestions.filter((_,i)=>selected.includes(i))));setSuggestions([]);setSelected([]);setMessage("Seçtiğin düzeltmeler metne uygulandı. Kaydetmeden önce kaynakla son kez kontrol et.");}catch(e){setMessage(e instanceof Error?e.message:"Düzeltmeler uygulanamadı.");}}
 if(!localAi)return <LocalAiNotice feature="Türkçe yazım denetimi" local={false}/>;
 return <div className="space-y-2 rounded-xl border border-blue-200 bg-blue-50 p-3"><button type="button" className="rounded-lg border bg-white px-3 py-2 font-semibold disabled:opacity-40" disabled={disabled||busy||!text.trim()} onClick={()=>void check()}>Türkçe yazımını denetle</button><p className="text-xs text-slate-600">Öneriler kendiliğinden uygulanmaz. Bu denetim eksik paragrafları veya görselde okunamayan kısımları tamamlamaz.</p><p role="status" className="text-sm">{message}</p>{stale&&suggestions.length>0&&<p className="text-sm text-amber-700">Metni değiştirdin; önerileri kullanmak için denetimi yeniden çalıştır.</p>}{suggestions.map((s,i)=><label key={i} className="block rounded-lg border bg-white p-2 text-sm"><input type="checkbox" disabled={disabled||busy||stale} checked={selected.includes(i)} onChange={e=>setSelected(old=>e.target.checked?[...old,i]:old.filter(n=>n!==i))}/> <span className="line-through">{s.original}</span> → <strong>{s.replacement}</strong><span className="ml-2 text-slate-500">{s.reason}</span><span className="mt-1 block text-xs text-slate-500">…{base.slice(Math.max(0,s.start-35),Math.min(base.length,s.end+35))}…</span></label>)}{!!suggestions.length&&<button type="button" disabled={disabled||busy||stale||!selected.length} className="rounded-lg bg-blue-600 px-3 py-2 text-white disabled:opacity-40" onClick={apply}>Seçtiğim düzeltmeleri uygula</button>}</div>;
}


