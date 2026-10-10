"use client";
import {useState} from "react";
import {useAccountProfile} from "../components/AccountProfile";
import {sendToEokul} from "./extension-transport";
import useExtensionId from "./useExtensionId";
import RosterSync from "./RosterSync";
import {validateRosterSource,type RosterSource} from "./roster-sync-model";
type Target={tabId:number;frameId:number;nonce:string;context:string;classId:string;year:string;term:number;kind:string};
type Reply={ok:boolean;candidates?:Target[];snapshot?:{classId:string;year:string;term:number;kind:string;grades:RosterSource[]}};
const bridge="ogretmen-asistani:eokul-sync:v1";
export default function DirectRosterPull({classId,onChanged}:{classId:string;onChanged:()=>void}){
 const profile=useAccountProfile(),[extensionId]=useExtensionId();
 const [busy,setBusy]=useState(false),[message,setMessage]=useState(""),[incoming,setIncoming]=useState<{source:RosterSource[];term:number}|null>(null);
 async function pull(){
  if(busy)return;setBusy(true);setMessage("");setIncoming(null);
  try{
   const found=await sendToEokul<Reply>(extensionId,{bridge,action:"roster",classId,year:profile.academicYear});
   const candidates=(found.candidates??[]).filter(target=>target.kind==="grades"&&target.classId===classId&&target.year.replace(/\D/g,"")===profile.academicYear.replace(/\D/g,"")&&[1,2].includes(target.term));
   if(candidates.length!==1)throw Error(candidates.length?"Bu şube için birden fazla e-Okul listesi açık. Tek listeyi açık bırakıp yeniden dene.":"e-Okul oturumunu açıp yeniden dene.");
   const target=candidates[0];
   const result=found.snapshot?found:await sendToEokul<Reply>(extensionId,{bridge,action:"pull",target,classId,year:profile.academicYear,term:target.term});
   const snapshot=result.snapshot;
   if(!snapshot||snapshot.kind!=="grades"||snapshot.classId!==classId||snapshot.term!==target.term||snapshot.year.replace(/\D/g,"")!==profile.academicYear.replace(/\D/g,""))throw Error("Alınan listenin şubesi, yılı veya dönemi uyuşmuyor. Kayıtlar korunuyor.");
   const source=validateRosterSource(snapshot.grades);
   setIncoming({source,term:snapshot.term});setMessage(`${source.length} öğrenci e-Okul’dan alındı. Eşleşmeleri önizleyip yeni öğrencileri onayla; henüz kayıt yapılmadı.`);
  }catch(error){const text=error instanceof Error?error.message:"Öğrenci listesi alınamadı.";setMessage(text.includes("Aktarım sayfası doğrulanamadı")?"Doğrudan öğrenci aktarımı için güncel eklentiyi yeniden yükle, ardından bu sayfayı yenile.":text);}finally{setBusy(false);}
 }
 return <><div className="flex flex-col gap-1"><button type="button" className="ui-button ui-button-secondary" disabled={busy} onClick={()=>void pull()}>{busy?"e-Okul’dan alınıyor…":"e-Okul’dan güncelle"}</button>{busy&&<p role="status" className="text-xs text-slate-500">İşlem sürüyor… Şube seçilip liste okunuyor.</p>}</div>{message&&<p role="status" className="w-full text-sm">{message}</p>}{incoming&&<div className="w-full"><RosterSync source={incoming.source} classId={classId} year={profile.academicYear} term={incoming.term} onChanged={onChanged}/></div>}</>;
}
