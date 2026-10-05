"use client";
import {useSyncExternalStore} from "react";

export function isPersonalComputerHost(hostname:string){
  return ["localhost","127.0.0.1","[::1]","::1"].includes(hostname.toLowerCase());
}
const subscribe=()=>()=>{};
export function useLocalAiAvailable(){
  return useSyncExternalStore(subscribe,()=>isPersonalComputerHost(window.location.hostname),()=>false);
}
export default function LocalAiNotice({feature,local,section="sinavlar"}:{feature:string;local:boolean;section?:"sinavlar"}){
  return <aside className="my-3 rounded-xl border border-amber-200 bg-amber-50 p-3 text-sm text-amber-950">
    <p className="font-semibold">{local?"Kişisel bilgisayarda yapay zekâ":"Bu işlem kişisel bilgisayarında çalışır"}</p>
    <p className="mt-1">{local?`${feature} için bilgisayarındaki yerel yapay zekâ servisi kullanılır.`:`${feature} için kişisel bilgisayarındaki uygulamayı aç. Bulut sitesi bu servisi çalıştıramaz.`}</p>
    {!local&&<><p className="mt-2">Bu bilgisayarda Windows başlatıcısı bir kez kurulmuş olmalı. Düğme, kapalı olan yerel uygulamayı arka planda başlatır. Tarayıcı açma onayı isteyebilir. Aynı hesabınla giriş yap; hesabına kaydedilmiş kayıtlar orada da görünür. Bu ekrandaki değişiklikleri önce kaydet. Açık form ve seçili dosyalar diğer pencereye aktarılmaz.</p>
      <div className="mt-3 flex flex-wrap items-center gap-3"><a href="ogretmen-asistani://open" className="inline-block rounded-lg border border-amber-300 bg-white px-3 py-2 font-semibold">Kişisel uygulamayı başlat ve aç</a><a href={`http://127.0.0.1:3000/${section}`} target="_blank" rel="noopener noreferrer" className="underline">Uygulama zaten açıksa buradan aç ↗</a></div></>}
  </aside>;
}

