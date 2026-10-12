"use client";
import YearInput from "../components/YearInput";
import {useEffect,useRef,useState} from "react";
import PlanScopeEditor from "./PlanScopeEditor";
import styles from "./annual-plan.module.css";
import useAccountPreference from "../sinavlar/useAccountPreference";
import {useAccountProfile} from "../components/AccountProfile";
import {requestEditExit,useEditExitGuard} from "../sinavlar/edit-exit-guard";
import {fileError,type AccountFile} from "../sinavlar/account-files";
type Plan={fileId:string;fileName:string;title:string;year:string;grade:number;subject:"Türkçe";savedAt:string};
type PlanArchive={version:1;plans:Plan[]};
const uuid=/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
export function validPlans(value:unknown):value is PlanArchive{
 if(!value||typeof value!=="object")return false;const v=value as PlanArchive;
 return v.version===1&&Array.isArray(v.plans)&&v.plans.length<=200&&v.plans.every(p=>p&&typeof p.fileId==="string"&&uuid.test(p.fileId)&&typeof p.fileName==="string"&&p.fileName.length<=180&&typeof p.title==="string"&&p.title.trim().length>0&&p.title.length<=150&&typeof p.year==="string"&&p.year.length<=30&&[5,6,7,8].includes(p.grade)&&p.subject==="Türkçe"&&typeof p.savedAt==="string"&&Number.isFinite(Date.parse(p.savedAt)))&&new Set(v.plans.map(p=>p.fileId)).size===v.plans.length;
}
function validFile(value:unknown):value is AccountFile{if(!value||typeof value!=="object")return false;const v=value as AccountFile;return typeof v.id==="string"&&uuid.test(v.id)&&typeof v.name==="string"&&typeof v.size==="number"&&typeof v.created_at==="string";}
export default function YillikPlanlar(){
 const profile=useAccountProfile(),account=useAccountPreference<PlanArchive>("annual-turkish-plans-v1");
 const [grade,setGrade]=useState(5),[year,setYear]=useState(profile.academicYear),[title,setTitle]=useState("5. Sınıf Türkçe Yıllık Planı"),[file,setFile]=useState<File|null>(null);
 const [existing,setExisting]=useState(""),[busy,setBusy]=useState(false),[message,setMessage]=useState(""),[pending,setPending]=useState<Plan|null>(null),[filter,setFilter]=useState("");
 const [scopePlanId,setScopePlanId]=useState("");
 const input=useRef<HTMLInputElement>(null),running=useRef(false),mounted=useRef(true);
 useEditExitGuard(!!file||!!pending||busy,()=>{setFile(null);setPending(null);},"annual-plans");
 const invalid=account.ready&&account.value!==null&&!validPlans(account.value),plans=validPlans(account.value)?account.value.plans:[];
 useEffect(()=>{mounted.current=true;return()=>{mounted.current=false;};},[]);
 async function save(){
  if(running.current||!account.ready||invalid)return;
  if(!pending&&(!title.trim()||title.trim().length>150||!/^\d{4}[–-]\d{4}$/.test(year.trim()))){setMessage("Plan başlığını ve öğretim yılını kontrol edin. Yıl örneği: 2026–2027.");return;}
  if(plans.length>=200){setMessage("Yıllık plan listesi 200 kayıt sınırına ulaştı.");return;}
  if(!pending&&!file&&!existing){setMessage("Bir plan dosyası seçin.");return;}
  running.current=true;setBusy(true);setMessage("");
  try{
   let plan=pending;
   if(!plan){
    let record:AccountFile|undefined;
    if(existing){
     const archivedPlan=plans.find(p=>p.fileId===existing);
     record=archivedPlan?{id:archivedPlan.fileId,name:archivedPlan.fileName,size:0,created_at:archivedPlan.savedAt}:undefined;
    }
    else if(file){
     const form=new FormData();form.set("file",file);form.set("category","plan");
     const response=await fetch("/api/hesap-dosya",{method:"POST",body:form,signal:AbortSignal.timeout(60000)}),body=await response.json();
     if(!response.ok)throw Error(body.error||"Plan yüklenemedi.");
     if(!validFile(body.file))throw Error("Yükleme sonucu okunamadı. Dosya arşivini kontrol edin.");
     record=body.file;
    }
    if(!record)throw Error("Dosya bulunamadı.");
    plan={fileId:record.id,fileName:record.name,title:title.trim(),year:year.trim().replace('-','–'),grade,subject:"Türkçe",savedAt:new Date().toISOString()};
    setPending(plan);
   }
   const next:PlanArchive={version:1,plans:[plan,...plans.filter(p=>p.fileId!==plan.fileId)]};
   if(!await account.save(next)){setMessage("Dosya arşivde saklandı; plan listesine ekleme tamamlanamadı. Yeniden dene veya sayfayı yenileyip ‘Arşivdeki dosyayı kullan’ alanından seç.");return;}
   if(mounted.current){setPending(null);setFile(null);setExisting("");if(input.current)input.current.value="";setMessage("Yıllık plan hesabına kaydedildi. Başka bilgisayardan aynı hesapla indirebilirsin.");}
  }catch(e){if(mounted.current)setMessage(e instanceof Error?e.message:"Plan kaydedilemedi.");}
  finally{running.current=false;if(mounted.current)setBusy(false);}
 }
 const planFiles=new Map(plans.map(p=>[p.fileId,{id:p.fileId,name:p.fileName}]));
 if(pending)planFiles.set(pending.fileId,{id:pending.fileId,name:pending.fileName});
 const available=[...planFiles.values()];
 const years=[...new Set(plans.map(p=>p.year))];
 return <>
  <section className={`ui-panel space-y-4 ${styles.panel}`}><h2 className="text-lg font-semibold">Yıllık plan ekle</h2><div className="grid gap-4 sm:grid-cols-2">
   <label className="text-sm">Plan başlığı<input className="mt-1 block w-full" value={title} maxLength={150} disabled={busy||!!pending} onChange={e=>setTitle(e.target.value)}/></label>
   <label className="text-sm">Öğretim yılı<YearInput className="mt-1 block w-full" value={year} maxLength={30} disabled={busy||!!pending} onChange={e=>setYear(e.target.value)}/></label>
   <label className="text-sm">Sınıf düzeyi<select className="mt-1 block w-full" value={grade} disabled={busy||!!pending} onChange={e=>{const next=Number(e.target.value);setGrade(next);setTitle(`${next}. Sınıf Türkçe Yıllık Planı`);}}>{[5,6,7,8].map(g=><option key={g} value={g}>{g}. sınıf</option>)}</select></label>
   <label className="text-sm">Ders<input className="mt-1 block w-full" value="Türkçe" readOnly/></label>
  </div>
  <label className="block text-sm font-semibold">Plan dosyası<input ref={input} type="file" accept=".docx,.pdf,.txt" disabled={busy||!!pending} className="mt-2 block w-full" onChange={e=>{const f=e.target.files?.[0]||null;const problem=f?fileError(f.name,f.size)||(!/\.(docx|pdf|txt)$/i.test(f.name)?"DOCX, PDF veya TXT seçin.":""):"";setMessage(problem);setFile(problem?null:f);setExisting("");}}/></label>
  <p className="text-xs text-slate-500">DOCX, PDF veya TXT · En fazla 4 MB. Dosyanın aslı hesabına özel bulut arşivinde saklanır.</p>
  {!!available.length&&<label className="block text-sm">Arşivdeki dosyayı kullan<select className="mt-1 block w-full" disabled={busy||!!pending} value={existing} onChange={e=>{setExisting(e.target.value);setFile(null);if(input.current)input.current.value="";}}><option value="">Dosya seç</option>{available.map(f=><option key={f.id} value={f.id}>{f.name}</option>)}</select></label>}
  <button type="button" className="ui-button ui-button-primary" disabled={busy||account.busy||!account.ready||invalid||(!file&&!existing&&!pending)} onClick={()=>void save()}>{busy?"Kaydediliyor…":pending?"Listeye kaydetmeyi yeniden dene":"Planı hesabıma kaydet"}</button>
  {account.ready&&!invalid&&!file&&!existing&&!pending&&<p className="text-sm text-slate-500">Kaydetmek için bilgisayarından bir dosya seç veya arşivdeki dosyalardan birini kullan.</p>}
  {!account.ready&&!account.message&&<p className="text-sm">Hesap kayıtları yükleniyor…</p>}
  {(message||account.message||invalid)&&<p role="status" className="text-sm">{invalid?"Plan listesi okunamadı; kayıtların üzerine yazılmadı.":message||account.message}</p>}
  </section>
  <section className={`ui-panel space-y-4 ${styles.panel}`}><div className="flex flex-wrap items-center justify-between gap-3"><h2 className="text-lg font-semibold">Kayıtlı yıllık planlar</h2><select aria-label="Öğretim yılına göre filtrele" value={filter} onChange={e=>setFilter(e.target.value)}><option value="">Tüm öğretim yılları</option>{years.map(y=><option key={y}>{y}</option>)}</select></div>
  {account.ready&&!invalid&&!plans.length&&<p className="text-sm text-slate-500">Henüz yıllık plan kaydetmedin.</p>}
  <ul className="divide-y divide-slate-100">{plans.filter(p=>!filter||p.year===filter).map(plan=><li key={plan.fileId} className="flex flex-wrap items-center justify-between gap-3 py-4"><div className="min-w-0"><h3 className="font-semibold">{plan.title}</h3><p className="mt-1 text-sm text-slate-500">{plan.year} · {plan.grade}. sınıf · Türkçe</p><p className="mt-1 break-all text-xs text-slate-500">{plan.fileName}</p></div><button type="button" className="ui-button ui-button-secondary" onClick={()=>{if(scopePlanId===plan.fileId||requestEditExit("annual-plan-scope"))setScopePlanId(plan.fileId);}}>Hafta ve kazanımları incele</button><a className="ui-button ui-button-secondary" href={`/api/hesap-dosya?id=${encodeURIComponent(plan.fileId)}`}>Plan dosyasını indir</a></li>)}</ul>
  </section>
 {plans.find(p=>p.fileId===scopePlanId)&&<PlanScopeEditor key={scopePlanId} plan={plans.find(p=>p.fileId===scopePlanId)!}/>}
 </>;
}
