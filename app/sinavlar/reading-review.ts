import patches from "./reading-review-patches.json";
import type {ReadingText} from "./reading-bank";

const coffeeWords=["etken","yanıt","bireysel","tüketim","alışkanlık","düzenli"];
const coffeeForms=["etkenlerden","yanıtı","bireysel","tüketimi","alışkanlıklarımız","düzenli"];
function sameValue(a:unknown,b:unknown):boolean {
 if(a===b)return true;
 if(!a||!b||typeof a!=="object"||typeof b!=="object")return false;
 if(Array.isArray(a)||Array.isArray(b))return Array.isArray(a)&&Array.isArray(b)&&a.length===b.length&&a.every((value,index)=>sameValue(value,b[index]));
 const first=a as Record<string,unknown>,second=b as Record<string,unknown>;
 return Object.keys(first).length===Object.keys(second).length&&Object.keys(first).every(key=>Object.hasOwn(second,key)&&sameValue(first[key],second[key]));
}
function reviewedText(text:ReadingText):ReadingText {
 const patch=patches.find(p=>p.id===text.id&&p.previousText===text.text);
 if(patch&&text.preparationNotes){
  const reviewed={...text,text:patch.text,preparationNotes:{...text.preparationNotes,...patch.notesPatch}};
  return sameValue(reviewed,text)?text:reviewed;
 }
 if(text.title==="Kahvenin Etkileri"&&text.source.includes("bilimgenc.tubitak.gov.tr/makale/kahve-neden-hepimizi-ayni-sekilde-etkilemiyor")&&text.preparationNotes&&coffeeForms.every(w=>text.text.toLocaleLowerCase("tr").includes(w))){
  if(JSON.stringify(text.preparationNotes.vocabulary)===JSON.stringify(coffeeWords))return text;
  return {...text,preparationNotes:{...text.preparationNotes,vocabulary:coffeeWords}};
 }
 return text;
}
export function readingReviewCount(texts:ReadingText[]){return texts.filter(t=>reviewedText(t)!==t).length;}
export function applyReadingReview(texts:ReadingText[]){return texts.map(reviewedText);}
