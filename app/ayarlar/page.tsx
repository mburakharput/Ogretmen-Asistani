"use client";
import YearInput from "../components/YearInput";
import UpdateCheck from "./UpdateCheck";
import PageHeader from "../components/PageHeader";
import {useState} from "react";
import {defaultProfile,validProfile,type Profile} from "../components/AccountProfile";
import useAccountPreference from "../sinavlar/useAccountPreference";
import {useEditExitGuard} from "../sinavlar/edit-exit-guard";
export default function Settings(){
 const settings=useAccountPreference<Profile>("profile");
 const [local,setLocal]=useState<Profile|null>(null);
 const saved=validProfile(settings.value)?settings.value:defaultProfile;
 const profile=local||saved,dirty=!!local&&JSON.stringify(local)!==JSON.stringify(saved);
 const invalid=settings.ready&&settings.value!==null&&!validProfile(settings.value);
 useEditExitGuard(dirty,()=>setLocal(null),"settings");
 return <main className="mx-auto max-w-3xl space-y-4 p-6"><PageHeader title="Hesap Ayarları" icon="settings" description="Öğretmen ve okul bilgilerin belgelerine aktarılır; hesabında saklanır."/>
 <section className="ui-panel grid gap-4">{([['teacherName','Öğretmen adı soyadı'],['schoolName','Okul adı'],['academicYear','Öğretim yılı'],['branch','Branş']] as const).map(([key,label])=><label key={key}>{label}<YearInput yearField={key==="academicYear"} className="mt-2 block w-full" maxLength={150} disabled={!settings.ready||settings.busy||invalid} value={profile[key]} onChange={e=>setLocal({...profile,[key]:e.target.value})}/></label>)}
 <div className="flex flex-wrap gap-2"><button disabled={!settings.ready||settings.busy||invalid||!validProfile(profile)||!dirty} className="ui-button ui-button-primary" onClick={async()=>{if(await settings.save(profile)){setLocal(null);window.location.reload();}}}>{settings.busy?"Kaydediliyor…":"Ayarları hesabıma kaydet"}</button>{dirty&&<button className="ui-button ui-button-secondary" disabled={settings.busy} onClick={()=>setLocal(null)}>Değişiklikleri geri al</button>}</div>
 <p role="status">{invalid?"Kayıtlı profil bu sürümde okunamadı; mevcut bilgiler korunuyor.":settings.message||(!settings.ready?"Bilgiler açılıyor…":dirty?"Kaydedilmemiş değişiklikler var.":"Bilgiler güncel.")}</p></section>
 <UpdateCheck/>
 <p className="text-sm">Fotoğraf okuma için bilgisayarındaki yerel uygulamayı aç. e-Okul eklentisini kullanacağın her bilgisayarda ayrıca kur.</p></main>;
}
