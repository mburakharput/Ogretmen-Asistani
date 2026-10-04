"use client";
import {useEffect,useState} from "react";
export default function LiveClock({compact=false}:{compact?:boolean}){
 const [now,setNow]=useState<Date|null>(null);
 useEffect(()=>{const tick=()=>setNow(new Date());tick();const timer=setInterval(tick,1000);return()=>clearInterval(timer);},[]);
 const options={timeZone:"Europe/Istanbul"};
 if(compact)return <div className="rounded-xl border border-indigo-100 bg-white/80 px-4 py-2.5 text-right"><p className="text-xs font-medium text-slate-600">{now?now.toLocaleDateString("tr-TR",{...options,day:"numeric",month:"long",year:"numeric"}):"Tarih yükleniyor…"}</p><div className="mt-1 flex items-center justify-end gap-3"><span className="text-xs text-slate-500">{now?now.toLocaleDateString("tr-TR",{...options,weekday:"long"}):"—"}</span><time dateTime={now?.toISOString()} className="text-xl font-bold tabular-nums text-indigo-700">{now?now.toLocaleTimeString("tr-TR",options):"—"}</time></div></div>;
 return <section className="rounded-2xl border border-indigo-100 bg-indigo-50 p-5"><p className="text-sm font-semibold text-indigo-700">Bugün · Türkiye saati</p><p className="mt-2 text-lg font-semibold">{now?now.toLocaleDateString("tr-TR",{...options,weekday:"long",day:"numeric",month:"long",year:"numeric"}):"Tarih yükleniyor…"}</p><time dateTime={now?.toISOString()} className="mt-2 block text-3xl font-bold tabular-nums text-indigo-700">{now?now.toLocaleTimeString("tr-TR",options):"—"}</time></section>;
}
