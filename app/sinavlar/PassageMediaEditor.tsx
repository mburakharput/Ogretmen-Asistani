"use client";
import {AppDisclosure,DisclosureTitle} from "../components/AppDisclosure";
import LocalAiNotice,{useLocalAiAvailable} from "./LocalAiNotice";
import {useEditExitGuard} from "./edit-exit-guard";
import useLocalDraft from "./useLocalDraft";
import { useEffect, useRef, useState } from "react";
import type { Question, SharedPassage } from "./model";
import {imageStyles,type ImageStyle} from "./image-style";
import { makeQuestionImage } from "./question-layout";

function sourceText(question:Question) {
  if (question.sharedPassage) return question.sharedPassage.text;
  const legacy=question.text.match(/^Ortak okuma metni:\s*\n([\s\S]+?)\n\s*\n([\s\S]+)$/iu);
  if(legacy)return legacy[1];
  const parts=question.text.split(/\n\s*\n/);
  return parts.length>1 && parts[0].length>100 ? parts.slice(0,-1).join("\n\n") : "";
}
export default function PassageMediaEditor({question,disabled,onApply}: {question:Question;disabled?:boolean;onApply:(patch:Partial<Question>)=>void}) {
  const localAi=useLocalAiAvailable();
  const [open,setOpen]=useState(false);
  const [text,setText]=useState(()=>sourceText(question));
  const [image,setImage]=useState<SharedPassage["image"]>(question.sharedPassage?.image);
  const [position,setPosition]=useState<"side"|"above">(question.sharedPassage?.imagePosition || "side");
  const [width,setWidth]=useState(question.sharedPassage?.imageWidth || 65);
  const [message,setMessage]=useState(""); const [busy,setBusy]=useState(false);
  const [models,setModels]=useState<string[]>([]);const [model,setModel]=useState("");
  const [generated,setGenerated]=useState<SharedPassage["image"]>();
  const [style,setStyle]=useState<ImageStyle>("storybook");
  const [prompt,setPrompt]=useState("");const [job,setJob]=useState("");
  const [progress,setProgress]=useState<number|null>(null);
  const mediaDraft=useLocalDraft("passage-media:"+question.id,{version:1,source:sourceText(question),text,image,position,width,generated,style,prompt,open},value=>{
    const data=value as Record<string,unknown>;if(!data||data.version!==1||data.source!==sourceText(question))return;
    if(typeof data.text!=="string"||typeof data.prompt!=="string")throw Error("Görsel taslağı geçersiz");
    setText(data.text);setPrompt(data.prompt);setImage(data.image as SharedPassage["image"]);setGenerated(data.generated as SharedPassage["image"]);setPosition(data.position==="above"?"above":"side");setWidth(typeof data.width==="number"?data.width:65);setStyle(typeof data.style==="string"&&Object.hasOwn(imageStyles,data.style)?data.style as ImageStyle:"storybook");setOpen(true);
  },!disabled&&!!question.id);
  const connecting=useRef(false);
  const controller=useRef<AbortController|null>(null);
  useEffect(()=>()=>controller.current?.abort(),[]);
  useEffect(()=>{
    if (!open) {
      // eslint-disable-next-line react-hooks/set-state-in-effect -- reset local draft when modal closes; localized legacy state synchronization.
      setText(sourceText(question));setImage(question.sharedPassage?.image);
      setPosition(question.sharedPassage?.imagePosition || "side");
      setWidth(question.sharedPassage?.imageWidth || 65);
    }
  },[open,question.sharedPassage?.text,question.sharedPassage?.image?.src,question.sharedPassage?.imagePosition,question.sharedPassage?.imageWidth,question.text]);
  useEditExitGuard(!!generated||busy||text!==sourceText(question)||image?.src!==question.sharedPassage?.image?.src||position!==(question.sharedPassage?.imagePosition||"side")||width!==(question.sharedPassage?.imageWidth||65),()=>{controller.current?.abort();setGenerated(undefined);setText(sourceText(question));setImage(question.sharedPassage?.image);setPosition(question.sharedPassage?.imagePosition||"side");setWidth(question.sharedPassage?.imageWidth||65);setOpen(false);});
  const reading = !!question.sharedPassage || /^T\.O\./iu.test(question.outcome) || /metin|metne|hikâye|hikaye|olay/iu.test(question.text);
  if (!reading) return null;
  async function upload(file?:File) {
    if (!file) return;setBusy(true);setMessage("");
    try {if(!/^image\/(png|jpeg|webp)$/.test(file.type)||file.size>8*1024*1024)throw Error("En fazla 8 MB PNG, JPG veya WEBP seç.");setImage(await makeQuestionImage(file,file.name));setGenerated(undefined);}
    catch(error){setMessage(error instanceof Error?error.message:"Görsel okunamadı.");}finally{setBusy(false);}
  }
  async function connect() {
    if(!localAi||disabled||busy||connecting.current)return;connecting.current=true;
    setBusy(true);setMessage("Yerel görsel servisi kontrol ediliyor…");
    try {
      const launch=await fetch("/api/comfy-servis",{method:"POST",signal:AbortSignal.timeout(15000)});const launchData=await launch.json();if(!launch.ok)throw Error(launchData.error);
      if(!launchData.running){setMessage("ComfyUI arka planda açılıyor… İlk açılış biraz sürebilir.");const deadline=Date.now()+180000;let ready=false;
        while(Date.now()<deadline){await new Promise(resolve=>setTimeout(resolve,2000));const check=await fetch("/api/comfy-servis",{cache:"no-store",signal:AbortSignal.timeout(10000)});const status=await check.json();if(!check.ok||status.error)throw Error(status.error||"Servis durumu alınamadı.");if(status.running){ready=true;break;}}
        if(!ready)throw Error("ComfyUI henüz açılmadı. Biraz bekleyip bağlantıyı yeniden dene.");
      }
      const response=await fetch("/api/metin-gorseli",{signal:AbortSignal.timeout(10000)});const data=await response.json();if(!response.ok)throw Error(data.error);const available=Array.isArray(data.models)?data.models.filter((name:unknown):name is string=>typeof name==="string"):[];setModels(available);setModel(current=>available.includes(current)?current:available[0]||"");setMessage(available.length?"Yerel servis bağlı. Model seçip görsel üretebilirsin.":"ComfyUI bağlı ancak görsel modeli bulunamadı.");}
    catch(error){setModels([]);setModel("");setMessage(error instanceof Error?error.message:"Yerel servis bulunamadı.");}finally{connecting.current=false;setBusy(false);}
  }
  async function generate() {
    if(!localAi||busy||!text.trim()||!model)return;setBusy(true);setProgress(null);setGenerated(undefined);setMessage("Metinden görsel taslağı hazırlanıyor…");
    controller.current=new AbortController();const signal=controller.current.signal;
    try {
      const response=await fetch("/api/metin-gorseli",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({text,model,prompt,style}),signal});
      const data=await response.json();if(!response.ok)throw Error(data.error);setJob(data.id);setPrompt(data.description);setMessage("Üretim sırası bekleniyor…");
      const deadline=Date.now()+10*60*1000;
      while(Date.now()<deadline) {
        await new Promise<void>((resolve,reject)=>{const abort=()=>{clearTimeout(timer);reject(new Error("Görseli bekleme iptal edildi."));};const timer=setTimeout(()=>{signal.removeEventListener("abort",abort);resolve();},2000);if(signal.aborted)abort();else signal.addEventListener("abort",abort,{once:true});});
        const result=await fetch(`/api/metin-gorseli?id=${encodeURIComponent(data.id)}`,{signal});const status=await result.json();if(!result.ok)throw Error(status.error);
        if(status.pending){setProgress(typeof status.percent==="number"?status.percent:null);setMessage(`${status.stage||"Görsel üretiliyor"}${typeof status.percent==="number"?` · %${status.percent}`:"…"}${status.step!==undefined?` (${status.step}/${status.steps} adım)`:""}`);}
        if(status.image){setProgress(100);setGenerated(await makeQuestionImage(status.image,"Metinden üretilen görsel.jpg"));setJob("");setMessage("Görseli kontrol et; uygunsa aşağıdaki düğmeyle kullan.");return;}
      }
      throw Error("Üretim henüz tamamlanmadı. ComfyUI’deki kuyruğu kontrol et.");
    }catch(error){setMessage(error instanceof Error?error.message:"Görsel üretilemedi.");}finally{setBusy(false);setJob("");controller.current=null;}
  }
  function apply() {
    if(!text.trim()||busy)return;
    const passage:SharedPassage={...question.sharedPassage,id:question.sharedPassage?.id||crypto.randomUUID(),text:text.trim(),image,imagePosition:position,imageWidth:width};
    let questionText=question.text;
    if(!question.sharedPassage) {
      const legacy=questionText.match(/^Ortak okuma metni:\s*\n([\s\S]+?)\n\s*\n([\s\S]+)$/iu);
      if(legacy)questionText=legacy[2];
      else if(questionText.trimStart().startsWith(text.trim()))questionText=questionText.trimStart().slice(text.trim().length).trim() || questionText;
    }
    onApply({sharedPassage:passage,text:questionText,approved:false});setMessage("Metin ve görsel yerleşimi uygulandı. Ön izlemeyi kontrol edebilirsin.");
  }
  return <div className="w-full rounded-xl border border-teal-200 bg-teal-50 p-3">
    {mediaDraft.status&&<p role="status" className="mb-2 text-xs">{mediaDraft.status}</p>}
    <button type="button" disabled={disabled} className="font-semibold text-teal-900" onClick={()=>setOpen(!open)}>Okuma metni ve görseli {open?"▴":"▾"}</button>
    {open && <div className="mt-3 space-y-3">
      <label className="block text-sm">Okuma metni<textarea disabled={disabled||busy} className="mt-1 w-full rounded border bg-white p-2" rows={5} value={text} onChange={e=>setText(e.target.value)} /></label>
      {!question.sharedPassage && <p className="text-sm">Soru içinde okuma metni varsa buraya ayır. Soru cümlesi kendi alanında kalır.</p>}
      <label className="block text-sm">Metne görsel yükle<input disabled={disabled||busy} type="file" accept="image/png,image/jpeg,image/webp" className="mt-1 block" onChange={e=>{void upload(e.target.files?.[0]);e.target.value="";}} /></label>
      <div className="flex flex-wrap gap-3">
        <label className="text-sm">Yerleşim <select disabled={disabled||busy} value={position} className="rounded border bg-white p-2" onChange={e=>{const next=e.target.value as typeof position;setPosition(next);setWidth(next==="side"?65:100);}}><option value="side">Görsel ve metin yan yana</option><option value="above">Görsel üstte, metin altta</option></select></label>
        <label className="text-sm">Görsel genişliği (mm) <input disabled={disabled||busy} type="number" min={35} max={150} value={width} className="w-20 rounded border p-2" onChange={e=>setWidth(Math.max(35,Math.min(150,Number(e.target.value)||35)))} /></label>
      </div>
      {image && <div>{/* eslint-disable-next-line @next/next/no-img-element */}<img src={image.src} alt="Metnin görseli" className="max-h-48 max-w-full object-contain"/><button type="button" disabled={disabled||busy} className="mt-2 text-sm text-red-700" onClick={()=>setImage(undefined)}>Görseli kaldır</button></div>}
      <AppDisclosure className="rounded-lg border bg-white p-3" onToggle={event=>{if(localAi&&event.currentTarget.open)void connect();}}><DisclosureTitle className="cursor-pointer font-semibold">Metinden görsel üret {!localAi&&"· Kişisel bilgisayar"}</DisclosureTitle>
        <LocalAiNotice feature="Görsel üretme" local={localAi}/>
        {localAi&&<>
        <p className="my-2 text-sm">Bu bölüm açılınca ComfyUI kontrol edilir; kapalıysa arka planda başlatılır. Üretilen taslak, sen seçmeden kâğıda eklenmez.</p>
        {!models.length && !busy && <button type="button" disabled={disabled} className="rounded border px-3 py-2 text-sm" onClick={()=>void connect()}>Bağlantıyı yeniden dene</button>}
        {!!models.length && <><select aria-label="Yerel görsel modeli" disabled={disabled||busy} value={model} className="mt-2 w-full rounded border p-2" onChange={e=>setModel(e.target.value)}>{models.map(name=><option key={name}>{name}</option>)}</select>
          <label className="mt-2 block text-sm">Görsel tarzı<select value={style} disabled={disabled||busy} className="mt-1 w-full rounded border p-2" onChange={e=>setStyle(e.target.value as ImageStyle)}>{Object.entries(imageStyles).map(([value,preset])=><option key={value} value={value}>{preset.label}</option>)}</select></label>
          <label className="mt-2 block text-sm">Görsel betimi (boşsa metinden hazırlanır)<textarea disabled={disabled||busy} value={prompt} onChange={e=>setPrompt(e.target.value)} rows={3} className="mt-1 w-full rounded border p-2"/></label>
          <button type="button" disabled={disabled||busy||!text.trim()} className="mt-2 rounded bg-teal-700 px-3 py-2 text-white" onClick={()=>void generate()}>Metinden görsel üret</button></>}
        {busy&&job && <button type="button" className="ml-2 rounded border px-3 py-2" onClick={()=>controller.current?.abort()}>Beklemeyi bırak</button>}
        {generated && <div className="mt-3">{/* eslint-disable-next-line @next/next/no-img-element */}<img src={generated.src} alt="Üretilen görsel taslağı" className="max-h-64 max-w-full object-contain"/><button type="button" disabled={disabled||busy} className="mt-2 rounded bg-teal-700 px-3 py-2 text-white" onClick={()=>{setImage(generated);setGenerated(undefined);setMessage("Görsel seçildi. Yerleşimi uygulayabilirsin.");}}>Bu görseli kullan</button></div>}
        </>}
      </AppDisclosure>
      <button type="button" disabled={disabled||busy||!text.trim()} className="rounded-xl bg-teal-700 px-4 py-2 font-semibold text-white disabled:opacity-40" onClick={apply}>Metin ve görsel yerleşimini uygula</button>
      {busy && progress!==null && <progress aria-label="Görsel üretim adımları" max={100} value={progress} className="h-3 w-full"/>}
      {message && <p role="status" className="text-sm text-teal-950">{message}</p>}
    </div>}
  </div>;
}



