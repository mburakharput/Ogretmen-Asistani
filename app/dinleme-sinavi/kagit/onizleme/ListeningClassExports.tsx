"use client";
import {useCallback,useState} from "react";
import ExamPaper from "../../../sinavlar/ExamPaper";
import type {Exam,Student} from "../../../sinavlar/model";

type Entry={id:string;name:string;exam:Exam;students:Student[]};
type Options={template:"plain"|"letterhead";personal:boolean;qr:boolean;oneSide:boolean};
type Props={entries:Entry[];school:string;options:Options;emblem:string};
const safeName=(name:string)=>name.normalize("NFC").replace(/[\\/:*?"<>|\x00-\x1f]/g,"-").replace(/\s+/g," ").trim().slice(0,80)||"Sinif";

function download(bytes:Uint8Array,filename:string,mime:string){
 const blob=new Blob([Uint8Array.from(bytes)],{type:mime});
 const url=URL.createObjectURL(blob);
 const a=document.createElement("a");a.href=url;a.download=filename;document.body.appendChild(a);a.click();a.remove();
 setTimeout(()=>URL.revokeObjectURL(url),60_000);
}
/** The same A4 ExamPaper renderer used by the visible exam preview is used for every class. */
export default function ListeningClassExports({entries,school,options,emblem}:Props){
 const [ready,setReady]=useState<Record<string,boolean>>({});
 const [busy,setBusy]=useState(false);
 const [status,setStatus]=useState("");
 const onReady=useCallback((id:string,value:boolean)=>setReady(current=>current[id]===value?current:{...current,[id]:value}),[]);
 const allReady=entries.length>0&&entries.every(entry=>ready[entry.id]);
 async function classPdf(entry:Entry):Promise<Uint8Array>{
  const root=document.getElementById(`listening-bulk-${entry.id}`);
  const pages=Array.from(root?.querySelectorAll<HTMLElement>(".draft-copy .draft-paper")||[]);
  if(!pages.length)throw Error(`${entry.name}: A4 sayfaları hazırlanamadı.`);
  const [{toPng},{jsPDF}]=await Promise.all([import("html-to-image"),import("jspdf")]);
  const pdf=new jsPDF({orientation:"portrait",unit:"mm",format:"a4",compress:true});
  await document.fonts.ready;
  for(let i=0;i<pages.length;i++){
   if(i)pdf.addPage();
   const original=pages[i];
   const staging=document.createElement("div");
   staging.className=original.closest<HTMLElement>(".draft-print")?.className||"draft-print";
   staging.style.cssText="position:absolute;left:-10000px;top:0;width:210mm;max-width:none;margin:0;overflow:visible;pointer-events:none";
   const paper=original.cloneNode(true) as HTMLElement;
   paper.style.cssText="width:210mm;height:297mm;min-width:210mm;max-width:210mm;margin:0;box-shadow:none;overflow:hidden";
   staging.appendChild(paper);document.body.appendChild(staging);
   try{
    await Promise.all(Array.from(paper.querySelectorAll("img")).map(img=>img.complete?Promise.resolve():new Promise<void>(resolve=>{img.addEventListener("load",()=>resolve(),{once:true});img.addEventListener("error",()=>resolve(),{once:true});})));
    const width=Math.round(210/25.4*96),height=Math.round(297/25.4*96);
    const png=await toPng(paper,{pixelRatio:300/96,width,height,backgroundColor:"#ffffff",cacheBust:false,style:{width:`${width}px`,height:`${height}px`,margin:"0",boxShadow:"none"}});
    pdf.addImage(png,"PNG",0,0,210,297);
   }finally{staging.remove();}
  }
  return new Uint8Array(pdf.output("arraybuffer"));
 }
 async function exportOne(entry:Entry){
  if(busy||!ready[entry.id])return;
  setBusy(true);setStatus(`${entry.name} PDF hazırlanıyor...`);
  try{download(await classPdf(entry),`${safeName(entry.name)}-Dinleme-Sinavi.pdf`,"application/pdf");setStatus(`${entry.name} PDF indirildi.`);}
  catch(e){setStatus(e instanceof Error?e.message:"PDF indirilemedi.");}
  finally{setBusy(false);}
 }
 async function exportAll(){
  if(busy||!allReady)return;
  setBusy(true);setStatus("Sınıf kâğıtları hazırlanıyor...");
  try{
   const {zipSync}=await import("fflate");
   const files:Record<string,Uint8Array>={};
   for(let i=0;i<entries.length;i++){
    const entry=entries[i];
    files[`${safeName(entry.name)}-Dinleme-Sinavi.pdf`]=await classPdf(entry);
    setStatus(`${i+1}/${entries.length} sınıfın PDF'si hazırlandı.`);
   }
   download(zipSync(files,{level:1}),"Dinleme-Sinavlari-Siniflar.zip","application/zip");
   setStatus(`${entries.length} sınıfın kâğıtları ZIP dosyasına eklendi.`);
  }catch(e){setStatus(e instanceof Error?`ZIP hazırlanamadı: ${e.message}`:"ZIP hazırlanamadı.");}
  finally{setBusy(false);}
 }
 return <section className="print:hidden rounded-xl border bg-white p-4 space-y-3">
  <h2 className="text-lg font-bold">Sınıflara göre PDF indir</h2>
  <p className="text-sm text-slate-600">PDF dosyaları A4, yaklaşık 300 DPI baskı çözünürlüğünde hazırlanır. Gerçek seçilebilir metin içeren PDF için alttaki yazdırma alanından “PDF olarak kaydet” seçeneğini kullanabilirsin. Her sınıfın adı ayrı kâğıda yazılır. Öğrencili kâğıt seçtiysen sınıfın öğrencileri aynı PDF içinde ayrı sayfalarda bulunur. Aynı içerik seçilen sınıf düzeyinin tüm şubelerinde kullanılır. PDF ve ZIP, 3. aşamadaki şablon ve kâğıt tercihlerine göre oluşturulur; aşağıdaki ön izlemede sonradan değiştirilen ince düzenlemeler toplu indirmeye aktarılmaz.</p>
  <div className="flex flex-wrap gap-2">{entries.map(entry=><button type="button" key={entry.id} disabled={busy||!ready[entry.id]} onClick={()=>void exportOne(entry)} className="rounded-lg border border-indigo-700 px-4 py-2 text-indigo-800 disabled:opacity-40">{entry.name} PDF indir</button>)}</div>
  <button type="button" disabled={busy||!allReady} onClick={()=>void exportAll()} className="rounded-lg bg-indigo-700 px-5 py-3 font-semibold text-white disabled:opacity-40">{busy?"Dosyalar hazırlanıyor...":`Seçili ${entries.length} sınıfı ZIP indir`}</button>
  {!allReady&&<p className="text-sm text-amber-700">Kâğıtların A4 yerleşimi doğrulanıyor; taşma varsa kâğıt düzenini kontrol et.</p>}
  {status&&<p role="status" className="text-sm">{status}</p>}
  <div aria-hidden="true" style={{position:"absolute",left:"-30000px",top:0,width:"210mm",pointerEvents:"none"}}>
   {entries.map(entry=><div key={entry.id} id={`listening-bulk-${entry.id}`}>
    <ExamPaper exam={entry.exam} school={school} className={entry.name} students={options.personal?entry.students:[]} personal={options.personal} printAnswers={false} passagePosition="above" answerLines={3} controls={false} smartLayout singleSide={options.oneSide} showQr={options.qr} showLetterhead={options.template==="letterhead"} showEmblem={options.template==="letterhead"} schoolEmblem={emblem} onReady={value=>onReady(entry.id,value)}/>
   </div>)}
  </div>
 </section>;
}
