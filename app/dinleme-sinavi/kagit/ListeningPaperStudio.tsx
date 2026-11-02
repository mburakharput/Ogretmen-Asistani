"use client";
import {useEffect,useState} from "react";
import Link from "../../components/OriginLink";
import {LISTENING_TRANSFER_KEY} from "../listening-transfer";
import type {SchoolClass} from "../../data/school";

type Props={classes:SchoolClass[];students:unknown[];school:string;year:string;initialClassId:string;studentNotice:string};
export const LISTENING_PAPER_OPTIONS_KEY="ogretmen-asistani:listening-paper-options:v1";
export default function ListeningPaperStudio({classes,initialClassId}:Props){
 const [classId,setClassId]=useState(initialClassId);
 const [grade,setGrade]=useState(5);
 const [available,setAvailable]=useState(false);
 const [template,setTemplate]=useState<"letterhead"|"plain">("letterhead");
 const [personal,setPersonal]=useState(false);
 const [qr,setQr]=useState(false);
 const [oneSide,setOneSide]=useState(true);
 useEffect(()=>{try{const raw=sessionStorage.getItem(LISTENING_TRANSFER_KEY);if(raw){const data=JSON.parse(raw) as {grade?:number};if(typeof data.grade==="number")setGrade(data.grade);setAvailable(true);}}catch{}},[]);
 const suitable=classes.filter(c=>c.grade===grade&&c.branch.toLocaleLowerCase("tr-TR")==="türkçe");
 const chosen=suitable.some(c=>c.id===classId)?classId:suitable[0]?.id||"";
 return <main className="mx-auto max-w-3xl space-y-5 p-6 text-slate-900">
  <Link href="/dinleme-sinavi" className="text-indigo-700 underline">← Soruları düzenle</Link>
  <header><h1 className="text-2xl font-bold">3. Kâğıt tercihleri</h1><p className="text-sm text-slate-600">Sınavın görünümünü seç. Bir sonraki sayfa yalnızca baskı ve ön izleme içindir.</p></header>
  {!available&&<p role="alert" className="rounded border border-amber-300 p-3">Sınav taslağı bulunamadı. Önce beş soruyu tamamla.</p>}
  <section className="space-y-4 rounded-xl border bg-white p-5">
   <label className="block text-sm font-medium">Sınıf<select value={chosen} onChange={e=>setClassId(e.target.value)} className="mt-1 w-full rounded border p-3">{suitable.map(c=><option value={c.id} key={c.id}>{c.name}</option>)}</select></label>
   <fieldset className="space-y-2"><legend className="font-semibold">Şablon</legend><label className="block"><input type="radio" checked={template==="letterhead"} onChange={()=>setTemplate("letterhead")}/> Okul antetli</label><label className="block"><input type="radio" checked={template==="plain"} onChange={()=>setTemplate("plain")}/> Sade sınav kâğıdı</label></fieldset>
   <fieldset className="space-y-2"><legend className="font-semibold">Kâğıt türü</legend><label className="block"><input type="radio" checked={!personal} onChange={()=>setPersonal(false)}/> Boş sınav kâğıdı</label><label className="block"><input type="radio" checked={personal} onChange={()=>setPersonal(true)}/> Öğrenci bilgileri doldurulmuş kâğıtlar</label></fieldset>
   <label className="block"><input type="checkbox" checked={qr} onChange={e=>setQr(e.target.checked)}/> QR kodu ekle (isteğe bağlı)</label>
   <label className="block"><input type="checkbox" checked={oneSide} onChange={e=>setOneSide(e.target.checked)}/> Tek yüz A4 (varsayılan)</label>
   <p className="text-xs text-slate-600">Okul amblemi varsa Ayarlar bölümündeki okul profilinden otomatik alınır. Seçmediğin başlık ve QR alanları boş yer bırakmaz.</p>
   <button type="button" disabled={!available||!chosen} className="w-full rounded-lg bg-indigo-700 px-5 py-3 font-semibold text-white disabled:opacity-40" onClick={()=>{sessionStorage.setItem(LISTENING_PAPER_OPTIONS_KEY,JSON.stringify({classId:chosen,template,personal,qr,oneSide}));window.location.assign("/dinleme-sinavi/kagit/onizleme");}}>A4 sınav kâğıdını aç →</button>
  </section>
 </main>;
}
