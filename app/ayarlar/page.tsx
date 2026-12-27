"use client";
import YearInput from "../components/YearInput";
import UpdateCheck from "./UpdateCheck";
import LocalDataPanel from "./LocalDataPanel";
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
 return <main className="mx-auto max-w-3xl space-y-4 p-6"><PageHeader title="Ayarlar" icon="settings" description="Öğretmen ve okul bilgilerin belgelerine aktarılır; bu bilgisayarda yerel olarak saklanır."/>
 <section className="ui-panel grid gap-4">{([['teacherName','Öğretmen adı soyadı'],['schoolName','Okul adı'],['principalName','Okul müdürü adı soyadı (onay / imza belgeleri için)'],['district','İlçe'],['province','İl'],['academicYear','Öğretim yılı'],['branch','Branş']] as const).map(([key,label])=><label key={key}>{label}<YearInput yearField={key==="academicYear"} className="mt-2 block w-full" maxLength={key==="district"||key==="province"?100:150} disabled={!settings.ready||settings.busy||invalid} value={profile[key]||""} onChange={e=>setLocal({...profile,[key]:e.target.value})}/></label>)}
 <label className="block text-sm font-semibold">Okul amblemi (sınav kâğıtları ve dosya kapakları için)
 <input className="mt-2 block w-full text-sm" type="file" accept="image/png,image/jpeg,image/webp" onChange={e=>{const file=e.target.files?.[0];if(!file)return;if(file.size>350000||!["image/png","image/jpeg","image/webp"].includes(file.type)){window.alert("En fazla 350 KB PNG, JPG veya WebP seçin.");return;}const reader=new FileReader();reader.onload=()=>{if(typeof reader.result==="string")setLocal({...profile,schoolEmblem:reader.result});};reader.readAsDataURL(file);}} />
 </label>
 {profile.schoolEmblem && <div className="flex items-center gap-4"><img src={profile.schoolEmblem} alt="Okul amblemi ön izlemesi" className="h-16 w-16 object-contain"/><button type="button" className="ui-button ui-button-secondary" onClick={()=>setLocal({...profile,schoolEmblem:""})}>Amblemi kaldır</button></div>}
 <div className="flex flex-wrap gap-2"><button disabled={!settings.ready||settings.busy||invalid||!validProfile(profile)||!dirty} className="ui-button ui-button-primary" onClick={async()=>{if(await settings.save(profile)){setLocal(null);window.location.reload();}}}>{settings.busy?"Kaydediliyor…":"Ayarları kaydet"}</button>{dirty&&<button className="ui-button ui-button-secondary" disabled={settings.busy} onClick={()=>setLocal(null)}>Değişiklikleri geri al</button>}</div>
 <p role="status">{invalid?"Kayıtlı profil bu sürümde okunamadı; mevcut bilgiler korunuyor.":settings.message||(!settings.ready?"Bilgiler açılıyor…":dirty?"Kaydedilmemiş değişiklikler var.":"Bilgiler güncel.")}</p></section>
 <LocalDataPanel/>
 <UpdateCheck/>
 <p className="text-sm">Fotoğraf okuma için bilgisayarındaki yerel uygulamayı aç.</p></main>;
}
