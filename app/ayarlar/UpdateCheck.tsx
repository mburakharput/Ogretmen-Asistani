"use client";

import { useState } from "react";

const RELEASES_URL = "https://github.com/mburakharput/uygulama-guncellemeleri/releases";
const API_URL = "https://api.github.com/repos/mburakharput/uygulama-guncellemeleri/releases?per_page=100";
const CURRENT_VERSION = process.env.NEXT_PUBLIC_APP_VERSION || "1.0.0";
type Release = { tag_name?: string; html_url?: string; draft?: boolean; prerelease?: boolean; assets?: Array<{name:string;browser_download_url:string}> };
function numbers(value: string): number[] | null {
  return /^\d+\.\d+\.\d+$/.test(value) ? value.split(".").map(Number) : null;
}
export function isNewerVersion(candidate: string, current: string): boolean {
  const next = numbers(candidate), previous = numbers(current);
  if (!next || !previous) return false;
  for(let i=0;i<3;i++){ if(next[i]!==previous[i]) return next[i]>previous[i]; }
  return false;
}
export default function UpdateCheck() {
  const [busy,setBusy]=useState(false);
  const [message,setMessage]=useState("");
  const [download,setDownload]=useState("");
  async function check(){
    setBusy(true);setDownload("");setMessage("Güncellemeler kontrol ediliyor…");
    try {
      const response=await fetch(API_URL,{cache:"no-store",headers:{"Accept":"application/vnd.github+json"}});
      if(!response.ok)throw new Error("GitHub sürüm listesine erişilemedi.");
      const data:unknown=await response.json();
      if(!Array.isArray(data))throw new Error("Sürüm yanıtı beklenen biçimde değil.");
      const releases=(data as Release[]).filter(r=>!r.draft&&!r.prerelease&&/^OgretmenAsistani-v\d+\.\d+\.\d+$/.test(r.tag_name||""))
        .sort((a,b)=> {const av=(a.tag_name||"").split("-v")[1],bv=(b.tag_name||"").split("-v")[1];return isNewerVersion(av,bv)?-1:isNewerVersion(bv,av)?1:0;});
      const latest=releases[0], version=latest?.tag_name?.split("-v")[1];
      if(!latest||!version){setMessage("Yayımlanmış Öğretmen Asistanı sürümü bulunamadı.");return;}
      if(!isNewerVersion(version,CURRENT_VERSION)){setMessage("Yeni güncelleme bulunamadı.");return;}
      const installer=latest.assets?.find(a=>a.name===`OgretmenAsistani-${version}-Setup-x64.exe`);
      if(!installer){setMessage(`Yeni sürüm ${version} duyurulmuş ancak Windows kurulum dosyası henüz yüklenmemiş.`);return;}
      setDownload(installer.browser_download_url);
      setMessage(`Yeni sürüm bulundu: ${version}. Kurulumdan önce açık çalışmalarını kaydet.`);
    }catch(error){setMessage(error instanceof Error?error.message:"Güncelleme kontrolü yapılamadı.");}
    finally{setBusy(false);}
  }
  return <section aria-label="Uygulama güncellemeleri" className="ui-panel space-y-3">
    <h2 className="text-lg font-semibold">Uygulama Güncellemeleri</h2>
    <p className="text-sm text-slate-600">Mevcut sürüm: {CURRENT_VERSION}. Güncellemeler resmi GitHub yayın deposundan kontrol edilir; otomatik kurulum yapılmaz.</p>
    <div className="flex flex-wrap items-center gap-3">
      <button className="ui-button ui-button-secondary" type="button" onClick={()=>void check()} disabled={busy}>{busy?"Kontrol ediliyor…":"Güncellemeleri denetle"}</button>
      {download&&<a className="ui-button ui-button-primary" href={download} target="_blank" rel="noopener noreferrer">Güncellemeyi indir</a>}
    </div>
    {message&&<p role="status" className="text-sm">{message}</p>}
  </section>;
}
