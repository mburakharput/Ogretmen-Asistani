// Only source paragraphs may be selected; analysis never rewrites the source.
export function cleanSourceParagraphs(blocks:string[]){
 const result:string[]=[];let procedure=false;
 for(const block of blocks){const text=block.replace(/\s+/g," ").trim();
  if(/^(?:Nelere ihtiyacımız var|Ne yapıyoruz|Malzemeler|Gerekli malzemeler|Uygulama adımları|Deneyin yapılışı)\s*[?:]?$/iu.test(text)){procedure=true;continue;}
  if(procedure||text.length<80||/^(?:Konu\b|Etiketler\b|İlgili içerikler\b|Paylaş\b|Deney Kutusu köşesinin)/iu.test(text))continue;
  if(!result.includes(text))result.push(text);
 }
 return result;
}
export function selectedSourceParagraphs(raw:unknown,paragraphs:string[],allowedCodes:string[]){
 const rows=(raw as {selections?:unknown})?.selections;
 if(!Array.isArray(rows)||rows.length>paragraphs.length)throw Error("Metin uygunluğu değerlendirilemedi.");
 const indices=new Set<number>();const selections=rows.map(row=>{
  const r=row as {index:number;outcome:string;evidence:string;reason:string};
  if(!Number.isInteger(r.index)||!paragraphs[r.index]||!allowedCodes.includes(r.outcome)||typeof r.evidence!=="string"||r.evidence.length<8||!paragraphs[r.index].includes(r.evidence)||typeof r.reason!=="string"||!r.reason.trim())throw Error("Kaynakla doğrulanamayan eşleştirme reddedildi.");
  indices.add(r.index);return r;
 });
 return {text:[...indices].sort((a,b)=>a-b).map(i=>paragraphs[i]).join("\n\n"),selections};
}
