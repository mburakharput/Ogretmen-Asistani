import {validQuestionImage} from "./question-layout";
import {readingIllustration} from './reading-illustrations';
import type {Question,SharedPassage} from "./model";
export type ReadingPreparationNotes={treatment:string;sourceTitle:string;sourcePublisher:string;sourceUrl:string;sourceDate:string;sourceInspection:string;vocabulary:string[];structure:string;candidates:{component:string;evidence:string}[];limits:string;readiness:string;wordCount:number;teacherApproved:boolean};
export type ReadingText={subtype?:string;preparationNotes?:ReadingPreparationNotes;image?:SharedPassage["image"];imagePosition?:SharedPassage["imagePosition"];textColumns?:1|2;imageWidth?:number;id:string;title:string;text:string;source:string;author:string;grade:number;genre:"story"|"information"|"poem";tags:string;createdAt:string};
export function readingTextError(value:ReadingText):string {
 if(value&&typeof value=== "object"){
  if(typeof value.title!=="string"||!value.title.trim())return "Metnin başlığı boş. Üstteki Metnin başlığı alanını doldur.";
  if(typeof value.source!=="string"||!value.source.trim())return "Kaynak alanı boş. Dergi, bağlantı veya kendi metninse Kendi metnim yaz.";
  if(typeof value.text!=="string"||value.text.trim().length<80)return "Metin en az 80 karakter olmalı.";
  if(value.text.length>20000)return "Metin 20.000 karakteri aşıyor. Kullanacağın bölümü kısalt.";
  if(value.title.length>200)return "Metnin başlığı en fazla 200 karakter olabilir.";
  if(value.source.length>1000)return "Kaynak alanı en fazla 1.000 karakter olabilir.";
 }
 if(!value||typeof value!=="object"||![value.id,value.title,value.text,value.source,value.createdAt].every(v=>typeof v==="string"&&v.trim())||value.title.length>200||value.text.length<80||value.text.length>20000||value.source.length>1000||![value.author,value.tags].every(v=>typeof v==="string"&&v.length<=1000)||!["story","information","poem"].includes(value.genre)||!Number.isInteger(value.grade)||value.grade<5||value.grade>8||!Number.isFinite(Date.parse(value.createdAt)))return "Metnin başlığını, kaynağını ve 80–20.000 karakterlik metnini kontrol et.";
 if(value.subtype!==undefined&&(typeof value.subtype!=="string"||value.subtype.length>100))return "Metnin alt türünü kontrol et.";
 if(value.preparationNotes!==undefined){const n=value.preparationNotes;if(!n||typeof n!=="object"||![n.treatment,n.sourceTitle,n.sourcePublisher,n.sourceUrl,n.sourceDate,n.sourceInspection,n.structure,n.limits,n.readiness].every(x=>typeof x==="string"&&x.length<=3000)||!Array.isArray(n.vocabulary)||n.vocabulary.length>100||n.vocabulary.some(x=>typeof x!=="string"||x.length>200)||!Array.isArray(n.candidates)||n.candidates.length>100||n.candidates.some(c=>!c||typeof c.component!=="string"||c.component.length>100||typeof c.evidence!=="string"||c.evidence.length>3000)||!Number.isInteger(n.wordCount)||n.wordCount<0||typeof n.teacherApproved!=="boolean")return "Metnin soru hazırlama notlarını kontrol et.";}
 if(value.image&&!validQuestionImage(value.image)||value.imagePosition!==undefined&&!["side","right","above","below"].includes(value.imagePosition)||value.textColumns!==undefined&&![1,2].includes(value.textColumns)||value.imageWidth!==undefined&&(!Number.isFinite(value.imageWidth)||value.imageWidth<35||value.imageWidth>150))return "Metin görselini ve yerleşimini kontrol et.";
 return "";
}
export const readingTemplates={
 content:{label:"Metinden içerik sorusu",code:"T.O.5.6",prompt:"",hint:"Metinde açıkça verilen tek bir bilgiyi sor. Sorunun cevabı metinden bulunabilmeli; çıkarım veya dış bilgi isteme."},
 elements:{label:"Hikâye unsurları",code:"T.O.5.13",prompt:"Metnin olayını, kişilerini, yerini ve zamanını yazınız.",hint:"Yalnızca olay anlatan metin için olay, kişiler, yer ve zaman. Unsurları uydurma. Bilgilendirici metinde bu soruyu oluşturma."},
 title:{label:"Metne uygun başlık",code:"T.O.5.8",prompt:"Metne uygun bir başlık yazınız.",hint:"Metne uygun bir örnek başlık yaz. Gerekçe isteme ve gerekçeye puan verme. Başka uygun başlıklar da kabul edilir."},
 main:{label:"Ana fikir / ana duygu",code:"T.O.5.9",prompt:"Metnin ana fikrini veya ana duygusunu yazınız.",hint:"Yazarın vermek istediği ana düşünce veya ana duygu konuyla karıştırma. Soruda istenmeyen kanıt veya gerekçeye puan verme."},
 topic:{label:"Metnin konusu",code:"T.O.5.6",prompt:"Metnin konusunu yazınız.",hint:"Metinde üzerinde durulan konuyu tek cümleyle belirt; ana fikir ile karıştırma."},
} as const;
export type ReadingKind=keyof typeof readingTemplates;
export type ReadingDraft={kind:ReadingKind;question:Question;evidence:string;checked:boolean};
export function passageTexts(questions:Question[]):ReadingText[]{const seen=new Set<string>(),texts:ReadingText[]=[];for(const q of questions){const text=q.sharedPassage?.text?.trim();if(!text||text.length<80||seen.has(text))continue;seen.add(text);texts.push({image:q.sharedPassage?.image,imagePosition:q.sharedPassage?.imagePosition,imageWidth:q.sharedPassage?.imageWidth,textColumns:q.sharedPassage?.textColumns,id:crypto.randomUUID(),title:text.slice(0,70).replace(/\s+/g," ")+"…",text,source:q.source||"Soru havuzundaki metin",author:"",grade:q.grade,genre:"information",tags:"Soru havuzundan aktarıldı; türünü kontrol et",createdAt:new Date().toISOString()});}return texts;}

export function readingPassage(text:ReadingText,id:string):SharedPassage{
 const illustration=readingIllustration(text);
 return {id,text:text.text,textColumns:text.textColumns,image:text.image||illustration?.image,imagePosition:text.imagePosition||(illustration?'side':undefined),imageWidth:text.imageWidth||(illustration?65:undefined)};
}
