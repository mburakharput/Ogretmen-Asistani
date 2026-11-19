"use client";
import {useEffect,useRef,useState} from "react";
import {decodeStore,emptyStore,type Store} from "./model";
import {reviewFolkloreStore} from "./folklore-editorial-review";
import {retainCurrentQuestionPool} from "./active-question-pool";
import {stableBackupJSON} from "./cloud-backup-data";
import {mergeSeparateExamRecords} from "./exam-store-merge";
const KEY="ogretmen-asistani:sinav-merkezi:v1",API="/api/sinav-hesap-kayit";
type State={store:Store;userId:string;revision:number;ready:boolean;locked:boolean;pending:boolean;message:string;legacy:Store|null;online:boolean;saving:boolean;lastSavedAt:string|null;fault:"none"|"error"|"conflict"|"auth"|"local"};
type Cache={userId:string;revision:number;store:Store;pending:boolean};
const initial=():State=>({store:emptyStore(),userId:"",revision:0,ready:false,locked:true,pending:false,message:"Hesabındaki kayıtlar açılıyor…",legacy:null,online:true,saving:false,lastSavedAt:null,fault:"none"});
const cacheKey=(id:string)=>KEY+":account:"+id;
async function request(init?:RequestInit){const r=await fetch(API,{...init,cache:"no-store",signal:AbortSignal.timeout(35000)}),data=await r.json();if(!r.ok)throw Object.assign(Error(data.error||"Bağlantı tamamlanamadı."),{status:r.status});return data;}
export default function useAccountExamStore(){
 const [state,setState]=useState<State>(initial),ref=useRef(state),sending=useRef(false),alive=useRef(true);
 function change(patch:Partial<State>){ref.current={...ref.current,...patch};if(alive.current)setState(ref.current);}
 function cache(value:State){const record:Cache={userId:value.userId,revision:value.revision,store:value.store,pending:value.pending};localStorage.setItem(cacheKey(value.userId),JSON.stringify(record));}
 function mirror(value:State){try{localStorage.setItem(KEY,JSON.stringify(value.store));localStorage.setItem(KEY+":owner",value.userId);window.dispatchEvent(new Event("exam-store-changed"));}catch{/* Hesaba özel kuyruk esas yerel kopyadır. */}}
 async function flush(){if(sending.current||!ref.current.pending||ref.current.locked||!ref.current.online)return;sending.current=true;change({saving:true,fault:"none"});const snapshot=ref.current;try{const data=await request({method:"PUT",headers:{"Content-Type":"application/json"},body:JSON.stringify({userId:snapshot.userId,revision:snapshot.revision,store:snapshot.store})});if(ref.current.userId!==snapshot.userId)return;const pending=stableBackupJSON(ref.current.store)!==stableBackupJSON(snapshot.store);change({revision:data.revision,pending,lastSavedAt:data.updatedAt||null,fault:"none",message:pending?"Yeni değişiklikler buluta aktarılıyor…":"Hesabına kaydedildi. Başka cihazda giriş yapınca kayıtların gelecek."});cache(ref.current);mirror(ref.current);}catch(error){const e=error as Error&{status?:number};change({locked:[401,403,409,413].includes(e.status||0),fault:e.status===409?"conflict":[401,403].includes(e.status||0)?"auth":"error",message:e.message+" Bekleyen kopyayı indirebilirsin."});}finally{sending.current=false;change({saving:false});if(ref.current.pending&&!ref.current.locked&&ref.current.revision!==snapshot.revision)void flush();}}
 async function load(){if(sending.current||!ref.current.online)return;try{const data=await request();if(!alive.current)return;
  if(ref.current.ready){if(data.userId!==ref.current.userId){change({locked:true,fault:"auth",message:"Hesap değişti. Sayfayı yenile; önceki hesabın kayıtları aktarılmadı."});return;}if(data.revision!==ref.current.revision){
    if(!ref.current.pending){
      const cloud=data.store?decodeStore(JSON.stringify(data.store)):emptyStore();
      const updated={...ref.current,store:cloud,revision:data.revision,locked:false,pending:false,fault:"none" as const,lastSavedAt:data.updatedAt||null,message:"Başka cihazdaki güncel sınav kayıtları otomatik açıldı."};
      cache(updated);change(updated);mirror(updated);return;
    }
    change({locked:true,fault:"conflict",message:"İki cihazda farklı bekleyen kayıt var. Hiçbiri silinmedi. Koruma kopyasını indirip güvenli birleştirmeyi dene."});return;
  }if(ref.current.fault==="auth"||!ref.current.locked)change({locked:false,fault:"none",lastSavedAt:data.updatedAt||ref.current.lastSavedAt,message:ref.current.pending?"Bekleyen kayıtlar buluta aktarılıyor…":"Hesabındaki güncel kayıtlar doğrulandı."});if(ref.current.pending)void flush();return;}
  let legacy:Store|null=null;const raw=localStorage.getItem(KEY),owner=localStorage.getItem(KEY+":owner");if(raw&&(!owner||owner===data.userId))try{const candidate=decodeStore(raw);if(candidate.exams.length||candidate.questions.length||candidate.scenarios.length||candidate.passages?.length)legacy=candidate;}catch{}
  let local:Cache|null=null;const saved=localStorage.getItem(cacheKey(data.userId));if(saved){const c=JSON.parse(saved);if(c.userId===data.userId&&Number.isSafeInteger(c.revision)&&c.revision>=0)local={...c,store:decodeStore(JSON.stringify(c.store))};}
  const cloud=data.store?decodeStore(JSON.stringify(data.store)):emptyStore();const conflict=!!local?.pending&&local.revision!==data.revision;const original=local?.pending?local.store:cloud;const store=original;const cleaned=false;
  change({store,userId:data.userId,revision:conflict?local!.revision:data.revision,ready:true,locked:conflict,pending:!!local?.pending||cleaned,legacy:data.revision===0?legacy:null,lastSavedAt:data.updatedAt||null,fault:conflict?"conflict":"none",message:conflict?"Başka cihazdaki kayıt değişmiş. Bekleyen kopyayı indirip güncel kayıtları aç.":local?.pending?"Bekleyen kayıtlar buluta aktarılıyor…":data.revision===0?"Hesap kaydı hazır. Mevcut tarayıcı kayıtlarını aşağıdaki düğmeyle aktar.":"Hesabındaki güncel kayıtlar açıldı."});cache(ref.current);
  // Eski kayıtlar aktarılmadan ortak geçici kopyanın üzerine yazılmaz.
  if(!legacy||data.revision>0)mirror(ref.current);if(ref.current.pending&&!conflict)void flush();
 }catch(error){change({fault:"error",message:error instanceof Error?error.message:"Bağlantı kurulamadı."});}}
 async function mergeConflict(){
   const current=ref.current;
   if(!current.ready||!current.online||current.saving||current.fault!=="conflict")return;
   try{
     const data=await request();
     if(data.userId!==current.userId)throw Error("Hesap değişmiş; birleştirme yapılamaz.");
     const cloud=data.store?decodeStore(JSON.stringify(data.store)):emptyStore();
     const merged=mergeSeparateExamRecords(current.store,cloud);
     if(merged.conflicts.length){
       change({message:`Aynı kayıtlar iki tarafta farklı düzenlenmiş (${merged.conflicts.length} çakışma). Hiçbir kayıt değiştirilmedi. Önce koruma kopyasını indir; çakışmalar: ${merged.conflicts.slice(0,3).join(", ")}`});
       return;
     }
     const updated={...ref.current,store:merged.store,revision:data.revision,locked:false,pending:merged.added>0,fault:"none" as const,message:merged.added?`${merged.added} ayrı kayıt güvenle birleştirildi; buluta aktarılıyor…`:"Buluttaki güncel kayıtlarla eşitlendi."};
     cache(updated);change(updated);mirror(updated);
     if(merged.added)void flush();
   }catch(error){change({message:error instanceof Error?error.message:"Birleştirme yapılamadı; kayıtlar korunuyor."});}
 }
 async function backupBothAndSaveLocal(){
  const current=ref.current;
  if(!current.ready||!current.online||current.saving||!current.pending||current.fault!=="conflict")return;
  try{
    const data=await request();
    if(data.userId!==current.userId)throw Error("Hesap değişti. Kayıtlar aktarılmadı.");
    const cloud=data.store?decodeStore(JSON.stringify(data.store)):emptyStore();
    const backup={exportedAt:new Date().toISOString(),purpose:"Sınav Merkezi sürüm çakışması koruma kopyası",local:{revision:current.revision,store:current.store},cloud:{revision:data.revision,store:cloud}};
    const url=URL.createObjectURL(new Blob([JSON.stringify(backup,null,2)],{type:"application/json"}));
    const a=document.createElement("a");a.href=url;a.download="sinav-yerel-bulut-cift-yedek.json";a.click();setTimeout(()=>URL.revokeObjectURL(url),30000);
    if(!window.confirm("Yerel ve bulut sürümlerini içeren yedek indirme işlemi başlatıldı. Dosyanın indirildiğini doğruladın mı? Devam edersen bu tarayıcıdaki SINAV kayıtları buluttakilerin yerine geçecek; eski bulut sürümünü yalnızca indirdiğin yedekten geri alabilirsin. Devam edilsin mi?")){
      change({message:"Çift taraflı yedek indirme işlemi başlatıldı. Onay verilmediği için bulut değiştirilmedi."});return;
    }
    // Compare-and-swap with the newest remote revision; concurrent writes remain protected.
    change({saving:true,message:"Yerel sınav kayıtları buluta aktarılıyor…"});
    const saved=await request({method:"PUT",headers:{"Content-Type":"application/json"},body:JSON.stringify({userId:current.userId,revision:data.revision,store:current.store})});
    const unchanged=stableBackupJSON(ref.current.store)===stableBackupJSON(current.store);
    const updated={...ref.current,revision:saved.revision,locked:false,pending:!unchanged,fault:"none" as const,lastSavedAt:saved.updatedAt||null,message:unchanged?"Yerel sınav kayıtları buluta başarıyla kaydedildi.":"Önceki sürüm buluta kaydedildi, daha yeni değişiklikler aktarılacak."};
    cache(updated);change(updated);mirror(updated);
    if(!unchanged)setTimeout(()=>void flush(),0);
  }catch(error){const e=error as Error&{status?:number};change({locked:true,fault:e.status===401?"auth":"conflict",message:e.status===409?"İşlem sırasında bulut yeniden değişti. Hiçbir kayıt ezilmedi. Yeniden çift yedek alıp dene.":e.message});}
  finally{change({saving:false});}
 }
 function persist(next:Store,migration=false){const s=ref.current;if(!s.ready||s.locked)return false;if(s.legacy&&!migration){change({message:"Önce mevcut tarayıcı kayıtlarını hesabına aktar."});return false;}try{const valid=reviewFolkloreStore(retainCurrentQuestionPool(decodeStore(JSON.stringify(next))));if(new TextEncoder().encode(JSON.stringify(valid)).length>10*1024*1024)throw Error("Kayıt 10 MB sınırını aşıyor. Görselleri küçült.");const updated={...s,store:valid,pending:true,fault:"none" as const,message:s.online?"Bilgisayarda korundu; buluta aktarılıyor…":"Bu tarayıcıda korundu. İnternet gelince hesabına aktarılacak."};cache(updated);change(updated);setTimeout(()=>{if(!alive.current||ref.current.userId!==updated.userId)return;mirror(ref.current);void flush();},0);return true;}catch(error){change({fault:"local",message:error instanceof Error?error.message:"Bilgisayarda koruma kopyası oluşturulamadı; değişiklik kaydedilmedi."});return false;}}
 function importLegacy(){if(!ref.current.legacy)return;if(!window.confirm("Bu tarayıcıdaki mevcut soru, metin, sınav ve puanlar giriş yaptığın hesaba aktarılsın mı?"))return;if(persist(ref.current.legacy,true))change({legacy:null});}
 function download(){const s=ref.current;const url=URL.createObjectURL(new Blob([JSON.stringify(s.pending?s.store:s.legacy||s.store)],{type:"application/json"}));const a=document.createElement("a");a.href=url;a.download="sinav-kayitlari-koruma.json";a.click();URL.revokeObjectURL(url);}
 async function reload(){if(!confirm("Bu bilgisayardaki bekleyen kopyayı ve kaydedilmemiş düzenlemeleri önce indir/kaydet. Güncel hesap kayıtlarını açmak için sayfa yenilensin mi?"))return;try{const data=await request();if(data.userId!==ref.current.userId)throw Error("Hesap değişti. Sayfayı normal olarak yenile.");const cloud=data.store?decodeStore(JSON.stringify(data.store)):emptyStore();cache({...ref.current,store:cloud,revision:data.revision,pending:false});mirror({...ref.current,store:cloud});window.location.reload();}catch(e){change({message:e instanceof Error?e.message:"Kayıt açılamadı."});}}
 useEffect(()=>{alive.current=true;change({online:navigator.onLine,message:navigator.onLine?ref.current.message:"İnternet bağlantısı yok. Hesap kayıtlarını açmak için yeniden bağlan."});void load();const timer=setInterval(()=>{if(ref.current.pending)void flush();},10000);const online=()=>{change({online:true});void load();},offline=()=>change({online:false,saving:false,message:ref.current.pending?"Bu tarayıcıda bekleyen kayıt var. İnternet gelince hesabına aktarılacak.":"İnternet bağlantısı yok. Son doğrulanan hesap kayıtları açık."}),focus=()=>{if(!ref.current.pending)void load();};const leave=(e:BeforeUnloadEvent)=>{if(ref.current.pending){e.preventDefault();e.returnValue="";}};window.addEventListener("online",online);window.addEventListener("offline",offline);window.addEventListener("focus",focus);window.addEventListener("beforeunload",leave);return()=>{alive.current=false;clearInterval(timer);window.removeEventListener("online",online);window.removeEventListener("offline",offline);window.removeEventListener("focus",focus);window.removeEventListener("beforeunload",leave);};},[]);
 return {...state,locked:state.locked||!!state.legacy,persist,importLegacy,download,reload,mergeConflict,backupBothAndSaveLocal,retry:()=>{change({online:navigator.onLine});if(!navigator.onLine)return;if(!ref.current.ready||!ref.current.pending||ref.current.fault==="auth")void load();else if(!ref.current.locked)void flush();}};
}

