"use client";
import {useState} from "react";
import {studentRosterChanged} from "../data/student-roster";
import {validateRosterSource,type RosterExisting,type RosterSource} from "./roster-sync-model";
import type {RosterReview} from "./roster-plan";
type Preview={changes:RosterReview[];fingerprint:string;missingStudents:RosterExisting[];inactiveIds:string[]};
export default function RosterSync({source,classId,year,term,onChanged}:{source:RosterSource[];classId:string;year:string;term:number;onChanged:()=>void}){
 const [preview,setPreview]=useState<Preview|null>(null),[review,setReview]=useState<RosterReview[]>([]),[inactive,setInactive]=useState<string[]>([]),[confirmed,setConfirmed]=useState(false),[busy,setBusy]=useState(false),[message,setMessage]=useState("");
 async function run(action:"preview"|"apply"){
  setBusy(true);setMessage("");
  try{
   const response=await fetch("/api/eokul-ogrenciler",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({action,source:validateRosterSource(source),classId,year,term,fingerprint:preview?.fingerprint,review,inactiveIds:inactive,confirmed}),signal:AbortSignal.timeout(60000)});
   const result=await response.json();if(!response.ok)throw Error(result.error);
   if(action==="preview"){setPreview(result);setReview(result.changes);setInactive([]);setConfirmed(false);}
   else{setPreview(null);setReview([]);setInactive([]);setConfirmed(false);onChanged();window.dispatchEvent(new Event(studentRosterChanged));setMessage(`${result.added} yeni öğrenci, ${result.updated} kimlik düzeltmesi, ${result.archived} arşivlenen, ${result.reactivated} yeniden etkin öğrenci. Kitap, değerlendirme ve BEP kayıtları korundu.`);}
  }catch(error){setMessage(error instanceof Error?error.message:"Güncelleme tamamlanamadı. Yeniden önizle.");if(action==="apply"){setPreview(null);setConfirmed(false);onChanged();}}
  finally{setBusy(false);}
 }
 function edit(index:number,patch:Partial<RosterReview>){setReview(rows=>rows.map((row,i)=>i===index?{...row,...patch}:row));setConfirmed(false);}
 return <section className="space-y-3 rounded-xl border border-blue-200 bg-blue-50 p-4"><h3 className="font-bold">Öğrenci listesini e-Okul’dan güncelle</h3><p className="text-sm">Önce eşleşmeleri kontrol et. Listede görünmeyen öğrenciler silinmez; seçersen arşivlenir. Eski kayıtları ve öğrenci kartları korunur.</p>
 <button className="ui-button ui-button-secondary" disabled={busy} onClick={()=>void run("preview")}>Öğrenci eşleşmelerini önizle</button>
 {preview&&<><p>{review.filter(r=>r.kind==="same").length} eşleşen · {review.filter(r=>r.kind==="new").length} yeni numara · {review.filter(r=>r.kind==="conflict").length} farklı ad</p>
 <div className="max-h-96 space-y-3 overflow-auto">{review.map((row,index)=>row.kind==="same"?null:<div key={row.no} className="space-y-2 rounded-lg bg-white p-3"><p className="font-semibold">{row.no} · {row.name}</p>{row.kind==="conflict"&&<p>Mevcut ad: {row.oldName}. Bu numara başka kişiye verildiyse birleştirme; kayıtları kontrol et.</p>}
 {row.kind==="new"&&<label className="block">Eski öğrenci kaydı<select className="block w-full" value={row.previousId??""} onChange={e=>edit(index,{previousId:e.target.value,approved:false})}><option value="">Yeni öğrenci olarak ekle</option>{preview.missingStudents.filter(s=>!inactive.includes(s.id)&&!review.some((r,i)=>i!==index&&r.previousId===s.id)).map(s=><option key={s.id} value={s.id}>{s.student_no} · {s.first_name} {s.last_name} · kimliğini koru</option>)}</select></label>}
 <label>Ad <input value={row.first_name} onChange={e=>edit(index,{first_name:e.target.value,approved:false})}/></label><label>Soyad <input value={row.last_name} onChange={e=>edit(index,{last_name:e.target.value,approved:false})}/></label>
 <label className="block"><input type="checkbox" checked={row.approved} onChange={e=>edit(index,{approved:e.target.checked})}/> {row.previousId?"Aynı öğrenci; numarasını güncelle ve geçmişini koru":row.kind==="new"?"Yeni öğrenci olduğunu kontrol ettim":"Aynı öğrenci; yalnızca adını düzelt"}</label></div>)}</div>
 <details><summary>e-Okul listesinde görünmeyen öğrenciler · {preview.missingStudents.length}</summary><p>Eksik veya filtrelenmiş listeyi ayrılma kanıtı sayma. Arşivleme isteğe bağlıdır; hiçbir kayıt silinmez.</p>{preview.missingStudents.filter(s=>!review.some(r=>r.previousId===s.id&&r.approved)).map(s=><label key={s.id} className="block"><input type="checkbox" disabled={busy||review.some(r=>r.previousId===s.id)} checked={inactive.includes(s.id)} onChange={e=>{setInactive(ids=>e.target.checked?[...ids,s.id]:ids.filter(id=>id!==s.id));setConfirmed(false);}}/> {s.student_no} · {s.first_name} {s.last_name} · {preview.inactiveIds.includes(s.id)?"Arşivde":"Arşivle"}</label>)}</details>
 <label className="block"><input type="checkbox" checked={confirmed} onChange={e=>setConfirmed(e.target.checked)}/> Eşleşmeleri ve seçtiğim arşiv kayıtlarını kontrol ettim.</label><button className="ui-button ui-button-primary" disabled={busy||!confirmed} onClick={()=>void run("apply")}>{busy?"Güncelleniyor…":"Kontrol ettiğim güncellemeyi uygula"}</button></>}
 {message&&<p role="status">{message}</p>}</section>;
}
