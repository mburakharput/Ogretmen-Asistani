export const FILE_BUCKET = "account-files";
export const MAX_FILE_BYTES = 25 * 1024 * 1024;
export const FILE_ACCEPT = ".pdf,.docx,.xlsx,.xls,.ods,.csv,.tsv,.txt,.md,.rtf,.jpg,.jpeg,.png,.webp";
export type FileCategory="exam"|"plan"|"reading"|"document";
export type AccountFile = {id:string;name:string;size:number;created_at:string;category?:FileCategory};
export function fileCategory(name:string,path=""):FileCategory {
 const folder=path.split("/")[1];
 if(["exam","plan","reading","document"].includes(folder))return folder as FileCategory;
 const label=name.toLocaleLowerCase("tr").normalize("NFD").replace(/[\u0300-\u036f]/g,"").replace(/ı/g,"i");
 if(/dilekce|tutanak|tutanag|rehberlik|maarif|zumre|sok|toplanti|bep|gezi|toren|etkinlik|kulup/.test(label))return "document";
 if(/plan|yillik|gunluk|haftalik/.test(label))return "plan";
 if(/kitap|okuma.*dosya|portfolyo/.test(label))return "reading";
 if(/sinav|yazili|cevap.?anahtar|soru|senaryo|rubrik/.test(label))return "exam";
 return "document";
}
export function fileType(name:string): string | undefined {
  const extension = name.toLowerCase().split(".").pop();
  return ({
    pdf: "application/pdf",
    docx: "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
    xlsx: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
    xls: "application/vnd.ms-excel",
    ods: "application/vnd.oasis.opendocument.spreadsheet",
    csv: "text/csv",
    tsv: "text/tab-separated-values",
    txt: "text/plain",
    md: "text/markdown",
    rtf: "application/rtf",
    jpg: "image/jpeg",
    jpeg: "image/jpeg",
    png: "image/png",
    webp: "image/webp",
  } as Record<string,string>)[extension || ""];
}
export function fileError(name:string,size:number):string {
  if (!fileType(name)) return "PDF, Word (DOCX), Excel (XLSX/XLS/ODS), CSV, TSV, TXT, MD, RTF, JPG, PNG veya WEBP dosyası seç.";
  if (!size) return "Boş dosya yüklenemez.";
  if (size > MAX_FILE_BYTES) return "Dosya 25 MB sınırını aşıyor. Daha küçük bir dosya seç.";
  return "";
}
export function matchesFileType(bytes:Uint8Array,mime:string):boolean {
  const starts=(values:number[])=>values.every((v,i)=>bytes[i]===v);
  if(mime==="application/pdf")return starts([37,80,68,70,45]);
  if(mime.includes("wordprocessingml")||mime.includes("spreadsheetml")||mime.includes("opendocument.spreadsheet"))return starts([80,75,3,4]);
  if(mime==="application/vnd.ms-excel")return starts([208,207,17,224]);
  if(mime==="image/jpeg")return starts([255,216,255]);
  if(mime==="image/png")return starts([137,80,78,71,13,10,26,10]);
  if(mime==="image/webp")return starts([82,73,70,70])&&[87,69,66,80].every((v,i)=>bytes[i+8]===v);
  if(mime==="application/rtf")return starts([123,92,114,116,102])||!bytes.includes(0);
  if(mime==="text/plain"||mime==="text/csv"||mime==="text/tab-separated-values"||mime==="text/markdown"){
    try{new TextDecoder("utf-8",{fatal:true}).decode(bytes);return !bytes.includes(0);}catch{return !bytes.includes(0);}
  }
  return false;
}
