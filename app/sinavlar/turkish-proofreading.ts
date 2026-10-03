export type SpellingSuggestion={start:number;end:number;original:string;replacement:string;reason:string};
export function spellingSuggestions(text:string,raw:unknown):SpellingSuggestion[]{
 if(!Array.isArray(raw)||raw.length>40)throw Error("Yazım önerileri okunamadı.");
 const result:SpellingSuggestion[]=[];
 for(const item of raw){if(!item||typeof item.original!=="string"||typeof item.replacement!=="string"||typeof item.reason!=="string"||!item.original.trim()||!item.replacement.trim()||item.original===item.replacement||item.original.length>100||item.replacement.length>100||item.reason.length>500||/[\n\r]/.test(item.original+item.replacement)||/^[A-ZÇĞİÖŞÜ]/u.test(item.original)||/\d/.test(item.original+item.replacement))continue;
  let start=text.indexOf(item.original);while(start>=0){const end=start+item.original.length,left=text[start-1]||"",right=text[end]||"";if(!/[\p{L}\p{N}]/u.test(left)&&!/[\p{L}\p{N}]/u.test(right)&&!result.some(s=>start<s.end&&end>s.start))result.push({start,end,original:item.original,replacement:item.replacement,reason:item.reason});start=text.indexOf(item.original,end);}
 }
 return result.sort((a,b)=>a.start-b.start).slice(0,80);
}
export function applySpelling(text:string,suggestions:SpellingSuggestion[]):string {
 const ordered=[...suggestions].sort((a,b)=>a.start-b.start);let previous=0;
 for(const s of ordered){if(!Number.isInteger(s.start)||!Number.isInteger(s.end)||s.start<previous||s.end>text.length||s.end<=s.start||text.slice(s.start,s.end)!==s.original)throw Error("Metin değişmiş. Yazım denetimini yeniden çalıştır.");previous=s.end;}
 return [...ordered].reverse().reduce((current,s)=>current.slice(0,s.start)+s.replacement+current.slice(s.end),text);
}
export function spellingChunks(text:string){const chunks:{text:string;offset:number}[]=[];let offset=0;while(offset<text.length){let length=Math.min(4000,text.length-offset);if(offset+length<text.length){const end=text.slice(offset,offset+length).lastIndexOf(" ");if(end>2000)length=end+1;}chunks.push({text:text.slice(offset,offset+length),offset});offset+=length;}return chunks;}
