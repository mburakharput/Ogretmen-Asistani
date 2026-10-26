"use client";

import {useEffect,useRef,useState} from "react";
import type { SharedPassage } from "./model";
import { validQuestionImage } from "./question-layout";
export default function PassageIllustration({text, passage, imageOnly = false}: {text:string;passage?:SharedPassage;imageOnly?:boolean}) {
  const image = passage?.image;
  const visible = image && validQuestionImage(image);
  const position = passage?.imagePosition || "side";
  const side=position==='side'||position==='right';
  const textColumns=passage?.textColumns||2;
  const preferredWidth = Math.max(35,Math.min(150,passage?.imageWidth || (side ? 65 : 100)));
  const width = visible ? Math.min(preferredWidth,85 * image.width / image.height) : preferredWidth;
  const root=useRef<HTMLDivElement>(null);
  const [split,setSplit]=useState<{key:string;index:number}|null>(null);
  const key=JSON.stringify([text,visible?image.src:'',position,imageOnly,textColumns]);
  const flow=!!visible&&!imageOnly&&side;
  const index=flow&&split?.key===key?split.index:text.length;
  const paragraphs=(value:string)=>value.trim().split(/\n\s*\n/u);
  useEffect(()=>{
    const element=root.current;
    if(!element||!flow)return;
    const picture=element.querySelector('img');
    const paragraph=element.querySelector<HTMLElement>('.draft-passage-leading-text');
    if(!picture||!paragraph)return;
    let frame=0,disposed=false;
    const measure=()=>{
      if(disposed)return;
      cancelAnimationFrame(frame);
      frame=requestAnimationFrame(()=>{
        const height=picture.getBoundingClientRect().height;
        const columnWidth=paragraph.getBoundingClientRect().width;
        if(height<=0||columnWidth<=0)return;
        const probe=paragraph.cloneNode(false) as HTMLElement;
        Object.assign(probe.style,{position:'absolute',visibility:'hidden',pointerEvents:'none',width:`${columnWidth}px`,height:'auto',maxHeight:'none',margin:'0'});
        probe.setAttribute('aria-hidden','true');
        element.appendChild(probe);
        const ends=Array.from(text.matchAll(/\S+\s*/gu),match=>match.index!+match[0].length);
        const fillProbe=(value:string)=>probe.replaceChildren(...value.trim().split(/\n\s*\n/u).map(part=>{
          const p=document.createElement('p');p.className='draft-text draft-passage-paragraph';p.textContent=part;return p;
        }));
        let low=0,high=ends.length;
        try{
          while(low<high){
            const mid=Math.ceil((low+high)/2);
            fillProbe(text.slice(0,ends[mid-1]));
            if(probe.getBoundingClientRect().height<=height+.5)low=mid;else high=mid-1;
          }
          let next=low?ends[low-1]:0;
          // Measure complete sentences separately: pretty wrapping is not
          // monotonic while a sentence is still being filled word by word.
          if(next<text.length){
            const sentences=Array.from(text.matchAll(/[.!?](?:[”’"])?(?:\s+|$)/gu),match=>match.index!+match[0].length);
            let last=0;
            for(const end of sentences){
              fillProbe(text.slice(0,end));
              if(probe.getBoundingClientRect().height<=height+.5)last=end;
            }
            if(last>=next*.66)next=last;
          }
          setSplit(current=>current?.key===key&&current.index===next?current:{key,index:next});
        }finally{probe.remove();}
      });
    };
    const observer=new ResizeObserver(measure);
    observer.observe(picture);
    picture.addEventListener('load',measure);
    window.addEventListener('resize',measure);
    document.fonts.ready.then(measure);
    measure();
    return ()=>{disposed=true;cancelAnimationFrame(frame);observer.disconnect();picture.removeEventListener('load',measure);window.removeEventListener('resize',measure);};
  },[flow,key,text]);
  return <div ref={root} lang="tr" className={`draft-passage ${visible && !imageOnly ? `draft-passage-illustrated draft-passage-image-${position} draft-passage-columns-${textColumns}` : ""}`}>
    {visible && <figure className="draft-passage-image">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={image.src} alt={image.name||"Okuma metnine ait görsel"} style={{width:side&&!imageOnly?"100%":`${width}mm`,maxHeight:"85mm",aspectRatio:`${image.width} / ${image.height}`}} />
    </figure>}
    {!imageOnly && <div className="draft-text draft-passage-leading-text">{paragraphs(text.slice(0,index)).map((paragraph,i)=><p className="draft-text draft-passage-paragraph" key={i}>{paragraph}</p>)}</div>}
    {flow&&index<text.length&&<div className="draft-text draft-passage-continuation">{paragraphs(text.slice(index)).map((paragraph,i)=><p className="draft-text draft-passage-paragraph" key={i}>{paragraph}</p>)}</div>}
  </div>;
}
