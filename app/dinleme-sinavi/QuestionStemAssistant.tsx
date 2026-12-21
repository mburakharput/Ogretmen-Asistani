"use client";
import {useEffect,useRef,useState} from "react";
import {validateStemProposalAgainstSource,checkEditedStemReview,type SourceCheckedStemProposal} from "./question-stem-rewrite";
import {questionStemSessionKey} from "./question-stem-session";

type Props={question:string;answer:string;evidence:string;text:string;grade:number;enabled:boolean;onApply:(next:string)=>void};
type Proposal=SourceCheckedStemProposal&{original:string};

// A changed question or source starts a fresh review session. This avoids
// resetting several state variables synchronously inside an effect.
export default function QuestionStemAssistant(props:Props){
 const {question,answer,evidence,text,grade}=props;
 const sessionKey=questionStemSessionKey({question,answer,evidence,text,grade});
 return <QuestionStemAssistantSession key={sessionKey} {...props}/>;
}

function QuestionStemAssistantSession({question,answer,evidence,text,grade,enabled,onApply}:Props){
 const [busy,setBusy]=useState(false);
 const [error,setError]=useState("");
 const [proposal,setProposal]=useState<Proposal|null>(null);
 const [edited,setEdited]=useState("");
 const [teacherConfirmed,setTeacherConfirmed]=useState(false);
 const [editing,setEditing]=useState(false);
 const requestToken=useRef(0);
 // Cancel stale asynchronous replies when this keyed session unmounts.
 useEffect(()=>()=>{requestToken.current++;},[]);
 async function propose(){
  if(busy)return;
  const token=++requestToken.current;
  setBusy(true);setError("");setProposal(null);setEdited("");setTeacherConfirmed(false);setEditing(false);
  try{
   const response=await fetch("/api/dinleme-soru-sadelestir",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({question,answer,evidence,text,grade})});
   const data=await response.json() as {suggestion?:string;reason?:string;original?:string;error?:string;reviewRequired?:boolean};
   if(requestToken.current!==token)return;
   if(!response.ok)throw new Error(data.error||"Öneri alınamadı.");
   if(typeof data.suggestion!=="string"||typeof data.reason!=="string"||data.original!==question)throw new Error("Öneri geçersiz.");
   const checked=validateStemProposalAgainstSource(question,answer,evidence,text,data);
   if(!checked||data.reviewRequired!==true)throw new Error("Öneri kaynak, cevap veya soru kökü denetiminden geçemedi.");
   setProposal({original:question,...checked});setEdited(checked.suggestion);
  }catch(e){if(requestToken.current===token)setError(e instanceof Error?e.message:"Öneri alınamadı.");}
  finally{if(requestToken.current===token)setBusy(false);}
 }
 const review=proposal?checkEditedStemReview({original:proposal.original,current:question,draft:edited,reason:proposal.reason,answer,evidence,source:text,confirmed:teacherConfirmed}):null;
 function dismiss(){requestToken.current++;setProposal(null);setEdited("");setTeacherConfirmed(false);setEditing(false);setError("");setBusy(false);}
 function apply(){
  if(!proposal)return;
  const currentCheck=checkEditedStemReview({original:proposal.original,current:question,draft:edited,reason:proposal.reason,answer,evidence,source:text,confirmed:teacherConfirmed});
  if(!currentCheck.allowed){setError(currentCheck.reason);return;}
  onApply(currentCheck.checked!.suggestion);
  dismiss();
 }
 return <section className="my-3 rounded-xl border border-indigo-200 bg-indigo-50/70 p-4 print:hidden" aria-label="Qwen3 soru kökü editörü">
  <div className="flex flex-wrap items-center justify-between gap-2">
   <div><h3 className="text-sm font-bold text-indigo-950">✨ Soru kökü editörü</h3><p className="text-xs text-slate-600">Qwen3 önerisini karşılaştırın, gerekirse düzenleyin, sonra onaylayın.</p></div>
   <button type="button" className="rounded-lg bg-indigo-700 px-3 py-2 text-sm font-semibold text-white disabled:opacity-50" disabled={!enabled||busy||!question.trim()||!answer.trim()||text.trim().length<80} onClick={()=>void propose()}>{busy?"Öneri hazırlanıyor…":proposal?"↻ Yeni öneri al":"✨ Qwen3 ile sadeleştir"}</button>
  </div>
  {!enabled&&<p className="mt-2 text-xs text-slate-600">Bu özellik yerel Qwen3 4B hazır olduğunda Windows uygulamasında açılır.</p>}
  {error&&<p className="mt-2 rounded-lg border border-amber-300 bg-amber-50 p-2 text-sm text-amber-950" role="alert">{error}</p>}
  {proposal&&<div className="mt-4 space-y-3 rounded-xl border border-indigo-100 bg-white p-3 text-sm">
   <div className="grid gap-3 lg:grid-cols-2">
    <div className="rounded-lg border border-slate-200 bg-slate-50 p-3"><p className="mb-2 text-xs font-bold uppercase tracking-wide text-slate-600">Mevcut soru</p><p className="whitespace-pre-wrap text-slate-900">{proposal.original}</p></div>
    <div className="rounded-lg border border-indigo-200 bg-indigo-50/60 p-3"><p className="mb-2 text-xs font-bold uppercase tracking-wide text-indigo-800">Önerilen soru</p>{editing?<textarea aria-label="Önerilen soru kökünü düzenle" rows={3} maxLength={350} className="w-full rounded-md border border-indigo-300 bg-white p-2 text-sm text-slate-900" value={edited} onChange={e=>{setEdited(e.target.value);setTeacherConfirmed(false);setError("");}}/>:<p className="whitespace-pre-wrap text-slate-900">{edited}</p>}</div>
   </div>
   <div className="flex flex-wrap gap-2"><button type="button" className="rounded-lg border border-indigo-200 bg-white px-3 py-2 text-sm text-indigo-900" onClick={()=>{setEditing(v=>!v);setTeacherConfirmed(false);}}>{editing?"Düzenlemeyi bitir":"✏️ Öneriyi düzenle"}</button><button type="button" className="rounded-lg border px-3 py-2 text-sm" onClick={()=>{setEdited(proposal.suggestion);setTeacherConfirmed(false);setError("");}}>Qwen3 önerisine dön</button></div>
   <p className="text-slate-600"><strong>Gerekçe:</strong> {proposal.reason}</p>
   <div className="rounded-lg border border-slate-200 p-3"><p className="font-semibold">Cevap ve kaynak kontrolü</p><p className="mt-1"><strong>Beklenen cevap:</strong> {answer}</p><p className="mt-1"><strong>Metindeki dayanak:</strong> {evidence||"Belirtilmedi"}</p><ul className="mt-2 list-inside list-disc text-slate-700">{proposal.checks.map(check=><li key={check}>{check}</li>)}</ul></div>
   <p role="status" className={`rounded-lg p-2 text-xs font-medium ${review?.checked?"bg-emerald-50 text-emerald-900":"bg-amber-50 text-amber-950"}`}>{review?.checked?"Otomatik biçim/kaynak kontrolleri geçti. Anlamsal eşdeğerliği öğretmen doğrulamalı.":review?.reason}</p>
   <label className="flex items-start gap-2 rounded-lg bg-slate-50 p-2 text-slate-800"><input type="checkbox" className="mt-1" checked={teacherConfirmed} disabled={!review?.checked} onChange={event=>setTeacherConfirmed(event.target.checked)}/><span>Önerinin (düzenlediysem son hâlinin) doğru cevabı değiştirmediğini, aynı bilgiyi ölçtüğünü ve dayanakla uyumlu olduğunu kontrol ettim.</span></label>
   <div className="flex flex-wrap gap-2"><button type="button" className="rounded-lg bg-indigo-700 px-4 py-2 font-semibold text-white disabled:opacity-50" disabled={!review?.allowed} onClick={apply}>✓ Soruyu güncelle</button><button type="button" className="rounded-lg border px-4 py-2" onClick={dismiss}>Yoksay</button></div>
  </div>}
 </section>;
}
