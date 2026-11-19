"use client";

import { useState } from "react";

const CURRENT_VERSION = process.env.NEXT_PUBLIC_APP_VERSION || "1.0.0";
type CheckResult={available:boolean;version?:string;name?:string};
type DownloadResult={cancelled?:boolean;downloaded?:boolean;name?:string;launched?:boolean};
type UpdateBridge={check:()=>Promise<CheckResult>;download:()=>Promise<DownloadResult>};
declare global {interface Window {teacherSignedUpdates?:UpdateBridge}}

export default function UpdateCheck(){
 const [busy,setBusy]=useState(false);
 const [message,setMessage]=useState("");
 const [offer,setOffer]=useState("");
 async function check(){
  setBusy(true);setMessage("Güncellemeler denetleniyor…");setOffer("");
  try{
   const bridge=window.teacherSignedUpdates;
   if(!bridge)throw Error("İmzalı güncelleme denetimi yalnızca Windows masaüstü uygulamasında kullanılabilir.");
   const info=await bridge.check();
   if(!info.available){setMessage("Yeni güncelleme bulunamadı.");return;}
   if(!info.name||!info.version)throw Error("Güncelleme yanıtı eksik.");
   setOffer(info.name);
   setMessage(`Doğrulanmış yeni sürüm: ${info.version}. Dosya: ${info.name}. Kurulum öncesinde çalışmalarını kaydet.`);
  }catch(e){setMessage(e instanceof Error?e.message:"Güncelleme doğrulanamadı.");}
  finally{setBusy(false);}
 }
 async function download(){
  setBusy(true);setMessage("İmzalı yayın ve indirme dosyası doğrulanıyor…");
  try{
   const info=await window.teacherSignedUpdates?.download();
   if(!info)throw Error("Güvenli güncelleme servisi kullanılamıyor.");
   if(info.cancelled){setMessage("İndirme iptal edildi.");return;}
   setOffer("");
   setMessage(info.launched?"Doğrulanmış kurulum dosyası onayınla açıldı.":"Doğrulanmış kurulum dosyası kaydedildi. Kurulum başlatılmadı.");
  }catch(e){setMessage(e instanceof Error?e.message:"Dosyanın bütünlüğü doğrulanamadı.");}
  finally{setBusy(false);}
 }
 return <section aria-label="Uygulama güncellemeleri" className="ui-panel space-y-3">
  <h2 className="text-lg font-semibold">Uygulama Güncellemeleri</h2>
  <p className="text-sm text-slate-600">Mevcut sürüm: {CURRENT_VERSION}. Güncellemeler resmî GitHub yayın deposundaki Ed25519 imzalı manifestten doğrulanır. Kurulum için ayrıca onay istenir.</p>
  <div className="flex flex-wrap items-center gap-3">
   <button className="ui-button ui-button-secondary" type="button" onClick={()=>void check()} disabled={busy}>{busy?"İşleniyor…":"Güncellemeleri denetle"}</button>
   {offer&&<button className="ui-button ui-button-primary" type="button" onClick={()=>void download()} disabled={busy}>Doğrulanmış güncellemeyi indir</button>}
  </div>
  {message&&<p role="status" className="text-sm">{message}</p>}
 </section>;
}
