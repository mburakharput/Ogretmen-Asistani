import {validQuestionImage} from "./question-layout";
import type {Question,SharedPassage} from "./model";
export type ReadingText={image?:SharedPassage["image"];imagePosition?:"side"|"above";imageWidth?:number;id:string;title:string;text:string;source:string;author:string;grade:number;genre:"story"|"information"|"poem";tags:string;createdAt:string};
export function readingTextError(value:ReadingText):string {
 if(!value||typeof value!=="object"||![value.id,value.title,value.text,value.source,value.createdAt].every(v=>typeof v==="string"&&v.trim())||value.title.length>200||value.text.length<80||value.text.length>20000||value.source.length>1000||![value.author,value.tags].every(v=>typeof v==="string"&&v.length<=1000)||!["story","information","poem"].includes(value.genre)||!Number.isInteger(value.grade)||value.grade<5||value.grade>8||!Number.isFinite(Date.parse(value.createdAt)))return "Metnin başlığını, kaynağını ve 80–20.000 karakterlik metnini kontrol et.";
 if(value.image&&!validQuestionImage(value.image)||value.imagePosition!==undefined&&!["side","above"].includes(value.imagePosition)||value.imageWidth!==undefined&&(!Number.isFinite(value.imageWidth)||value.imageWidth<35||value.imageWidth>150))return "Metin görselini ve yerleşimini kontrol et.";
 return "";
}
export const readingTemplates={
 content:{label:"Metinden içerik sorusu",code:"T.O.5.6",prompt:"",hint:"Metinde açıkça verilen tek bir bilgiyi sor. Sorunun cevabı metinden bulunabilmeli; çıkarım veya dış bilgi isteme."},
 elements:{label:"Hikâye unsurları",code:"T.O.5.13",prompt:"Okuduğunuz metindeki olay, kişi veya kişiler, yer ve zaman unsurlarını belirtiniz. Metinde belirtilmeyen unsuru ‘belirtilmemiş’ olarak yazınız.",hint:"Yalnızca olay anlatan metin için olay, kişiler, yer ve zaman. Unsurları uydurma. Bilgilendirici metinde bu soruyu oluşturma."},
 title:{label:"Metne uygun başlık",code:"T.O.5.8",prompt:"Okuduğunuz metne uygun bir başlık belirleyiniz. Bu başlığı seçme nedeninizi metinden hareketle açıklayınız.",hint:"Uygun bir örnek başlık ve metinle ilişkisini açıklayan kısa gerekçe. Başka uygun başlıkların da kabul edilebileceğini belirt."},
 main:{label:"Ana fikir / ana duygu",code:"T.O.5.9",prompt:"Okuduğunuz metnin ana fikrini veya ana duygusunu açıklayınız. Cevabınızı metinden bir bilgiyle destekleyiniz.",hint:"Yazarın vermek istediği ana düşünce veya ana duygu ve bunu destekleyen bir bilgi; konuyla karıştırma."},
 topic:{label:"Metnin konusu",code:"T.O.5.6",prompt:"Okuduğunuz metnin konusu nedir? Bir cümleyle açıklayınız.",hint:"Metinde üzerinde durulan konuyu tek cümleyle belirt; ana fikir ile karıştırma."},
} as const;
export type ReadingKind=keyof typeof readingTemplates;
export type ReadingDraft={kind:ReadingKind;question:Question;evidence:string;checked:boolean};
export function passageTexts(questions:Question[]):ReadingText[]{const seen=new Set<string>(),texts:ReadingText[]=[];for(const q of questions){const text=q.sharedPassage?.text?.trim();if(!text||text.length<80||seen.has(text))continue;seen.add(text);texts.push({image:q.sharedPassage?.image,imagePosition:q.sharedPassage?.imagePosition,imageWidth:q.sharedPassage?.imageWidth,id:crypto.randomUUID(),title:text.slice(0,70).replace(/\s+/g," ")+"…",text,source:q.source||"Soru havuzundaki metin",author:"",grade:q.grade,genre:"information",tags:"Soru havuzundan aktarıldı; türünü kontrol et",createdAt:new Date().toISOString()});}return texts;}

export function readingPassage(text:ReadingText,id:string):SharedPassage{return {id,text:text.text,image:text.image,imagePosition:text.imagePosition,imageWidth:text.imageWidth};}
