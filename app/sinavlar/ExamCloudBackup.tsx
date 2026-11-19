"use client";
import { AppDisclosure, DisclosureTitle } from "../components/AppDisclosure";

import {useEffect,useRef,useState} from "react";
import {decodeStore,type Store} from "./model";
import {stableBackupJSON} from "./cloud-backup-data";
const KEY="ogretmen-asistani:sinav-merkezi:v1",api="/api/sinav-bulut-yedek";
type Backup={id:string;created_at:string;label:string;bytes:number;question_count:number;passage_count:number;exam_count:number};
const button="rounded-xl border px-4 py-2 disabled:opacity-40";
async function request(url:string,init?:RequestInit){const response=await fetch(url,{...init,cache:"no-store",signal:AbortSignal.timeout(35000)});const data=await response.json();if(!response.ok)throw Error(data.error||"Bulut bağlantısı tamamlanamadı.");return data;}
function current(){const raw=localStorage.getItem(KEY);if(!raw)throw Error("Önce kayıtlarını programa kaydet.");return decodeStore(raw);}
export default function ExamCloudBackup({disabled,onRestore}:{disabled:boolean;onRestore:(store:Store)=>boolean}){
 const [backups,setBackups]=useState<Backup[]>([]),[user,setUser]=useState(""),[auto,setAuto]=useState(false),[busy,setBusy]=useState(false),[message,setMessage]=useState(""),[label,setLabel]=useState(""),[selected,setSelected]=useState<{backup:Backup;store:Store}|null>(null);
 const running=useRef(false),last=useRef(""),lastTime=useRef(0);
 async function refresh(){const data=await request(api);setUser(data.userId);setBackups(data.backups);setAuto(localStorage.getItem(KEY+":auto:"+data.userId)==="true");return data.userId as string;}
 async function upload(store:Store,name:string){const result=await request(api,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({store,label:name})});setBackups(old=>[result.backup,...old].slice(0,100));setUser(result.userId);last.current=stableBackupJSON(store);lastTime.current=Date.now();return result.userId as string;}
 async function action(work:()=>Promise<void>){if(running.current||disabled)return;running.current=true;setBusy(true);setMessage("");try{await work();}catch(e){setMessage(e instanceof Error?e.message:"İşlem tamamlanamadı; bilgisayarındaki kayıtlar korunuyor.");}finally{running.current=false;setBusy(false);}}
 useEffect(()=>{
  if(disabled)return;
  let cancelled=false;
  // Set state when the external network request completes, not synchronously in the effect.
  void request(api).then(data=>{
    if(cancelled)return;
    setUser(data.userId);
    setBackups(data.backups);
    setAuto(localStorage.getItem(KEY+":auto:"+data.userId)==="true");
  }).catch(()=>{});
  return ()=>{cancelled=true;};
 },[disabled]);
 useEffect(()=>{if(!auto||!user||disabled)return;const timer=setInterval(()=>{if(running.current||Date.now()-lastTime.current<15*60*1000)return;void action(async()=>{if(localStorage.getItem(KEY+":owner")!==user){setAuto(false);return;}const store=current();if(stableBackupJSON(store)===last.current)return;if(backups.length>=100){setMessage("100 bulut yedeği var. Otomatik yedek için eski kopyalardan bazılarını sil.");return;}const account=await refresh();if(account!==user){setAuto(false);return;}await upload(store,"Otomatik yedek");setMessage("Kaydedilmiş kayıtların otomatik bulut yedeği alındı.");});},60000);return()=>clearInterval(timer);},[auto,user,disabled,backups.length]);
 return <AppDisclosure className="my-4 rounded-2xl border bg-white p-4 print:hidden"><DisclosureTitle className="cursor-pointer font-bold">☁ Bulut yedekleri</DisclosureTitle><div className="mt-4 space-y-3 text-sm">
 <p>Sorular, metinler, sınavlar ve kaydedilmiş öğrenci puanları hesabına bağlı ayrı kopyalar halinde saklanır. Düzenleme ekranındaki kaydedilmemiş değişiklikler bu yedeğe girmez.</p>
 <input className="rounded-xl border p-2" maxLength={120} placeholder="Yedek adı (isteğe bağlı)" value={label} onChange={e=>setLabel(e.target.value)}/>
 <div className="flex flex-wrap gap-2"><button className={button} disabled={disabled||busy} onClick={()=>void action(async()=>{const account=await refresh(),owner=localStorage.getItem(KEY+":owner");if(owner&&owner!==account&&!confirm("Bu tarayıcıdaki kayıtları şu an giriş yaptığın hesaba kopyalamak istiyor musun?"))return;const id=await upload(current(),label.trim()||"Elle oluşturulan yedek");localStorage.setItem(KEY+":owner",id);setMessage("Bulut yedeği oluşturuldu.");})}>Buluta yedekle</button><button className={button} disabled={disabled||busy} onClick={()=>void action(async()=>{await refresh();setMessage("Yedek listesi yenilendi.");})}>Yedekleri yenile</button></div>
 <label className="block"><input type="checkbox" checked={auto} disabled={!user||busy||disabled} onChange={e=>{if(e.target.checked&&localStorage.getItem(KEY+":owner")!==user){setMessage("Otomatik yedeklemeyi açmadan önce bu hesaba bir kez Buluta yedekle düğmesiyle yedek al.");return;}setAuto(e.target.checked);localStorage.setItem(KEY+":auto:"+user,String(e.target.checked));}}/> Kaydedilmiş değişiklikleri otomatik yedekle (en sık 15 dakikada bir)</label>
 {busy&&<p>Bulut işlemi sürüyor…</p>}{message&&<p role="status" className="rounded-xl bg-blue-50 p-3">{message}</p>}
 <p className="text-slate-500">Son 100 kopya gösterilir. Otomatik yedekleme bu sayfa açıkken çalışır. <a href="/giris" className="underline">Hesaba giriş</a></p>
 {backups.map(item=><div key={item.id} className="flex flex-wrap items-center gap-3 rounded-xl border p-3"><div className="mr-auto"><b>{item.label}</b><p>{new Date(item.created_at).toLocaleString("tr-TR")} · {item.question_count} soru · {item.passage_count} metin · {item.exam_count} sınav · {(item.bytes/1024).toFixed(0)} KB</p></div><button className={button} disabled={busy||disabled} onClick={()=>void action(async()=>{const data=await request(api+"?id="+item.id);setSelected({backup:item,store:decodeStore(JSON.stringify(data.store))});})}>Geri yüklemeyi incele</button><button className={button} disabled={busy||disabled} onClick={()=>void action(async()=>{if(!confirm("Yalnızca bu bulut kopyası silinsin mi?"))return;await request(api+"?id="+item.id,{method:"DELETE"});setBackups(old=>old.filter(x=>x.id!==item.id));if(selected?.backup.id===item.id)setSelected(null);setMessage("Bulut kopyası silindi.");})}>Sil</button></div>)}
 {selected&&<div className="rounded-xl border bg-amber-50 p-3"><p><b>{selected.backup.label}</b> yüklenirse bu tarayıcıdaki soru, metin, sınav ve puan kayıtlarının yerini alır. Önce mevcut kayıtlarının koruma yedeği buluta alınır.</p><button className={button} disabled={busy||disabled} onClick={()=>void action(async()=>{if(!confirm("Seçilen yedek bu tarayıcıya geri yüklensin mi? Kaydedilmemiş düzenlemeleri önce kaydet."))return;await upload(current(),"Geri yükleme öncesi koruma yedeği");if(!onRestore(selected.store))throw Error("Geri yükleme tamamlanmadı. Mevcut kayıtlarının bulut kopyası alındı.");last.current=stableBackupJSON(selected.store);setSelected(null);setMessage("Yedek geri yüklendi. Önceki kayıtların koruma kopyası bulutta saklanıyor.");})}>Koruma yedeği al ve geri yükle</button><button className={button} onClick={()=>setSelected(null)}>Vazgeç</button></div>}
 </div></AppDisclosure>;
}
