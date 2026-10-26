"use client";
import {useEditExitGuard} from "./edit-exit-guard";
import useLocalDraft from "./useLocalDraft";
import { useState } from "react";
import type { Question, SharedPassage } from "./model";
import { makeQuestionImage } from "./question-layout";

function sourceText(question:Question) {
  if (question.sharedPassage) return question.sharedPassage.text;
  const legacy=question.text.match(/^Ortak okuma metni:\s*\n([\s\S]+?)\n\s*\n([\s\S]+)$/iu);
  if(legacy)return legacy[1];
  const parts=question.text.split(/\n\s*\n/);
  return parts.length>1 && parts[0].length>100 ? parts.slice(0,-1).join("\n\n") : "";
}
export default function PassageMediaEditor({question,disabled,onApply}: {question:Question;disabled?:boolean;onApply:(patch:Partial<Question>)=>void}) {
  const [open,setOpen]=useState(false);
  const [text,setText]=useState(()=>sourceText(question));
  const [image,setImage]=useState<SharedPassage["image"]>(question.sharedPassage?.image);
  const [position,setPosition]=useState<NonNullable<SharedPassage["imagePosition"]>>(question.sharedPassage?.imagePosition || "side");
  const [textColumns,setTextColumns]=useState<1|2>(question.sharedPassage?.textColumns||2);
  const [width,setWidth]=useState(question.sharedPassage?.imageWidth || 65);
  const [message,setMessage]=useState(""); const [busy,setBusy]=useState(false);
  const mediaDraft=useLocalDraft("passage-media:"+question.id,{version:1,source:sourceText(question),text:open?text:sourceText(question),image:open?image:question.sharedPassage?.image,position:open?position:question.sharedPassage?.imagePosition||"side",textColumns:open?textColumns:question.sharedPassage?.textColumns||2,width:open?width:question.sharedPassage?.imageWidth||65,open},value=>{
    const data=value as Record<string,unknown>;if(!data||data.version!==1||data.source!==sourceText(question))return;
    if(typeof data.text!=="string")throw Error("Görsel taslağı geçersiz");
    setText(data.text);setImage(data.image as SharedPassage["image"]);setPosition(["side","right","above","below"].includes(String(data.position))?data.position as NonNullable<SharedPassage["imagePosition"]>:"side");setTextColumns(data.textColumns===1?1:2);setWidth(typeof data.width==="number"?data.width:65);setOpen(true);
  },!disabled&&!!question.id);
  function toggle(){
    setText(sourceText(question));setImage(question.sharedPassage?.image);
    setPosition(question.sharedPassage?.imagePosition||"side");setTextColumns(question.sharedPassage?.textColumns||2);setWidth(question.sharedPassage?.imageWidth||65);setOpen(!open);
  }
  useEditExitGuard(busy||(open&&(text!==sourceText(question)||image?.src!==question.sharedPassage?.image?.src||position!==(question.sharedPassage?.imagePosition||"side")||textColumns!==(question.sharedPassage?.textColumns||2)||width!==(question.sharedPassage?.imageWidth||65))),()=>{setText(sourceText(question));setImage(question.sharedPassage?.image);setPosition(question.sharedPassage?.imagePosition||"side");setTextColumns(question.sharedPassage?.textColumns||2);setWidth(question.sharedPassage?.imageWidth||65);setOpen(false);});
  const reading = !!question.sharedPassage || /^T\.O\./iu.test(question.outcome) || /metin|metne|hikâye|hikaye|olay/iu.test(question.text);
  if (!reading) return null;
  async function upload(file?:File) {
    if (!file) return;setBusy(true);setMessage("");
    try {if(!/^image\/(png|jpeg|webp)$/.test(file.type)||file.size>8*1024*1024)throw Error("En fazla 8 MB PNG, JPG veya WEBP seç.");setImage(await makeQuestionImage(file,file.name));}
    catch(error){setMessage(error instanceof Error?error.message:"Görsel okunamadı.");}finally{setBusy(false);}
  }
  function apply() {
    if(!text.trim()||busy)return;
    const passage:SharedPassage={...question.sharedPassage,id:question.sharedPassage?.id||crypto.randomUUID(),text:text.trim(),image,imagePosition:position,textColumns,imageWidth:width};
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
    <button type="button" disabled={disabled} aria-expanded={open} className="font-semibold text-teal-900" onClick={toggle}>Okuma metni ve görseli {open?"▴":"▾"}</button>
    {open && <div className="mt-3 space-y-3">
      <label className="block text-sm">Okuma metni<textarea disabled={disabled||busy} className="mt-1 w-full rounded border bg-white p-2" rows={5} value={text} onChange={e=>setText(e.target.value)} /></label>
      {!question.sharedPassage && <p className="text-sm">Soru içinde okuma metni varsa buraya ayır. Soru cümlesi kendi alanında kalır.</p>}
      <label className="block text-sm">Metne görsel yükle<input disabled={disabled||busy} type="file" accept="image/png,image/jpeg,image/webp" className="mt-1 block" onChange={e=>{void upload(e.target.files?.[0]);e.target.value="";}} /></label>
      <div className="flex flex-wrap gap-3">
        <label className="text-sm">Yerleşim <select disabled={disabled||busy} value={position} className="rounded border bg-white p-2" onChange={e=>{const next=e.target.value as typeof position;setPosition(next);setWidth(next==="side"||next==="right"?65:100);}}><option value="side">Görsel solda</option><option value="right">Görsel sağda</option><option value="above">Görsel üstte</option><option value="below">Görsel altta</option></select></label>
        <label className="text-sm">Metin düzeni <select disabled={disabled||busy} value={textColumns} className="rounded border bg-white p-2" onChange={e=>setTextColumns(Number(e.target.value)===1?1:2)}><option value={1}>Tek sütun</option><option value={2}>İki eşit sütun</option></select></label>
        <label className="text-sm">Görsel genişliği (mm) <input disabled={disabled||busy||position==="side"||position==="right"} type="number" min={35} max={150} value={width} className="w-20 rounded border p-2" onChange={e=>setWidth(Math.max(35,Math.min(150,Number(e.target.value)||35)))} /></label>
      </div>
      {(position==="side"||position==="right")&&<p className="text-sm">Görsel ve metin eşit genişliktedir. Görselin altında kalan metin seçtiğin sütun düzeninde devam eder.</p>}
      {image && <div>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={image.src} alt="Metnin görseli" className="max-h-48 max-w-full object-contain"/><button type="button" disabled={disabled||busy} className="mt-2 text-sm text-red-700" onClick={()=>setImage(undefined)}>Görseli kaldır</button></div>}
      <button type="button" disabled={disabled||busy||!text.trim()} className="rounded-xl bg-teal-700 px-4 py-2 font-semibold text-white disabled:opacity-40" onClick={apply}>Metin ve görsel yerleşimini uygula</button>
      {message && <p role="status" className="text-sm text-teal-950">{message}</p>}
    </div>}
  </div>;
}


