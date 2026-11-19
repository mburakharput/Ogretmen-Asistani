"use client";
import {createContext,useContext,useEffect,useRef,type ReactNode} from "react";
const Scope=createContext("");
type Entry={scope:string;dirty:()=>boolean;discard:()=>void};
const editors=new Map<object,Entry>();
export function EditScope({scope,children}:{scope:string;children:ReactNode}){return <Scope.Provider value={scope}>{children}</Scope.Provider>;}
export function useEditExitGuard(dirty:boolean,discard:()=>void,explicitScope?:string) {
 const context=useContext(Scope),scope=explicitScope??context;
 const current=useRef({dirty,discard});
 const token=useRef({});
 useEffect(()=>{current.current={dirty,discard};},[dirty,discard]);
 useEffect(()=>{const key=token.current;editors.set(key,{scope,dirty:()=>current.current.dirty,discard:()=>current.current.discard()});return()=>{editors.delete(key);};},[scope]);
}
export function hasUnsavedEdits(scope?:string){return [...editors.values()].some(e=>(scope===undefined||e.scope===scope)&&e.dirty());}
export function requestEditExit(scope:string){
 const list=[...editors.values()].filter(e=>e.scope===scope);
 if(list.some(e=>e.dirty())&&!window.confirm("Kaydedilmemiş değişiklikler var. Çıkarsanız bu bilgiler kaybolacak. Çıkmak istiyor musunuz?"))return false;
 list.forEach(e=>e.discard());return true;
}
export function useBrowserExitWarning(){
 useEffect(()=>{
  const unload=(event:BeforeUnloadEvent)=>{if(hasUnsavedEdits()){event.preventDefault();event.returnValue="";}};
  const click=(event:MouseEvent)=>{if(event.defaultPrevented||event.button!==0||event.ctrlKey||event.metaKey||event.shiftKey||event.altKey)return;const link=(event.target as Element)?.closest?.("a[href]") as HTMLAnchorElement|null;if(!link||link.target==="_blank"||link.hasAttribute("download"))return;const url=new URL(link.href,location.href);if(url.href===location.href||url.pathname===location.pathname&&url.search===location.search&&url.hash)return;if(hasUnsavedEdits()&&!window.confirm("Kaydedilmemiş değişiklikler var. Çıkarsanız bu bilgiler kaybolacak. Çıkmak istiyor musunuz?")){event.preventDefault();event.stopPropagation();}};
  window.addEventListener("beforeunload",unload);document.addEventListener("click",click,true);
  return()=>{window.removeEventListener("beforeunload",unload);document.removeEventListener("click",click,true);};
 },[]);
}
