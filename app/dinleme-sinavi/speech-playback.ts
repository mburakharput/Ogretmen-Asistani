/** Keep the original written exam text unchanged; corrections are speech-only. */
export function parsePronunciationRules(value: string): {written:string;spoken:string}[] {
  return value.split(/\r?\n/u).map(line=>line.trim()).filter(Boolean).map(line=>{
    const pos=line.indexOf("=");
    if(pos<=0 || pos===line.length-1)throw new Error("Okunuş düzeltmeleri her satırda yazılış = okunuş biçiminde olmalı.");
    const written=line.slice(0,pos).trim();
    const spoken=line.slice(pos+1).trim();
    if(!written || !spoken || written.length>100 || spoken.length>150)throw new Error("Okunuş düzeltmesi çok uzun veya eksik.");
    return {written,spoken};
  });
}
export function applyPronunciationRules(text:string,rules:{written:string;spoken:string}[]):string {
  return rules.reduce((current,{written,spoken})=>{
    // Literal matching, not user-controlled regular expressions; avoid editing substrings within other words.
    const escaped=written.replace(/[.*+?^${}()|[\]\\]/g,"\\$&");
    return current.replace(new RegExp(`(?<![\\p{L}\\p{N}])${escaped}(?![\\p{L}\\p{N}])`,"gu"),()=>spoken);
  },text);
}
/** Smaller utterances allow speed changes without replaying the whole narration. */
export function speechChunks(text:string):string[] {
  return (text.match(/[^.!?\n]+(?:[.!?]+|$)|\n/gu)||[]).map(s=>s.trim()).filter(Boolean);
}
