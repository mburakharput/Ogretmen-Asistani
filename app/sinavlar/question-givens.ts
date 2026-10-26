/** Separates explicit sentence/word exercises, leaving passages and charts intact. */
export function questionGivens(text:string){
 const numbered=/(?:^|\n)[ \t]*1[.)][ \t]+/u.exec(text);
 if(numbered){
  const start=numbered.index+(text[numbered.index]==='\n'?1:0);
  const lines=text.slice(start).split(/\r?\n/u).map(line=>line.trim()).filter(Boolean);
  if(lines.length>=2&&lines.every((line,i)=>new RegExp(`^${i+1}[.)]\\s+`,'u').test(line))){
   return {instruction:text.slice(0,start).trim(),givens:lines.map(line=>line.replace(/^\d+[.)]\s+/u,''))};
  }
 }
 const divider=/:\s*\n/u.exec(text);
 if(!divider)return {instruction:text,givens:[] as string[]};
 const instruction=text.slice(0,divider.index+1);
 if(!/(?:aşağıdaki|aşağıda\s+verilen|verilen|şu)\s+[\s\S]*?(?:cümle|sözcük|kelime|ifade)/iu.test(instruction))return {instruction:text,givens:[] as string[]};
 const raw=text.slice(divider.index+divider[0].length).split(/\r?\n/u).map(line=>line.trim()).filter(Boolean);
 // A trailing second instruction is not a given; keep uncertain formats intact.
 if(!raw.length||raw.some(line=>line.length>500||/\?\s*$/u.test(line)||/(?:yazınız|açıklayınız|belirtiniz|bulunuz|seçiniz)\s*[.!]?\s*$/iu.test(line)))return {instruction:text,givens:[] as string[]};
 return {instruction,givens:raw.map(line=>line.replace(/^(?:[-•*]|\d+[.)])\s+/u,""))};
}
