import patches from "./folklore-editorial-patches.json";
import type {ReadingText} from "./reading-bank";
import type {Store} from "./model";

export function canonicalReadingSubtype(subtype?:string){
 const key=subtype?.trim().toLocaleLowerCase("tr");
 return key&&["destan","destansı hikâye","destansı hikaye","destan uyarlaması"].includes(key)?"Destan":subtype;
}
export function reviewFolkloreStore(store:Store):Store {
 if(!store.passages)return store;
 const passages=reviewFolkloreTexts(store.passages);
 return passages.every((text,index)=>text===store.passages![index])?store:{...store,passages};
}
export function reviewFolkloreTexts(texts:ReadingText[]):ReadingText[]{
 return texts.map(saved=>{
  const patch=patches.find(p=>p.id===saved.id&&p.previousText===saved.text);
  const revised=patch?{...saved,text:patch.text,subtype:patch.subtype,preparationNotes:patch.preparationNotes}:saved;
  const subtype=canonicalReadingSubtype(revised.subtype);
  const result=subtype===revised.subtype?revised:{...revised,subtype};
  return JSON.stringify(result)===JSON.stringify(saved)?saved:result as ReadingText;
 });
}
