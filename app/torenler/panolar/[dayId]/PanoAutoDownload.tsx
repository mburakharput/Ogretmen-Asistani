"use client";
import {useEffect,useRef,useState,useCallback} from "react";
import {createRoot} from "react-dom/client";
import {flushSync} from "react-dom";
import {strToU8,zipSync} from "fflate";
import {toPng} from "html-to-image";
import {jsPDF} from "jspdf";
import {useAccountProfile} from "../../../components/AccountProfile";
import {newToolDocument,type ToolDocument} from "../../../evraklar/araclar/tool-model";
import {occasionDraft} from "../../../evraklar/araclar/occasion-drafts";
import {toolHtml} from "../../../evraklar/araclar/tool-html";
import usePreparationPreference from "../../../sinavlar/usePreparationPreference";
import {PanoSheetRenderer,panoSheets} from "./PanoPageRenderer";

type AutoPref={version:1;autoDownload:boolean};
function validPref(v:unknown):v is AutoPref{return !!v&&typeof v==="object"&&(v as AutoPref).version===1&&typeof(v as AutoPref).autoDownload==="boolean";}
export function safeFilename(title:string){return title.replace(/[çÇ]/g,"c").replace(/[ğĞ]/g,"g").replace(/[ıİ]/g,"i").replace(/[öÖ]/g,"o").replace(/[şŞ]/g,"s").replace(/[üÜ]/g,"u").replace(/[^a-zA-Z0-9 _-]/g,"").replace(/\s+/g,"-").slice(0,80)||"pano";}
function dataUrlBytes(url:string){const binary=atob(url.split(",")[1]);return Uint8Array.from(binary,c=>c.charCodeAt(0));}
export async function buildPanoZip(doc:ToolDocument):Promise<Uint8Array>{
 const container=document.createElement("div");
 container.style.cssText="position:fixed;left:-12000px;top:0;pointer-events:none;background:white;width:794px";
 document.body.append(container);
 const root=createRoot(container),files:Record<string,Uint8Array>={},pdf=new jsPDF({orientation:"portrait",unit:"mm",format:"a4"});
 const safe=safeFilename(doc.title),sheets=panoSheets(doc);
 try{
  await document.fonts.ready;
  for(let i=0;i<sheets.length;i++){
   flushSync(()=>root.render(<PanoSheetRenderer doc={doc} sheet={sheets[i]}/>));
   const node=container.firstElementChild as HTMLElement;
   const height=Math.max(1123,Math.ceil(node.scrollHeight));
   const png=await toPng(node,{width:794,height,pixelRatio:2,backgroundColor:"white",skipFonts:true,style:{position:"relative",left:"0",top:"0"}});
   files[`${safe}-${String(i+1).padStart(2,"0")}-${safeFilename(sheets[i].title)}.png`]=dataUrlBytes(png);
   if(i)pdf.addPage();
   const ratio=Math.min(210/794,297/height),width=794*ratio;
   pdf.addImage(png,"PNG",(210-width)/2,0,width,height*ratio);
  }
  files[`${safe}.pdf`]=new Uint8Array(pdf.output("arraybuffer"));
  files[`${safe}.html`]=strToU8(toolHtml(doc));
  files["OKUYUN.txt"]=strToU8(`${doc.title}\n${sheets.length} ayrı PNG ve ${sheets.length} sayfalı A4 PDF içerir.\nBaşlık, bilgi kartları, özgün şiir ve öğrenci katılım kartlarını kesip panoya yerleştirin.\nİndirilen içerik ekrandaki taslağınızı kullanır. Görseller uygulamanın özgün çizimleridir.\n`);
  return zipSync(files);
 }finally{root.unmount();container.remove();}
}
function triggerDownload(bytes:Uint8Array,filename:string){
 const blob=new Blob([bytes.slice().buffer],{type:"application/zip"}),url=URL.createObjectURL(blob),a=document.createElement("a");
 a.href=url;a.download=filename;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),30000);
}
export default function PanoAutoDownload({dayId,dayTitle,panoDocument}:{dayId:string;dayTitle:string;panoDocument?:ToolDocument}){
 const profile=useAccountProfile(),account=usePreparationPreference<AutoPref>("pano-auto-download-v1");
 const pref=validPref(account.value)?account.value:{version:1 as const,autoDownload:false};
 const [status,setStatus]=useState<"idle"|"building"|"done"|"error">("idle"),[notice,setNotice]=useState("");
 const attempted=useRef(""),building=useRef(false);
 const sessionKey=`pano-downloaded-${account.userId}-${dayId}-${profile.academicYear}`;
 const doc=panoDocument||occasionDraft(newToolDocument("pano",profile,dayId,dayTitle),dayTitle);
 const activeDoc=useRef(doc);
 useEffect(()=>{activeDoc.current=doc;},[doc]);
 const download=useCallback(async()=>{
  if(building.current)return;
  building.current=true;setStatus("building");setNotice("");
  try{
   const bytes=await buildPanoZip(activeDoc.current);triggerDownload(bytes,`${safeFilename(dayTitle)}-pano-seti.zip`);
   try{sessionStorage.setItem(sessionKey,"1");}catch{/* Storage is optional. */}
   setStatus("done");setNotice("İndirme isteği gönderildi. Dosya görünmüyorsa tarayıcının indirme izinlerini kontrol edip düğmeyi tekrar kullanın.");
  }catch{setStatus("error");setNotice("PNG/PDF oluşturulamadı. Taslağınız korunuyor; indirme düğmesiyle tekrar deneyebilirsiniz.");}
  finally{building.current=false;}
 },[dayTitle,sessionKey]);
 useEffect(()=>{
  if(!account.ready||!pref.autoDownload||attempted.current===sessionKey)return;
  try{if(sessionStorage.getItem(sessionKey)==="1")return;}catch{/* Storage is optional. */}
  attempted.current=sessionKey;
  const timer=setTimeout(()=>void download(),0);return()=>{clearTimeout(timer);if(!building.current)attempted.current="";};
 },[account.ready,pref.autoDownload,sessionKey,download]);
 return <section className="rounded-2xl border border-indigo-100 bg-indigo-50/50 p-4 space-y-3">
  <div className="flex flex-wrap items-center justify-between gap-3"><div><h3 className="font-semibold">Baskıya hazır görsel pano seti</h3><p className="text-sm text-slate-600">Büyük başlık, kesilebilir bilgi kartları, özgün şiir ve öğrenci kartları: {panoSheets(doc).length} PNG + A4 PDF, tek ZIP.</p></div><button className="ui-button ui-button-primary" disabled={status==="building"} aria-busy={status==="building"} onClick={()=>void download()}>{status==="building"?"Görseller ve PDF hazırlanıyor…":"Görselleri ve PDF’i indir"}</button></div>
  <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={pref.autoDownload} disabled={!account.ready||account.busy} onChange={e=>void account.save({version:1,autoDownload:e.target.checked})}/>Sayfa açılınca otomatik indir (her gün için oturumda bir kez)</label>
  {(notice||account.message)&&<p role="status" className="text-sm text-indigo-900">{notice||account.message}</p>}
  <details><summary className="cursor-pointer text-sm font-medium">İndirilecek sayfaların görsel önizlemesi</summary><div className="mt-3 flex gap-4 overflow-x-auto">{panoSheets(doc).map((sheet,i)=><div key={i} className="shrink-0 overflow-hidden rounded-xl border bg-white" style={{width:278,height:Math.max(400,sheet.kind==="activity"?470:400)}}><div style={{transform:"scale(.35)",transformOrigin:"top left"}}><PanoSheetRenderer doc={doc} sheet={sheet}/></div></div>)}</div></details>
 </section>;
}
