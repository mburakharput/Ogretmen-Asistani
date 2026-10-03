"use client";
import { useState } from "react";
import type { Exam,Student } from "./model";
import { gradeErrors,type ExamGrades,type GradeRow } from "./exam-grades";
import { groupBQuestions } from "./ExamPrintFlow";
import { scorePhotos,type ScorePhoto } from "./score-photo-files";
type Review=ScorePhoto&{studentId:string;group:"A"|"B";values:Record<string,string>;checked:boolean;note:string;blocked:boolean};
type Props={exam:Exam;students:Student[];disabled:boolean;onSave:(grades:ExamGrades)=>boolean;onClose:()=>void};
export default function ExamScorePhotoImport({exam,students,disabled,onSave,onClose}:Props) {
 const [pages,setPages]=useState<Review[]>([]),[busy,setBusy]=useState(false),[message,setMessage]=useState(""),[model,setModel]=useState("qwen2.5vl:3b"),[replace,setReplace]=useState(false);
 const roster=[...students,...(exam.grades?.rows.map(r=>r.student)||[]).filter(s=>!students.some(t=>t.id===s.id))];
 function update(i:number,patch:Partial<Review>){setPages(old=>old.map((p,n)=>n===i?{...p,...patch,checked:patch.checked??false}:p));}
 async function upload(files:FileList) {
  setBusy(true);setMessage("Sayfalar hazırlanıyor…");
  try {const photos=await scorePhotos(files);setPages(photos.map(p=>({...p,studentId:"",group:"A",values:{},checked:false,note:"Henüz okunmadı. Arka yüzü de aynı öğrenciyle eşleştir.",blocked:false})));setMessage(`${photos.length} sayfa hazır. Puanları okumayı başlatabilirsin.`);}catch(e){setMessage(e instanceof Error?e.message:"Dosya açılamadı.");}finally{setBusy(false);}
 }
 async function read() {
  setBusy(true);
  for(let i=0;i<pages.length;i++) {
   const page=pages[i];setMessage(`${i+1}/${pages.length} sayfa okunuyor…`);
   let studentId=page.studentId,group=page.group,note="",blocked=false;
   try {
    const Detector=(window as unknown as {BarcodeDetector?:new(options:{formats:string[]})=>{detect:(source:HTMLImageElement)=>Promise<{rawValue:string}[]>}}).BarcodeDetector;
    if(Detector){const image=new Image();image.src=page.src;await image.decode();const codes=await new Detector({formats:["qr_code"]}).detect(image);for(const code of codes){let qr;try{qr=JSON.parse(code.rawValue);}catch{continue;}if(qr.examId){if(qr.examId!==exam.id||qr.examVersion!==exam.createdAt||qr.classId!==exam.classId){blocked=true;note="QR başka sınava veya sınav sürümüne ait. Bu sayfa aktarılmaz.";break;}if(roster.some(s=>s.id===qr.studentId))studentId=qr.studentId;group=qr.variant==="B"?"B":"A";note="QR eşleşti. Fotoğrafla doğrula.";break;}}}
    const response=await fetch("/api/sinav-puan-foto",{method:"POST",headers:{"Content-Type":"application/json"},signal:AbortSignal.timeout(190000),body:JSON.stringify({image:page.src,model})});const result=await response.json();if(!response.ok)throw new Error(result.error);
    if(!studentId&&result.studentNo){const matches=roster.filter(s=>s.student_no===result.studentNo);if(matches.length===1)studentId=matches[0].id;}
    if(!note&&result.group)group=result.group;
    const values:Record<string,string>={};for(const item of result.scores as {number:number;score:number|null}[]){const key=String(item.number);if(Object.hasOwn(values,key))throw new Error("Model aynı soru için birden fazla puan verdi. Elle kontrol et.");if(item.score!==null)values[key]=String(item.score);}
    update(i,{studentId,group,values,blocked,note:note||"QR eşleşmesi yok. Öğrenciyi ve A/B grubunu fotoğraftan doğrula; arka yüzü elle eşleştir."});
   }catch(e){update(i,{studentId,group,blocked,note:note+" "+(e instanceof Error?e.message:"Okunamadı.")});}
  }
  setBusy(false);setMessage("Okuma tamamlandı. Her sayfayı fotoğrafla karşılaştırıp onayla. Hatalı değerleri düzeltebilirsin.");
 }
 function save() {
  try {
   const approved=pages.filter(p=>p.checked);if(!approved.length)throw new Error("Önce en az bir sayfayı kontrol edip onayla.");
   const rows:GradeRow[]=structuredClone(exam.grades?.rows||[]),seen=new Map<string,number>(),groups=new Map<string,string>();
   for(const p of approved){if(p.blocked)throw new Error("Başka sınava ait sayfa aktarılmaz.");const student=roster.find(s=>s.id===p.studentId);if(!student)throw new Error("Öğrenci seçilmeyen sayfa var.");if(groups.has(student.id)&&groups.get(student.id)!==p.group)throw new Error("Aynı öğrencinin sayfalarında A/B grubu farklı.");groups.set(student.id,p.group);
    let row=rows.find(r=>r.student.id===student.id);if(row?.absent)throw new Error(`${student.student_no}: Sınava girmedi işaretini önce Puanları gir bölümünden kaldır.`);if(!row){row={student,absent:false,group:p.group,scores:{}};rows.push(row);}if(row.group!==p.group&&Object.keys(row.scores).length)throw new Error("Kayıtlı A/B grubu farklı. Önce mevcut kaydı kontrol et.");row.group=p.group;
    const order=p.group==="B"?groupBQuestions(exam.questions):exam.questions;
    let entered=0;for(const [number,text] of Object.entries(p.values)){if(!text.trim())continue;const q=order[Number(number)-1],value=Number(text.replace(",","."));if(!q||!Number.isFinite(value)||value<0||value>q.points||Math.abs(value*100-Math.round(value*100))>.00001)throw new Error(`${p.name}: Soru ${number} puanı geçersiz.`);const key=student.id+"/"+q.id;if(seen.has(key)&&seen.get(key)!==value)throw new Error("Yüklenen sayfalarda aynı soru için farklı puanlar var.");seen.set(key,value);if(Object.hasOwn(row.scores,q.id)&&row.scores[q.id]!==value&&!replace)throw new Error("Mevcut puandan farklı değer var. Kontrol edip değiştirme seçeneğini işaretle.");row.scores[q.id]=value;entered++;}if(!entered)throw new Error("Onaylı sayfada aktarılacak puan yok.");
   }
   const grades={rows,savedAt:new Date().toISOString()},errors=gradeErrors(exam,grades);if(errors.length)throw new Error(errors.join(" "));if(!onSave(grades))throw new Error("Puanlar kaydedilemedi.");setPages(old=>old.map(p=>({...p,checked:false})));setMessage("Onayladığın puanlar kaydedildi. Puanları gir, kazanım analizi ve e-Okul hazırlığında görünecek.");
  }catch(e){setMessage(e instanceof Error?e.message:"Aktarılamadı.");}
 }
 return <section className="mt-4 w-full rounded-xl border border-blue-200 bg-blue-50 p-4"><div className="flex justify-between"><h3 className="font-bold">Fotoğraftan puanları oku</h3><button disabled={busy} onClick={()=>{if(pages.length&&!window.confirm("Yüklenen fotoğraflar kapanacak. Kaydedilmemiş okuma sonuçları silinsin mi?"))return;onClose();}}>Kapat</button></div><p className="my-2 text-sm">Öğretmenin not kutularına yazdığı puanlar okunur. Boş veya okunamayan kutular sıfır sayılmaz. Her sayfayı onaylamadan puanlar kaydedilmez.</p><p className="text-sm">Yerel görsel modeli için terminalde bir kez: <code>ollama pull qwen2.5vl:3b</code>. Ollama açık olmalı.</p><label className="block my-2">Model <input className="border p-1" value={model} disabled={busy} onChange={e=>setModel(e.target.value)}/></label><input type="file" multiple accept=".zip,.pdf,.png,.jpg,.jpeg,.webp" disabled={busy||disabled} onChange={e=>{if(e.target.files)void upload(e.target.files);e.target.value="";}}/><button className="m-2 rounded bg-blue-600 p-2 text-white" disabled={busy||disabled||!pages.length} onClick={()=>void read()}>Puanları otomatik oku</button><p role="status" className="my-2">{message}</p>
 {pages.map((p,i)=><article key={i} className="my-4 grid gap-4 rounded border bg-white p-3 md:grid-cols-2"><a href={p.src} target="_blank" rel="noreferrer"><img src={p.src} alt={p.name} className="max-h-[650px] w-full object-contain"/></a><div><h4 className="font-bold">{p.name}</h4><p className="my-2 text-sm">{p.note}</p><label className="block">Öğrenci <select disabled={busy} value={p.studentId} onChange={e=>update(i,{studentId:e.target.value})}><option value="">Öğrenci seç</option>{roster.map(s=><option key={s.id} value={s.id}>{s.student_no} · {s.first_name} {s.last_name}</option>)}</select></label><label className="block my-2">Kitapçık <select disabled={busy} value={p.group} onChange={e=>update(i,{group:e.target.value as "A"|"B"})}><option>A</option><option>B</option></select></label>{(p.group==="B"?groupBQuestions(exam.questions):exam.questions).map((q,n)=>{const text=p.values[String(n+1)]||"",value=Number(text.replace(",",".")),bad=!!text&&(!Number.isFinite(value)||value<0||value>q.points);return <label key={q.id} className="my-1 flex items-center gap-2">Soru {n+1} / {q.points}<input disabled={busy} className={`w-20 border p-1 ${bad?"border-red-600":""}`} inputMode="decimal" value={text} onChange={e=>update(i,{values:{...p.values,[n+1]:e.target.value}})}/>{bad&&<span className="text-red-600">Puanı kontrol et</span>}</label>;})}<label className="mt-3 block"><input type="checkbox" disabled={busy||p.blocked||!p.studentId} checked={p.checked} onChange={e=>update(i,{checked:e.target.checked})}/> Öğrenciyi, grubu ve bu sayfadaki puanları fotoğrafla karşılaştırdım</label></div></article>)}
 <label className="block my-3"><input type="checkbox" checked={replace} disabled={busy} onChange={e=>setReplace(e.target.checked)}/> Kontrol ettiğim yeni değerlerle mevcut farklı puanları değiştir</label><button className="rounded bg-green-700 p-3 text-white" disabled={busy||disabled||!pages.some(p=>p.checked)} onClick={save}>Onaylanan puanları kaydet</button></section>;
}
