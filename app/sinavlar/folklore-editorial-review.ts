import patches from "./folklore-editorial-patches.json";
import type {ReadingText} from "./reading-bank";
import type {Store} from "./model";
import {retiredPreparedTextIds} from './retired-prepared-texts';

export function canonicalReadingSubtype(subtype?:string){
 const key=subtype?.trim().toLocaleLowerCase("tr");
 if(key&&["destan","destansı hikâye","destansı hikaye","destan uyarlaması"].includes(key))return "Destan";
 const aliases:Record<string,string>={"halk fıkrası":"Fıkra","halk masalı varyantı":"Masal","tarihî anekdot anlatısı":"Öykü","halk ninnisi":"Şiir","halk şiirinden seçme dörtlük":"Şiir","bilgilendirici metin":"Makale"};
 return key&&aliases[key]||subtype;
}
export function reviewFolkloreStore(store:Store):Store {
 if(!store.passages)return store;
 const passages=reviewFolkloreTexts(store.passages);
 return passages.length===store.passages.length&&passages.every((text,index)=>text===store.passages![index])?store:{...store,passages};
}
export function reviewFolkloreTexts(texts:ReadingText[]):ReadingText[]{
 return texts.filter(saved=>!retiredPreparedTextIds.has(saved.id)).map(saved=>{
  let revised=saved;
  const seen=new Set<string>();
  while(!seen.has(revised.text)){
   seen.add(revised.text);
   const patch=patches.find(p=>p.id===revised.id&&p.previousText===revised.text);
   if(!patch)break;
   revised={...revised,text:patch.text,subtype:patch.subtype,...("genre" in patch?{genre:patch.genre as ReadingText["genre"]}:{}),preparationNotes:patch.preparationNotes};
  }
  const subtype=canonicalReadingSubtype(revised.subtype);
  const result=subtype===revised.subtype?revised:{...revised,subtype};
  return JSON.stringify(result)===JSON.stringify(saved)?saved:result as ReadingText;
 });
}
