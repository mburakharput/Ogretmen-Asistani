"use client";
import {useEffect,useState} from "react";
import OriginLink from "../components/OriginLink";
import {reportMonths,reportKey,validReport,type SavedReport} from "./MaarifEditor";
export default function KayitliRaporlar(){
 const [reports,setReports]=useState<SavedReport[]>([]),[loading,setLoading]=useState(true),[error,setError]=useState("");
 useEffect(()=>{
  const controller=new AbortController();let active=true;
  const timeout=window.setTimeout(()=>controller.abort(),35000);
  void Promise.allSettled(reportMonths.map(async(_,month)=>{
   const response=await fetch("/api/hesap-ayar?key="+encodeURIComponent(reportKey(month)),{cache:"no-store",signal:controller.signal});
   const data=await response.json();if(!response.ok)throw Error(data.error||"Kayıtlar açılamadı.");
   if(data.payload===null)return null;
   if(!validReport(data.payload)||data.payload.month!==month)throw Error("Bir kaydın biçimi okunamadı.");
   return data.payload;
  })).then(results=>{
   window.clearTimeout(timeout);if(!active)return;
   setReports(results.flatMap(r=>r.status==="fulfilled"&&r.value?[r.value]:[]));
   const failed=results.find(r=>r.status==="rejected");
   if(failed?.status==="rejected")setError(failed.reason instanceof Error?failed.reason.message:"Bazı kayıtlar açılamadı.");
   setLoading(false);
  });
  return()=>{active=false;window.clearTimeout(timeout);controller.abort();};
 },[]);
 if(loading)return <section className="ui-panel">Kayıtlı raporlar yükleniyor…</section>;
 return <>
  {error&&<p role="alert" className="ui-panel text-red-700">{error} Sayfayı yenileyerek tekrar deneyin.</p>}
  {!reports.length&&!error&&<section className="ui-panel">Henüz kaydedilmiş raporunuz yok. Rapor hazırlama ekranındaki “Hesabıma kaydet” düğmesini kullanın.</section>}
  <div className="grid gap-4 sm:grid-cols-2">{reports.map(report=><OriginLink key={report.month} href={`/maarif/rapor-hazirla?ay=${report.month}`} className="ui-panel block hover:shadow-md"><h2 className="font-semibold">{report.title} Türkçe Maarif Raporu</h2><p className="mt-2 text-sm text-slate-500">Son kayıt: {new Date(report.updatedAt).toLocaleString("tr-TR",{timeZone:"Europe/Istanbul"})}</p><p className="mt-4 font-semibold text-indigo-700">Aç, düzenle, indir veya yazdır →</p></OriginLink>)}</div>
 </>;
}
