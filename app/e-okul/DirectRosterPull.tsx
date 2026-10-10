"use client";
import {useState} from "react";
import {useAccountProfile} from "../components/AccountProfile";
import {sendToEokul} from "./extension-transport";
import useExtensionId from "./useExtensionId";
import {studentRosterChanged} from "../data/student-roster";
import {validateRosterSource,type RosterSource} from "./roster-sync-model";
type Target={tabId:number;frameId:number;nonce:string;context:string;classId:string;year:string;term:number;kind:string};
type Reply={ok:boolean;candidates?:Target[];snapshot?:{classId:string;year:string;term:number;kind:string;grades:RosterSource[]}};
const bridge="ogretmen-asistani:eokul-sync:v1";
export default function DirectRosterPull({classId,onChanged}:{classId:string;onChanged:()=>void}){
 const profile=useAccountProfile(),[extensionId]=useExtensionId();
 const [busy,setBusy]=useState(false),[message,setMessage]=useState("");
 async function pull(){
  if(busy)return;setBusy(true);setMessage("");
  try{
   const found=await sendToEokul<Reply>(extensionId,{bridge,action:"roster",classId,year:profile.academicYear});
   const candidates=(found.candidates??[]).filter(target=>target.kind==="grades"&&target.classId===classId&&target.year.replace(/\D/g,"")===profile.academicYear.replace(/\D/g,"")&&[1,2].includes(target.term));
   if(candidates.length!==1)throw Error(candidates.length?"Bu şube için birden fazla e-Okul listesi açık. Tek listeyi açık bırakıp yeniden dene.":"e-Okul oturumunu açıp yeniden dene.");
   const target=candidates[0];
   const result=found.snapshot?found:await sendToEokul<Reply>(extensionId,{bridge,action:"pull",target,classId,year:profile.academicYear,term:target.term});
   const snapshot=result.snapshot;
   if(!snapshot||snapshot.kind!=="grades"||snapshot.classId!==classId||snapshot.term!==target.term||snapshot.year.replace(/\D/g,"")!==profile.academicYear.replace(/\D/g,""))throw Error("Alınan listenin şubesi, yılı veya dönemi uyuşmuyor. Kayıtlar korunuyor.");
   const source=validateRosterSource(snapshot.grades);

   setMessage("Liste alındı; resmî öğrenci listesiyle eşitleniyor…");
   const syncRequest=async(action:"preview"|"apply",fingerprint?:string)=>{
    const response=await fetch("/api/eokul-ogrenciler",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({action,source,classId,year:profile.academicYear,term:snapshot.term,fingerprint,automatic:true}),signal:AbortSignal.timeout(60000)});
    const data=await response.json();
    if(!response.ok){if(data.partial){onChanged();window.dispatchEvent(new Event(studentRosterChanged));}throw Error(data.error+(data.partial?" Bazı değişiklikler tamamlandı; yeniden güncelle.":""));}
    return data;
   };
   const preview=await syncRequest("preview"),saved=await syncRequest("apply",preview.fingerprint);
   onChanged();window.dispatchEvent(new Event(studentRosterChanged));
   setMessage(`Öğrenci listesi e-Okul’a göre güncellendi: ${saved.applied} yeni kayıt, ${saved.removed??0} silinen öğrenci.${saved.skipped?` Aynı numarada farklı ad bulunan ${saved.skipped} kayıt değiştirilmedi; eşleşmeyi kontrol et.`:""}`);
  }catch(error){const text=error instanceof Error?error.message:"Öğrenci listesi alınamadı.";setMessage(text.includes("Aktarım sayfası doğrulanamadı")?"Doğrudan öğrenci aktarımı için güncel eklentiyi yeniden yükle, ardından bu sayfayı yenile.":text);}finally{setBusy(false);}
 }
 return <><div className="flex flex-col gap-1"><button type="button" className="ui-button ui-button-secondary" disabled={busy} onClick={()=>void pull()}>{busy?"e-Okul’dan alınıyor…":"e-Okul’dan güncelle"}</button>{busy&&<p role="status" className="text-xs text-slate-500">İşlem sürüyor… Şube seçilip liste okunuyor.</p>}</div>{message&&<p role="status" className="w-full text-sm">{message}</p>}</>;
}
