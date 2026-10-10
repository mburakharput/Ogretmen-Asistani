import {parseScheduleRows,parseScheduleText,type LessonSchedule,type ScheduleLesson} from "./lesson-schedule";
import {readImageText} from "../sinavlar/read-image-text";
export const scheduleFileAccept=".pdf,.docx,.xlsx,.xls,.ods,.csv,.tsv,.txt,.html,.htm,.rtf,.png,.jpg,.jpeg,.webp,.bmp,.gif,.avif";
function tableRows(html:string){const doc=new DOMParser().parseFromString(html,"text/html");return [...doc.querySelectorAll("table")].map(table=>[...table.rows].slice(0,250).map(row=>[...row.cells].slice(0,40).map(cell=>cell.textContent?.trim()??"")));}
function combine(groups:ScheduleLesson[][]){return groups.flat().map((lesson,index)=>({...lesson,id:`lesson-${index+1}`}));}
async function imageText(file:File){if(!["localhost","127.0.0.1","[::1]"].includes(location.hostname))throw Error("Görsel ve taranmış PDF okuma kişisel bilgisayardaki uygulamada yapılır. Yazılı metin veya tablo dosyasını kullanabilirsin.");return (await readImageText(file,"schedule")).text;}
export async function readLessonSchedule(file:File):Promise<{schedule:LessonSchedule;text:string;warnings:string[]}>{
 if(file.size>20_000_000||!file.size)throw Error("Dolu, en fazla 20 MB bir dosya seç.");
 const format=file.name.split(".").at(-1)?.toLowerCase()??"",warnings:string[]=[];let text="",lessons:ScheduleLesson[]=[];
 if(["xlsx","xls","ods","csv","tsv"].includes(format)){
 const XLSX=await import("xlsx"),book=XLSX.read(await file.arrayBuffer(),{type:"array",sheetRows:250,cellDates:false});
 const groups:ScheduleLesson[][]=[];for(const name of book.SheetNames.slice(0,10)){const rows=XLSX.utils.sheet_to_json<string[]>(book.Sheets[name],{header:1,defval:"",raw:false}).map(row=>row.slice(0,40).map(cell=>String(cell??"")));groups.push(parseScheduleRows(rows));text+=rows.map(row=>row.join("\t")).join("\n")+"\n";}lessons=combine(groups);
 }else if(format==="docx"){
 const mammoth=await import("mammoth"),html=(await mammoth.convertToHtml({arrayBuffer:await file.arrayBuffer()})).value;lessons=combine(tableRows(html).map(parseScheduleRows));text=new DOMParser().parseFromString(html,"text/html").body.textContent??"";
 }else if(["html","htm"].includes(format)){const html=await file.text();lessons=combine(tableRows(html).map(parseScheduleRows));text=new DOMParser().parseFromString(html,"text/html").body.textContent??"";
 }else if(format==="txt"){text=await file.text();}
 else if(format==="rtf"){text=(await file.text()).replace(/\\u(-?\d+)\??/g,(_,code)=>String.fromCharCode((Number(code)+65536)%65536)).replace(/\\'(\w{2})/g,(_,code)=>new TextDecoder("windows-1254").decode(new Uint8Array([parseInt(code,16)]))).replace(/\\(?:par|line)\b/g,"\n").replace(/\\tab\b/g,"\t").replace(/\\[a-z]+-?\d* ?/gi,"").replace(/[{}]/g,"");}
 else if(format==="pdf"){
 const pdfjs=await import("pdfjs-dist");pdfjs.GlobalWorkerOptions.workerSrc="/exam-pdf.worker.min.mjs";
 const task=pdfjs.getDocument({data:new Uint8Array(await file.arrayBuffer())});try{const pdf=await task.promise;if(pdf.numPages>5)throw Error("Ders programı için en fazla 5 sayfalık PDF seç.");
 const groups:ScheduleLesson[][]=[];
 for(let pageNumber=1;pageNumber<=pdf.numPages;pageNumber++){const page=await pdf.getPage(pageNumber),content=await page.getTextContent(),items=content.items.filter(item=>"str" in item&&item.str.trim()).map(item=>{const entry=item as {str:string;transform:number[]};return {text:entry.str,x:entry.transform[4],y:entry.transform[5]};}).sort((a,b)=>b.y-a.y||a.x-b.x);
 const bands:{y:number;items:typeof items}[]=[];for(const item of items){let band=bands.find(row=>Math.abs(row.y-item.y)<3);if(!band){band={y:item.y,items:[]};bands.push(band);}band.items.push(item);}
 const headers=items.filter(item=>/^(?:pazartesi|salı|çarşamba|perşembe|cuma)$/iu.test(item.text.trim())).sort((a,b)=>a.x-b.x);
 if(headers.length>=2){const rows=bands.map(band=>{const cells=Array<string>(headers.length+1).fill("");for(const item of band.items){let column=0;if(item.x>=headers[0].x-15){let distance=Infinity;headers.forEach((header,index)=>{const delta=Math.abs(header.x-item.x);if(delta<distance){distance=delta;column=index+1;}});}cells[column]+=(cells[column]?" ":"")+item.text;}return cells;});groups.push(parseScheduleRows(rows));}
 let pageText=bands.map(band=>band.items.sort((a,b)=>a.x-b.x).map(item=>item.text).join("\t")).join("\n");
 if(pageText.trim().length<30){const viewport=page.getViewport({scale:Math.min(2,2200/Math.max(page.getViewport({scale:1}).width,page.getViewport({scale:1}).height))}),canvas=document.createElement("canvas");canvas.width=Math.ceil(viewport.width);canvas.height=Math.ceil(viewport.height);const context=canvas.getContext("2d");if(!context)throw Error("PDF sayfası hazırlanamadı.");await page.render({canvas,canvasContext:context,viewport}).promise;const blob=await new Promise<Blob>((resolve,reject)=>canvas.toBlob(value=>value?resolve(value):reject(Error("Sayfa okunamadı.")),"image/png"));pageText=await imageText(new File([blob],`sayfa-${pageNumber}.png`,{type:"image/png"}));warnings.push("Taranmış sayfa yerel modelle okundu; gün ve şube eşleşmelerini kontrol et.");}
 text+=pageText+"\n";page.cleanup();}lessons=combine(groups);
 }finally{await task.destroy();}
 }else if(["png","jpg","jpeg","webp","bmp","gif","avif"].includes(format)){text=await imageText(file);warnings.push("Görsel yerel modelle okundu; tablo eşleşmelerini kaynaktan kontrol et.");}
 else throw Error("Bu dosya biçimi okunamıyor. Eski DOC dosyasını DOCX olarak kaydet; desteklenen biçimlerden birini seç.");
 if(text.length>100000)throw Error("Belge çok uzun; yalnız ders programının sayfasını yükle.");
 if(!lessons.length)lessons=parseScheduleText(text);
 if(lessons.length>120)throw Error("Birden fazla program bulunmuş olabilir; yalnız kendi haftalık programını yükle.");
 if(!lessons.length)warnings.push("Gün ve şube eşleşmeleri okunamadı. Programı aşağıdaki satırlara elle ekleyebilir veya okunmuş metni düzenleyebilirsin.");
 if(lessons.some(lesson=>lesson.period===null||!lesson.subject||!lesson.classId))warnings.push("Bazı ders saati, ders adı veya şube eşleşmeleri belirsiz. Kaydetmeden önce düzelt.");
 return {schedule:{version:1,source:{name:file.name.slice(0,300),format:format.slice(0,20),importedAt:new Date().toISOString()},reviewedAt:"",lessons},text,warnings:[...new Set(warnings)]};
}
