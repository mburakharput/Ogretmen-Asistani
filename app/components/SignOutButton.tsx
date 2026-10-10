"use client";
import {useState} from "react";
import {createClient} from "../../utils/supabase/client";
import {hasUnsavedEdits} from "../sinavlar/edit-exit-guard";
import AppIcon, {iconTone} from "./AppIcon";
export default function SignOutButton(){
 const [busy,setBusy]=useState(false),[error,setError]=useState("");
 async function logout(){if(busy)return;if(hasUnsavedEdits()&&!window.confirm("Kaydedilmemiş değişiklikler var. Yine de çıkış yapılsın mı?"))return;setBusy(true);setError("");try{const {error}=await createClient().auth.signOut({scope:"local"});if(error)throw error;
// Reload after logout to clear account data held by persistent layouts.
// eslint-disable-next-line @next/next/no-location-assign-relative-destination
window.location.assign("/giris");}catch{setError("Çıkış yapılamadı. Tekrar deneyin.");setBusy(false);}}
 return <><button type="button" className="nav-item w-full text-left" disabled={busy} onClick={logout}><span className="nav-icon" style={iconTone("logout")}><AppIcon name="logout"/></span><span>{busy?"Çıkış yapılıyor…":"Çıkış Yap"}</span></button>{error&&<p role="alert" className="px-3 text-sm text-red-700">{error}</p>}</>;
}
