"use client";
import {useEffect,useRef,useState} from "react";
import useAccountPreference from "../sinavlar/useAccountPreference";
import {useEditExitGuard} from "../sinavlar/edit-exit-guard";
import {expandedTopics} from "../evraklar/expanded-sections";
import {reportMonths,reportKey,validReport,type SavedReport} from "./maarif-list";
export {reportMonths,reportKey,validReport,type SavedReport};
// Saved/pasted content is restricted to document markup; scripts and active attributes are discarded.
export function cleanReport(source:string,doc:Document){
 const template=doc.createElement("template");template.innerHTML=source;
 const allowed=new Set(["ARTICLE","HEADER","H1","H2","H3","P","DIV","SPAN","BR","STRONG","B","EM","I","U","TABLE","THEAD","TBODY","TFOOT","TR","TH","TD","CAPTION","DETAILS","SUMMARY","UL","OL","LI"]);
 for(const element of [...template.content.querySelectorAll("*")]){
  if(!allowed.has(element.tagName)){element.remove();continue;}
  for(const attr of [...element.attributes]){
   const permitted=attr.name==="class"&&/^[a-zA-Z0-9 _-]{0,150}$/.test(attr.value)||["colspan","rowspan"].includes(attr.name)&&/^[1-9][0-9]?$/.test(attr.value)||attr.name==="open";
   if(!permitted)element.removeAttribute(attr.name);
  }
 }
 const article=template.content.querySelector("article");
 if(!article)throw Error("Rapor içeriği okunamadı.");
 return article.innerHTML;
}
export default function MaarifEditor(){
 const frame=useRef<HTMLIFrameElement>(null),activeMonth=useRef(1),baseline=useRef(""),cleanup=useRef<()=>void>(()=>{});
 const [month,setMonth]=useState(1),[loaded,setLoaded]=useState(false),[dirty,setDirty]=useState(false),[notice,setNotice]=useState("");
 const account=useAccountPreference<SavedReport>(reportKey(month));
 useEditExitGuard(dirty,()=>setDirty(false),"maarif-report");
 const invalid=account.ready&&account.value!==null&&(!validReport(account.value)||account.value.month!==month);
 function current(){return frame.current?.contentDocument?.querySelector<HTMLElement>(".report:not([hidden])");}
 function extend(){
  const article=current();if(!article||account.busy||!account.ready||invalid)return;
  const titles=new Set([...article.querySelectorAll("h2,h3")].map(h=>h.textContent?.trim().toLocaleLowerCase("tr-TR")));
  let count=0;
  for(const topic of expandedTopics.maarif){
   if(titles.has(topic.title.toLocaleLowerCase("tr-TR")))continue;
   const section=article.ownerDocument.createElement("div"),heading=article.ownerDocument.createElement("h3"),text=article.ownerDocument.createElement("p");
   heading.textContent=topic.title;text.textContent=topic.prompt+"\nGerçekleşen çalışma / kanıt: […]";text.contentEditable="true";
   section.append(heading,text);article.append(section);count++;
  }
  setDirty(article.innerHTML!==baseline.current);setNotice(count?"Eski metinler korunarak ayrıntılı başlıklar eklendi. Alanları tamamlayıp hesabına kaydet.":"Ayrıntılı başlıklar zaten mevcut.");
 }
 function attach(){
  cleanup.current();const doc=frame.current?.contentDocument,select=doc?.querySelector<HTMLSelectElement>("select");
  if(!doc||!select){setNotice("Rapor havuzu açılamadı. Sayfayı yenileyin.");return;}
  const wanted=Number(new URLSearchParams(window.location.search).get("ay"));
  if(new URLSearchParams(window.location.search).has("ay")&&Number.isInteger(wanted)&&wanted>=0&&wanted<10){select.value=String(wanted);select.dispatchEvent(new Event("change",{bubbles:true}));}
  activeMonth.current=Number(select.value);setMonth(activeMonth.current);baseline.current=current()?.innerHTML||"";setLoaded(true);
  const input=()=>setDirty((current()?.innerHTML||"")!==baseline.current);
  const change=(event:Event)=>{
   if(account.busy){select.value=String(activeMonth.current);event.stopImmediatePropagation();return;}
   const changed=(current()?.innerHTML||"")!==baseline.current;
   if(changed&&!window.confirm("Kaydedilmemiş değişiklikler var. Ayı değiştirmek istiyor musunuz?")){select.value=String(activeMonth.current);event.stopImmediatePropagation();return;}
   activeMonth.current=Number(select.value);setMonth(activeMonth.current);setDirty(false);setNotice("");
   queueMicrotask(()=>{baseline.current=current()?.innerHTML||"";});
  };
  doc.addEventListener("input",input);select.addEventListener("change",change,true);
  cleanup.current=()=>{doc.removeEventListener("input",input);select.removeEventListener("change",change,true);};
 }
 useEffect(()=>()=>cleanup.current(),[]);
 useEffect(()=>{
  if(dirty||!loaded||!account.ready||!validReport(account.value)||account.value.month!==month||activeMonth.current!==month)return;
  const target=frame.current?.contentDocument?.querySelector<HTMLElement>(".report:not([hidden])");
  if(!target)return;
  let cancelled=false;
  queueMicrotask(()=>{if(cancelled)return;try{target.innerHTML=cleanReport(account.value!.html,target.ownerDocument);baseline.current=target.innerHTML;setDirty(false);setNotice("Kayıtlı raporunuz açıldı.");}catch{setNotice("Kayıt okunamadı; mevcut kaydın üzerine yazılmadı.");}});
  return()=>{cancelled=true;};
 },[dirty,loaded,month,account.ready,account.value]);
 // Rebind the selector guard with the current save state.
 useEffect(()=>{
  const select=frame.current?.contentDocument?.querySelector<HTMLSelectElement>("select");
  if(select)select.disabled=account.busy;
  const doc=frame.current?.contentDocument;
  if(doc){
   for(const button of doc.querySelectorAll<HTMLButtonElement>("button"))button.disabled=account.busy||!account.ready;
   if(account.busy||!account.ready){const article=doc.querySelector<HTMLElement>(".report:not([hidden])");if(article)article.contentEditable="false";}
  }
 },[account.busy,account.ready,loaded]);
 async function save(){
  if(!loaded||!account.ready||account.busy||invalid||activeMonth.current!==month)return;
  const article=current();if(!article)return;
  try{
   const safe=cleanReport(article.outerHTML,article.ownerDocument);
   const html=`<article class="report">${safe}</article>`;
   if(new TextEncoder().encode(html).length>170000){setNotice("Rapor fazla büyük. Eklediğiniz uzun içeriği azaltın.");return;}
   const payload:SavedReport={version:1,month,title:reportMonths[month],html,updatedAt:new Date().toISOString()};
   setNotice("");if(await account.save(payload)){baseline.current=article.innerHTML;setDirty(false);setNotice("Rapor hesabınıza kaydedildi.");}
  }catch(error){setNotice(error instanceof Error?error.message:"Rapor kaydedilemedi.");}
 }
 return <>
  <section className="ui-panel flex flex-wrap items-center justify-between gap-3">
   <p className="text-sm">{reportMonths[month]}{dirty?" · Kaydedilmemiş değişiklikler var":""}</p>
   <button type="button" className="ui-button ui-button-primary" disabled={!loaded||!account.ready||account.busy||invalid} onClick={()=>void save()}>{account.busy?"Kaydediliyor…":"Hesabıma kaydet"}</button>
   <button type="button" className="ui-button ui-button-secondary" disabled={!loaded||!account.ready||account.busy||invalid} onClick={extend}>Eksik ayrıntılı başlıkları ekle</button>
   {(notice||account.message||invalid)&&<p className="w-full text-sm" role="status">{invalid?"Kayıt biçimi okunamadı; üzerine yazılmadı.":notice||account.message}</p>}
  </section>
  <section className="ui-panel overflow-hidden"><iframe ref={frame} onLoad={attach} title="5. sınıf Türkçe aylık Maarif raporları" src="/raporlar/maarif-aylik.html" className="w-full rounded-xl border-0" style={{height:"75vh",minHeight:650}}/></section>
 </>;
}
