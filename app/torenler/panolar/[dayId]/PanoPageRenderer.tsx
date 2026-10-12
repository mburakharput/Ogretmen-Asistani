"use client";
import {categoryOf} from "../../../evraklar/araclar/occasion-profiles";
import {panoPaletteMap,panoDefaultPalette,panoSvgIcon} from "../../../evraklar/araclar/tool-html";
import type {ToolDocument} from "../../../evraklar/araclar/tool-model";
import PanoArtwork from "./PanoArtwork";
export type PanoSheet={kind:"title"|"cards"|"poem"|"activity";title:string;rows:string[][]};
export function panoSheets(doc:ToolDocument):PanoSheet[]{
 const sheets:PanoSheet[]=[{kind:"title",title:"Pano başlığı",rows:[]}];
 for(let i=0;i<doc.rows.length;i+=2)sheets.push({kind:"cards",title:`Bilgi kartları ${i/2+1}`,rows:doc.rows.slice(i,i+2)});
 if(doc.fields.poem?.trim())sheets.push({kind:"poem",title:"Özgün şiir ve okuma",rows:[]});
 sheets.push({kind:"activity",title:"Öğrenci katılım kartları",rows:[]});return sheets;
}
export function PanoSheetRenderer({doc,sheet}:{doc:ToolDocument;sheet:PanoSheet}){
 const p=panoPaletteMap[panoCategory(doc.context)]||panoDefaultPalette;
 const title=doc.title.replace(/ · Pano$/,""),slogans=(doc.fields.slogans||"").split("\n").filter(Boolean);
 const block={border:`2px dashed ${p.border}`,borderRadius:24,padding:30,background:p.bg,marginBottom:22};
 return <article style={{width:794,minHeight:1123,boxSizing:"border-box",padding:36,background:"white",fontFamily:"Arial, sans-serif",color:p.text}}>
  <header style={{display:"flex",alignItems:"center",gap:18,borderBottom:`5px solid ${p.accent}`,paddingBottom:20,marginBottom:32}}>
   <span dangerouslySetInnerHTML={{__html:panoSvgIcon(panoCategory(doc.context))}}/><div><div style={{fontSize:25,fontWeight:800}}>{title}</div><div style={{fontSize:13,marginTop:8}}>{doc.school} · {doc.year}</div></div>
  </header>
  {sheet.kind==="title"?<>
   <div style={{...block,padding:"70px 32px",textAlign:"center",background:`linear-gradient(140deg,${p.bg},white)`,borderStyle:"solid"}}>
    <div style={{fontSize:15,letterSpacing:3,fontWeight:700,marginBottom:25}}>DÜŞÜN • KEŞFET • KATIL</div>
    <PanoArtwork context={doc.context}/>
    <h1 style={{fontSize:52,lineHeight:1.2,color:p.accent,overflowWrap:"anywhere",margin:"0 0 40px"}}>{title}</h1>
    <p style={{fontSize:25,lineHeight:1.5}}>{slogans[0]||doc.fields.purpose}</p>
   </div>
   {slogans.slice(1).map(s=><div key={s} style={{...block,fontSize:26,textAlign:"center",fontWeight:700}}>{s}</div>)}
   <p style={{fontSize:14,textAlign:"center"}}>Başlık ve slogan şeritlerini keserek panonun üst bölümüne yerleştirin.</p>
  </>:sheet.kind==="cards"?sheet.rows.map((row,i)=><section key={i} style={{...block,minHeight:260}}>
   <div style={{fontSize:14,fontWeight:700,color:p.accent,marginBottom:16}}>BİLGİ KARTI</div>
   <h2 style={{fontSize:30,lineHeight:1.2,margin:"0 0 22px"}}>{row[0]}</h2>
   <p style={{fontSize:24,lineHeight:1.65,whiteSpace:"pre-wrap",overflowWrap:"anywhere",margin:0}}>{row[1]}</p>
  </section>):sheet.kind==="poem"?<section style={{...block,padding:45}}>
   <h2 style={{fontSize:32}}>Birlikte okuyalım</h2><p style={{fontSize:25,lineHeight:1.9,whiteSpace:"pre-wrap",overflowWrap:"anywhere"}}>{doc.fields.poem}</p>
  </section>:<>
   <section style={block}><h2 style={{fontSize:30}}>Söz sende!</h2><p style={{fontSize:23,lineHeight:1.6,whiteSpace:"pre-wrap"}}>{doc.fields.activity}</p></section>
   {["Bugün öğrendiğim bir bilgi","Benim katkım / önerim","Birlikte yapabileceğimiz bir çalışma"].map(label=><section key={label} style={{...block,background:"white",minHeight:155}}><h3 style={{fontSize:22,margin:"0 0 25px"}}>{label}</h3><p style={{fontSize:15,color:"#64748b"}}>Adım / sınıfım: ...................................................</p></section>)}
  </>}
  <footer style={{marginTop:26,fontSize:12,color:"#64748b"}}>Öğretmen Asistanı · {sheet.title} · Kesme çizgileri pano yerleşimi için kullanılabilir.</footer>
 </article>;
}
export function panoCategory(contextId:string):string{
 const n=Number(contextId);return Number.isFinite(n)?categoryOf(n):"toplum";
}
