"use client";
import {useEffect,useState} from "react";
export default function LiveClock({compact=false}:{compact?:boolean}){
 const [now,setNow]=useState<Date|null>(null);
 useEffect(()=>{const timer=setInterval(()=>setNow(new Date()),1000);const initial=setTimeout(()=>setNow(new Date()),0);return()=>{clearInterval(timer);clearTimeout(initial);};},[]);
 const options={timeZone:"Europe/Istanbul"};
 const date=now?now.toLocaleDateString("tr-TR",{...options,day:"numeric",month:"long",year:"numeric"}):"Tarih yükleniyor…";
 const day=now?now.toLocaleDateString("tr-TR",{...options,weekday:"long"}):"—";
 const time=now?now.toLocaleTimeString("tr-TR",options):"—";
 if(compact)return <div className="rounded-xl border border-indigo-100 bg-white/80 px-4 py-2.5 text-right"><p className="text-xs font-medium text-slate-600">{date}</p><p className="mt-0.5 block text-xs text-slate-500">{day}</p><time dateTime={now?.toISOString()} className="mt-1 block text-xl font-bold tabular-nums text-indigo-700">{time}</time></div>;
 return <section className="rounded-2xl border border-indigo-100 bg-indigo-50 p-5"><p className="text-sm font-semibold text-indigo-700">Bugün · Türkiye saati</p><p className="mt-2 text-lg font-semibold">{date}</p><p className="mt-1 text-sm text-slate-500">{day}</p><time dateTime={now?.toISOString()} className="mt-2 block text-3xl font-bold tabular-nums text-indigo-700">{time}</time></section>;
}
