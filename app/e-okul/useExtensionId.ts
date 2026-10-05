"use client";
import {useSyncExternalStore} from "react";
const key="ogretmen-asistani:eokul-extension-id",event="eokul-extension-id-change";
function subscribe(callback:()=>void){window.addEventListener("storage",callback);window.addEventListener(event,callback);return ()=>{window.removeEventListener("storage",callback);window.removeEventListener(event,callback);};}
function snapshot(){try{return localStorage.getItem(key)||"";}catch{return "";}}
export default function useExtensionId(){const value=useSyncExternalStore(subscribe,snapshot,()=>"");return [value,(next:string)=>{try{localStorage.setItem(key,next);window.dispatchEvent(new Event(event));}catch{}}] as const;}
