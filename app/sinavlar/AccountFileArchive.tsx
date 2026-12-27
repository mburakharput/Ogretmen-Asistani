"use client";
import {useCallback,useEffect,useRef,useState} from "react";
import {useEditExitGuard} from "./edit-exit-guard";
import Link from "next/link";
import {FILE_ACCEPT,fileError,type AccountFile,type FileCategory} from "./account-files";
const primary="rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white disabled:opacity-40";
const secondary="rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 disabled:opacity-40";
export default function AccountFileArchive({scope="exam"}:{scope?:FileCategory}){
 const [files,setFiles]=useState<AccountFile[]>([]),[selected,setSelected]=useState<File[]>([]),[busy,setBusy]=useState(false),[loading,setLoading]=useState(true),[message,setMessage]=useState(""),[error,setError]=useState("");
 const input=useRef<HTMLInputElement>(null),alive=useRef(true);
 useEditExitGuard(selected.length>0||busy,()=>setSelected([]),"files");
 const refresh=useCallback(async()=>{
  setLoading(true);setError("");
  try{const response=await fetch("/api/hesap-dosya?scope="+scope,{cache:"no-store",signal:AbortSignal.timeout(20000)}),body=await response.json();if(!response.ok)throw Error(body.error||"Dosya listesi açılamadı.");if(alive.current)setFiles(body.files);}
  catch(cause){if(alive.current)setError(cause instanceof Error?cause.message:"Dosya listesi açılamadı.");}
  finally{if(alive.current)setLoading(false);}
 },[scope]);
 useEffect(()=>{alive.current=true;queueMicrotask(()=>{if(alive.current)void refresh();});return()=>{alive.current=false;};},[refresh]);
 async function upload(){
  if(busy||!selected.length)return;
  setBusy(true);setError("");setMessage("");
  let completed=0;
  try{
   for(const file of selected){
    if(alive.current)setMessage(`${completed+1}/${selected.length}: ${file.name} yükleniyor…`);
    const form=new FormData();form.set("file",file);form.set("category",scope);
    const response=await fetch("/api/hesap-dosya",{method:"POST",body:form,signal:AbortSignal.timeout(60000)}),body=await response.json();
    if(!response.ok)throw Error(body.error||"Dosya yüklenemedi.");
    completed++;
    if(alive.current)setFiles(current=>[body.file,...current]);
   }
   if(alive.current){setSelected([]);if(input.current)input.current.value="";setMessage(`${completed} dosya hesabına kaydedildi. Başka bilgisayardan aynı hesapla indirebilirsin.`);}
  }catch(cause){if(alive.current){setSelected(current=>current.slice(completed));setMessage(completed?`${completed} dosya kaydedildi.`:"");setError((cause instanceof Error?cause.message:"Yükleme tamamlanamadı.")+" Kaydedilmeyen dosyalar seçili kaldı.");}}
  finally{if(alive.current)setBusy(false);}
 }
 return <section className="space-y-5 rounded-2xl border border-slate-200 bg-white p-5">
  <div><h2 className="text-lg font-bold">{scope==="exam"?"Sınav dosyalarım":scope==="plan"?"Plan dosyalarım":scope==="reading"?"Okuma dosyalarım":"Belge dosyalarım"}</h2><p className="mt-2 text-sm text-slate-600">{scope==="exam"?"Yazılı kâğıtlarını, cevap anahtarlarını ve sınavla ilgili dosyalarını sakla.":scope==="plan"?"Yıllık, günlük, haftalık ve ders planı dosyalarını sakla.":scope==="reading"?"Kitap ve okuma çalışmalarına ait dosyaları sakla.":"Dilekçe, tutanak, zümre, ŞÖK, Maarif ve diğer evrak dosyalarını sakla."}</p><div className="mt-3 flex flex-wrap gap-3 text-sm"><Link className="text-blue-700 underline" href="/planlama/dosya-arsivi">Plan dosyaları</Link><Link className="text-blue-700 underline" href="/evraklar/dosya-arsivi">Belge dosyaları</Link><Link className="text-blue-700 underline" href="/rehberlik/okuma-dosyalari">Okuma dosyaları</Link></div></div>
  <div className="space-y-3 rounded-xl bg-blue-50 p-4">
   <p id="file-help" className="text-sm">PDF, Word (DOCX), Excel (XLSX, XLS, ODS), CSV, TSV, metin (TXT, MD, RTF), JPG, PNG ve WEBP yükleyebilirsin. Her dosya en fazla 25 MB olabilir.</p>
   <label className="block text-sm font-semibold">Arşive eklenecek dosyalar<input ref={input} type="file" multiple accept={FILE_ACCEPT} aria-describedby="file-help" disabled={busy} className="mt-2 block w-full text-sm file:mr-3 file:rounded-lg file:border-0 file:bg-blue-600 file:px-4 file:py-2 file:font-semibold file:text-white" onChange={event=>{const incoming=Array.from(event.target.files||[]),invalid=incoming.map(file=>fileError(file.name,file.size)).find(Boolean);setMessage("");setError(invalid||"");setSelected(invalid?[]:incoming);}}/></label>
   {!!selected.length&&<ul className="space-y-1 text-sm">{selected.map((file,index)=><li key={index}>{file.name} · {(file.size/1024/1024).toFixed(2)} MB</li>)}</ul>}
   <button type="button" className={primary} disabled={busy||!selected.length} onClick={()=>void upload()}>{busy?"Dosyalar yükleniyor…":"Seçilen dosyaları hesabıma kaydet"}</button>
  </div>
  {message&&<p role="status" className="text-sm text-blue-800">{message}</p>}
  {error&&<p role="alert" className="rounded-xl border border-amber-200 bg-amber-50 p-3 text-sm">{error}</p>}
  <div className="flex items-center justify-between gap-3"><h3 className="font-semibold">Kaydedilen dosyalar</h3><button type="button" className={secondary} disabled={busy||loading} onClick={()=>void refresh()}>Listeyi yenile</button></div>
  {loading?<p role="status">Dosyalar yükleniyor…</p>:!files.length&&!error?<p className="text-sm text-slate-600">Henüz dosya kaydetmedin.</p>:<ul className="divide-y divide-slate-200">{files.map(file=><li key={file.id} className="flex flex-wrap items-center justify-between gap-3 py-3"><div className="min-w-0"><p className="break-all font-medium">{file.name}</p><p className="text-xs text-slate-500">{(file.size/1024/1024).toFixed(2)} MB · {new Date(file.created_at).toLocaleDateString("tr-TR")}</p></div><a href={`/api/hesap-dosya?id=${encodeURIComponent(file.id)}`} className={secondary}>İndir</a></li>)}</ul>}
  {files.length>=500&&<p className="text-sm text-slate-600">En son kaydedilen 500 dosya gösteriliyor.</p>}
  <p className="text-xs text-slate-500">Bu arşiv ayrı saklanır; sınav merkezinin JSON yedeğine dosyaların asılları eklenmez.</p>
 </section>;
}
