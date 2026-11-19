"use client";
import {useEffect,useState,useSyncExternalStore} from "react";
import Link from "../../components/OriginLink";
import {LISTENING_TRANSFER_KEY} from "../listening-transfer";
import {LISTENING_PAPER_OPTIONS_KEY,parseListeningPaperOptions,selectEligibleClasses,todayLocalISO,validExamDate} from "./paper-workspace";
import type {SchoolClass} from "../../data/school";

type Props={classes:SchoolClass[];students:unknown[];school:string;year:string;initialClassId:string;studentNotice:string};
export {LISTENING_PAPER_OPTIONS_KEY} from "./paper-workspace";
const noSubscription = () => () => {};
const readTransfer = () => {
 try { return sessionStorage.getItem(LISTENING_TRANSFER_KEY) || ""; } catch { return ""; }
};
const serverTransfer = () => "";
export default function ListeningPaperStudio({classes,initialClassId}:Props){
 const [classId,setClassId]=useState(initialClassId);
 const [classIds,setClassIds]=useState<string[]>([initialClassId]);
 const transfer=useSyncExternalStore(noSubscription,readTransfer,serverTransfer);
 let transferredGrade=5;
 if(transfer){try{const data=JSON.parse(transfer) as {grade?:unknown};if(typeof data.grade==="number"&&Number.isFinite(data.grade))transferredGrade=data.grade;}catch{}}
 const grade=transferredGrade;
 const available=Boolean(transfer);
 const [template,setTemplate]=useState<"letterhead"|"plain">("letterhead");
 const [personal,setPersonal]=useState(false);
 const [qr,setQr]=useState(false);
 const [oneSide,setOneSide]=useState(true);
 const [examDate,setExamDate]=useState(todayLocalISO);
 const [term,setTerm]=useState<"1"|"2">("1");
 const [examNumber,setExamNumber]=useState<"1"|"2"|"3">("1");
 const [optionsLoaded,setOptionsLoaded]=useState(false);
 useEffect(()=>{
  let active=true;
  queueMicrotask(()=>{
   if(!active)return;
   const saved=parseListeningPaperOptions(sessionStorage.getItem(LISTENING_PAPER_OPTIONS_KEY));
   if(saved){setClassId(saved.classId);setClassIds(saved.classIds);setTemplate(saved.template);setPersonal(saved.personal);setQr(saved.qr);setOneSide(saved.oneSide);setExamDate(saved.examDate);setTerm(saved.term);setExamNumber(saved.examNumber);}
   else {const first=classes.find(c=>c.grade===grade&&c.branch.toLocaleLowerCase("tr-TR")==="türkçe");if(first){setClassId(first.id);setClassIds([first.id]);}}
   setOptionsLoaded(true);
  });
  return ()=>{active=false;};
 },[classes,grade]);
 useEffect(()=>{
  if(!optionsLoaded)return;
  try{sessionStorage.setItem(LISTENING_PAPER_OPTIONS_KEY,JSON.stringify({classId,classIds,template,personal,qr,oneSide,examDate,term,examNumber}));}catch{}
 },[optionsLoaded,classId,classIds,template,personal,qr,oneSide,examDate,term,examNumber]);

 const suitable=classes.filter(c=>c.grade===grade&&c.branch.toLocaleLowerCase("tr-TR")==="türkçe");
 const selected=selectEligibleClasses(classIds,suitable);
 const chosen=selected.includes(classId)?classId:selected[0]||suitable[0]?.id||"";
 const toggleClass=(id:string,checked:boolean)=>{
  const next=checked?[...new Set([...selected,id])]:selected.filter(value=>value!==id);
  setClassIds(next);
  if(!next.includes(classId))setClassId(next[0]||"");
 };
 return <main className="mx-auto max-w-3xl space-y-5 p-6 text-slate-900">
  <Link href="/dinleme-sinavi" className="text-indigo-700 underline">← Soruları düzenle</Link>
  <header><h1 className="text-2xl font-bold">3. Kâğıt tercihleri</h1><p className="text-sm text-slate-600">Sınavın görünümünü seç. Bir sonraki sayfa yalnızca baskı ve ön izleme içindir.</p></header>
  {!available&&<p role="alert" className="rounded border border-amber-300 p-3">Sınav taslağı bulunamadı. Önce beş soruyu tamamla.</p>}
  <section className="space-y-4 rounded-xl border bg-white p-5">
   <fieldset className="rounded-lg border border-indigo-200 p-3 space-y-3"><legend className="font-semibold">Sınav kâğıdı hazırlanacak sınıflar</legend>
   <p className="text-sm text-slate-600">Başlangıçta belirlenen sınıf seçili gelir. Aynı sınıf düzeyindeki Türkçe şubelerinden dilediklerini seçebilirsin. Her şubenin başlığı ve öğrenci listesi ayrı oluşturulur.</p>
   <div className="flex flex-wrap gap-2"><button type="button" className="rounded border px-3 py-1.5 text-sm" onClick={()=>{const next=suitable.map(c=>c.id);setClassIds(next);setClassId(next[0]||"");}}>Bu düzeydeki tüm sınıfları seç</button><button type="button" className="rounded border px-3 py-1.5 text-sm" onClick={()=>{setClassIds([]);setClassId("");}}>Seçimi temizle</button></div>
   <div className="grid grid-cols-2 gap-3">{suitable.map(c=><label key={c.id} className="flex items-center gap-2 rounded border p-2"><input type="checkbox" checked={selected.includes(c.id)} onChange={e=>toggleClass(c.id,e.target.checked)}/>{c.name}</label>)}</div>
   <p className="text-sm font-medium">{selected.length} sınıf seçildi.</p>
   </fieldset>
   <fieldset className="space-y-3 rounded-lg border border-indigo-200 p-3"><legend className="font-semibold">Sınav bilgileri</legend>
    <p className="text-sm text-slate-600">Tarih, dönem ve sınav numarası seçtiğin tüm sınıfların kâğıtlarına aktarılır. Geri döndüğünde bu seçimler korunur.</p>
    <div className="grid gap-3 sm:grid-cols-3">
     <label className="block text-sm font-medium">Sınav tarihi<input type="date" required value={examDate} min="2000-01-01" max="2100-12-31" onChange={e=>setExamDate(e.target.value)} className="mt-1 w-full rounded border p-2"/></label>
     <label className="block text-sm font-medium">Dönem<select value={term} onChange={e=>setTerm(e.target.value as "1"|"2")} className="mt-1 w-full rounded border p-2"><option value="1">1. dönem</option><option value="2">2. dönem</option></select></label>
     <label className="block text-sm font-medium">Sınav numarası<select value={examNumber} onChange={e=>setExamNumber(e.target.value as "1"|"2"|"3")} className="mt-1 w-full rounded border p-2"><option value="1">1. sınav</option><option value="2">2. sınav</option><option value="3">3. sınav</option></select></label>
    </div>
    {!validExamDate(examDate)&&<p role="alert" className="text-sm text-red-700">Geçerli bir sınav tarihi seçiniz.</p>}
   </fieldset>
   <fieldset className="space-y-2"><legend className="font-semibold">Şablon</legend><label className="block"><input type="radio" checked={template==="letterhead"} onChange={()=>setTemplate("letterhead")}/> Okul antetli</label><label className="block"><input type="radio" checked={template==="plain"} onChange={()=>setTemplate("plain")}/> Sade sınav kâğıdı</label></fieldset>
   <fieldset className="space-y-2"><legend className="font-semibold">Kâğıt türü</legend><label className="block"><input type="radio" checked={!personal} onChange={()=>setPersonal(false)}/> Boş sınav kâğıdı</label><label className="block"><input type="radio" checked={personal} onChange={()=>setPersonal(true)}/> Öğrenci bilgileri doldurulmuş kâğıtlar</label></fieldset>
   <label className="block"><input type="checkbox" checked={qr} onChange={e=>setQr(e.target.checked)}/> QR kodu ekle (isteğe bağlı)</label>
   <label className="block"><input type="checkbox" checked={oneSide} onChange={e=>setOneSide(e.target.checked)}/> Tek yüz A4 (varsayılan)</label>
   <p className="text-xs text-slate-600">Okul amblemi varsa Ayarlar bölümündeki okul profilinden otomatik alınır. Seçmediğin başlık ve QR alanları boş yer bırakmaz.</p>
   <button type="button" disabled={!available||!selected.length||!validExamDate(examDate)} className="w-full rounded-lg bg-indigo-700 px-5 py-3 font-semibold text-white disabled:opacity-40" onClick={()=>{sessionStorage.setItem(LISTENING_PAPER_OPTIONS_KEY,JSON.stringify({classId:chosen,classIds:selected,template,personal,qr,oneSide,examDate,term,examNumber}));window.location.assign("/dinleme-sinavi/kagit/onizleme");}}>Seçili sınıfların A4 kâğıtlarını aç →</button>
  </section>
 </main>;
}
