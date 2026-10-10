"use client";
import {useState} from "react";
type Details={dutyDay:string;dutyPlace:string;hours:string};
type Slot={lesson:number;start:string;end:string;note:string};
function slotsFrom(text:string):Slot[]|null {
 if(!text.trim())return Array.from({length:7},(_,i)=>({lesson:i+1,start:"",end:"",note:""}));
 const slots:Slot[]=[];
 for(const line of text.split(/\r?\n/).filter(l=>l.trim())){
  const m=line.trim().match(/^(\d+)\s*\.?\s*ders\s*(\d{1,2}[.:]\d{2})\s*[-–—]\s*(\d{1,2}[.:]\d{2})\s*(.*)$/i);
  if(!m)return null;
  const time=(v:string)=>v.replace(".",":").padStart(5,"0");
  if(!/^([01]\d|2[0-3]):[0-5]\d$/.test(time(m[2]))||!/^([01]\d|2[0-3]):[0-5]\d$/.test(time(m[3])))return null;
  slots.push({lesson:Number(m[1]),start:time(m[2]),end:time(m[3]),note:m[4]});
 }
 return slots.length&&new Set(slots.map(s=>s.lesson)).size===slots.length?slots:null;
}
export default function DutyHoursPanel({value,disabled,busy,onSave}:{value:Details;disabled:boolean;busy:boolean;onSave:(patch:Partial<Details>)=>Promise<boolean>}){
 const [editing,setEditing]=useState<"duty"|"hours"|null>(null),[draft,setDraft]=useState(value),[slots,setSlots]=useState<Slot[]|null>(null),[error,setError]=useState("");
 const start=(kind:"duty"|"hours")=>{setDraft({...value});setSlots(slotsFrom(value.hours));setError("");setEditing(kind);};
 const save=async()=>{
  setError("");let hours=draft.hours;
  if(editing==="hours"&&slots){
   if(slots.some(s=>(!!s.start!==!!s.end)||(s.start&&s.start>=s.end))){setError("Her ders için giriş ve çıkış saatini birlikte girin; çıkış saati daha sonra olmalı.");return;}
   hours=slots.filter(s=>s.start).map(s=>`${s.lesson}. Ders ${s.start.replace(":",".")}–${s.end.replace(":",".")}${s.note?" "+s.note:""}`).join("\n");
  }
  const patch=editing==="duty"?{dutyDay:draft.dutyDay,dutyPlace:draft.dutyPlace.trim()}:{hours};
  if(await onSave(patch))setEditing(null);
 };
 const controls=<div className="mt-3 flex flex-wrap gap-2"><button type="button" className="ui-button ui-button-primary" disabled={busy} onClick={()=>void save()}>{busy?"Kaydediliyor…":"Kaydet"}</button><button type="button" className="ui-button ui-button-secondary" disabled={busy} onClick={()=>{setEditing(null);setError("");}}>Vazgeç</button></div>;
 const header=(title:string,kind:"duty"|"hours")=><div className="flex flex-wrap items-center justify-between gap-2 border-b border-indigo-100 bg-indigo-50/70 p-3"><h3 className="text-sm font-bold text-indigo-950">{title}</h3>{editing!==kind&&<button type="button" className="rounded-lg border border-indigo-200 bg-white px-2 py-1 text-xs font-semibold text-indigo-700" disabled={disabled||busy||!!editing} onClick={()=>start(kind)}>Düzenle</button>}</div>;
 const shown=slotsFrom(value.hours);
 return <aside className="flex min-w-0 flex-col gap-3">
  <section className="overflow-hidden rounded-2xl border border-indigo-100 bg-white">{header("Nöbet günüm ve yerim","duty")}<div className="p-3">{editing==="duty"?<><label className="block text-sm">Nöbet günü<select className="mt-1 w-full rounded-lg border border-slate-200 p-2" value={draft.dutyDay} onChange={e=>setDraft({...draft,dutyDay:e.target.value})}><option value="">Gün seçin</option>{["Pazartesi","Salı","Çarşamba","Perşembe","Cuma"].map(day=><option key={day}>{day}</option>)}</select></label><label className="mt-3 block text-sm">Nöbet yeri<input maxLength={200} className="mt-1 w-full rounded-lg border border-slate-200 p-2" placeholder="Bahçe, zemin kat…" value={draft.dutyPlace} onChange={e=>setDraft({...draft,dutyPlace:e.target.value})}/></label>{controls}</>:<><span className="inline-block rounded-lg bg-indigo-50 px-3 py-1.5 text-sm font-semibold text-indigo-700">{value.dutyDay||"Gün eklenmedi"}</span><p className="mt-2 text-sm text-slate-600">{value.dutyPlace||"Nöbet yerini ekleyin."}</p></>}</div></section>
  <section className="overflow-hidden rounded-2xl border border-indigo-100 bg-white">{header("Ders giriş ve çıkış saatleri","hours")}<div className="p-3">{editing==="hours"?<>{slots?<div className="space-y-2">{slots.map((slot,i)=><div key={slot.lesson} className="rounded-lg bg-slate-50 p-2"><strong className="text-xs text-indigo-700">{slot.lesson}. Ders</strong><div className="mt-1 grid grid-cols-2 gap-2">{(["start","end"] as const).map((key)=><label key={key} className="text-xs text-slate-500">{key==="start"?"Giriş":"Çıkış"}<input aria-label={`${slot.lesson}. ders ${key==="start"?"giriş":"çıkış"}`} type="time" className="mt-1 w-full min-w-0 rounded-lg border border-slate-200 bg-white p-1.5" value={slot[key]} onChange={e=>setSlots(slots.map((s,n)=>n===i?{...s,[key]:e.target.value}:s))}/></label>)}</div><input aria-label={`${slot.lesson}. ders açıklaması`} maxLength={100} className="mt-2 w-full rounded-lg border border-slate-200 p-1.5 text-xs" placeholder="Blok ders vb. (isteğe bağlı)" value={slot.note} onChange={e=>setSlots(slots.map((s,n)=>n===i?{...s,note:e.target.value}:s))}/></div>)}</div>:<textarea aria-label="Ders giriş ve çıkış saatleri" rows={7} maxLength={5000} className="w-full rounded-lg border border-slate-200 p-2" value={draft.hours} onChange={e=>setDraft({...draft,hours:e.target.value})}/>}<p role="alert" className="mt-2 text-xs text-red-700">{error}</p>{controls}</>:value.hours.trim()&&shown?<div className="space-y-1.5">{shown.map(slot=><div key={slot.lesson} className="rounded-lg bg-slate-50 px-2 py-2"><div className="flex flex-wrap items-center justify-between gap-1"><strong className="text-xs text-indigo-700">{slot.lesson}. Ders</strong><span className="text-xs font-medium tabular-nums text-slate-700">{slot.start} – {slot.end}</span></div>{slot.note&&<p className="mt-1 text-xs text-slate-500">{slot.note}</p>}</div>)}</div>:<p className="whitespace-pre-wrap text-sm text-slate-600">{value.hours||"Düzenle ile ders saatlerini ekleyin."}</p>}</div></section>
 </aside>;
}
