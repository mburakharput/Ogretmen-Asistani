/** Separates explicit sentence/word exercises, leaving passages and charts intact. */
export function questionGivens(text:string){
 const divider=/:\s*\n/u.exec(text);
 if(!divider)return {instruction:text,givens:[] as string[]};
 const instruction=text.slice(0,divider.index+1);
 if(!/(?:aşağıdaki|aşağıda\s+verilen|verilen|şu)\s+[\s\S]*?(?:cümle|sözcük|kelime|ifade)/iu.test(instruction))return {instruction:text,givens:[] as string[]};
 const raw=text.slice(divider.index+divider[0].length).split(/\r?\n/u).map(line=>line.trim()).filter(Boolean);
 // A trailing second instruction is not a given; keep uncertain formats intact.
 if(!raw.length||raw.some(line=>line.length>500||/\?\s*$/u.test(line)||/(?:yazınız|açıklayınız|belirtiniz|bulunuz|seçiniz)\s*[.!]?\s*$/iu.test(line)))return {instruction:text,givens:[] as string[]};
 return {instruction,givens:raw.map(line=>line.replace(/^(?:[-•*]|\d+[.)])\s+/u,""))};
}
