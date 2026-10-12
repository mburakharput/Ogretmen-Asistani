export const FILE_BUCKET = "account-files";
export const MAX_FILE_BYTES = 4 * 1024 * 1024;
export const FILE_ACCEPT = ".pdf,.docx,.txt,.jpg,.jpeg,.png,.webp";
export type FileCategory="exam"|"plan"|"reading"|"document";
export type AccountFile = {id:string;name:string;size:number;created_at:string;category?:FileCategory};
export function fileCategory(name:string,path=""):FileCategory {
 const folder=path.split("/")[1];
 if(["exam","plan","reading","document"].includes(folder))return folder as FileCategory;
 const label=name.toLocaleLowerCase("tr").normalize("NFD").replace(/[\u0300-\u036f]/g,"").replace(/ı/g,"i");
 if(/dilekce|tutanak|tutanag|rehberlik|maarif.*rapor|kulup/.test(label))return "document";
 if(/plan/.test(label))return "plan";
 if(/kitap|okuma.*dosya|portfolyo/.test(label))return "reading";
 if(/sinav|yazili|cevap.?anahtar|soru|senaryo|rubrik/.test(label))return "exam";
 return "document";
}
export function fileType(name:string): string | undefined {
  const extension = name.toLowerCase().split(".").pop();
  return ({pdf:"application/pdf",docx:"application/vnd.openxmlformats-officedocument.wordprocessingml.document",txt:"text/plain",jpg:"image/jpeg",jpeg:"image/jpeg",png:"image/png",webp:"image/webp"} as Record<string,string>)[extension || ""];
}
export function fileError(name:string,size:number):string {
  if (!fileType(name)) return "PDF, DOCX, TXT, JPG, PNG veya WEBP dosyası seç.";
  if (!size) return "Boş dosya yüklenemez.";
  if (size > MAX_FILE_BYTES) return "Dosya 4 MB sınırını aşıyor. Daha küçük bir dosya seç.";
  return "";
}
export function matchesFileType(bytes:Uint8Array,mime:string):boolean {
  const starts=(values:number[])=>values.every((v,i)=>bytes[i]===v);
  if(mime==="application/pdf")return starts([37,80,68,70,45]);
  if(mime.includes("wordprocessingml"))return starts([80,75,3,4]);
  if(mime==="image/jpeg")return starts([255,216,255]);
  if(mime==="image/png")return starts([137,80,78,71,13,10,26,10]);
  if(mime==="image/webp")return starts([82,73,70,70])&&[87,69,66,80].every((v,i)=>bytes[i+8]===v);
  if(mime==="text/plain"){try{new TextDecoder("utf-8",{fatal:true}).decode(bytes);return !bytes.includes(0);}catch{return false;}}
  return false;
}
