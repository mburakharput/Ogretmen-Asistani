"use client";
import { AppDisclosure, DisclosureTitle } from "../components/AppDisclosure";

import {outcomeQuestionTemplates,templateContextLabel} from "./outcome-question-templates";
import {useState} from "react";
import type {Question} from "./model";
import {outcomesFor} from "./meb-curriculum";
export default function QuestionPromptTemplates({question,disabled,onApply}:{question:Question;disabled:boolean;onApply:(text:string)=>void}){
 const [count,setCount]=useState(3),[topic,setTopic]=useState(""),[sources,setSources]=useState("ansiklopedi, masal kitabı ve kaynağı belirsiz paylaşım");
 if(!question.outcome)return null;
 const title=outcomesFor(question.grade,question.program).find(o=>o.code===question.outcome)?.title.toLocaleLowerCase("tr-TR")||"";
 const context=topic.trim()||question.text.match(/^(.{1,100}?) (?:konusunda|hakkında)/u)?.[1]||"Seçtiğiniz konu";
 const prompts=outcomeQuestionTemplates(question.outcome,context,count,sources);
 return <AppDisclosure className="rounded-xl border bg-blue-50 p-3"><DisclosureTitle className="cursor-pointer font-semibold">Kazanıma göre kısa soru kalıpları</DisclosureTitle><p className="my-2 text-sm">Kalıbı seçtikten sonra metne göre tamamla. Sözcük sorularında sözcükleri cevap alanlarına ekle. Yeni kalıp uygulandığında cevap ve puanlama taslağı yeniden hazırlanmalıdır.</p>{/anahtar/.test(title)&&<label>Sözcük sayısı <input className="w-16 rounded border p-1" type="number" min={1} max={6} value={count} onChange={e=>setCount(Math.max(1,Math.min(6,Number(e.target.value)||1)))}/></label>}{(["T.O.5.1","T.O.6.1","T.O.7.1","T.8.3.30"].includes(question.outcome)||/^(T\.Y\.|T\.8\.4\.)/.test(question.outcome)&&!/yazım|noktalama/.test(title))&&<label className="block">Konu<input className="my-2 w-full rounded border p-2" value={topic} maxLength={120} onChange={e=>setTopic(e.target.value)} placeholder={context}/></label>}{["T.O.5.1","T.O.6.1","T.O.7.1","T.8.3.30"].includes(question.outcome)&&<label className="block">Kaynak seçenekleri<input className="my-2 w-full rounded border p-2" maxLength={300} value={sources} onChange={e=>setSources(e.target.value)}/></label>}<p className="my-2 text-sm">{templateContextLabel(question.outcome)}</p><p className="my-2 text-sm font-semibold">{question.outcome} · {title||"Kazanım kodunu kontrol et"} · {prompts.length} kalıp</p><div className="mt-2 space-y-2">{prompts.map(prompt=><div className="flex flex-wrap items-center justify-between gap-2 rounded border bg-white p-2" key={prompt}><span className="text-sm">{prompt}</span><button type="button" disabled={disabled} className="rounded border px-3 py-1" onClick={()=>{if((question.answer||question.rubric)&&!confirm("Soru kalıbı değişecek. Mevcut cevap ve puanlama taslağı temizlensin mi?"))return;onApply(prompt);}}>Kalıbı kullan</button></div>)}</div>{!prompts.length&&<p className="text-sm">Bu kazanım için özel soru cümlesini metne göre yazabilirsin.</p>}</AppDisclosure>;
}
