import type {Exam,Student} from "./model";
// Kimlikler eşleştirme içindir; imza veya erişim yetkisi yerine geçmez.
function digest(text:string){let a=2166136261,b=0x9e3779b9;for(let i=0;i<text.length;i++){a=Math.imul(a^text.charCodeAt(i),16777619);b=Math.imul(b^text.charCodeAt(i),2246822519);}return (a>>>0).toString(16).padStart(8,"0")+(b>>>0).toString(16).padStart(8,"0");}
export const examPaperToken=(exam:Exam)=>digest(JSON.stringify([exam.id,exam.createdAt,exam.classId])).slice(0,8).toUpperCase();
export const studentPaperCode=(exam:Exam,student:Student,group="A")=>digest(JSON.stringify([exam.id,exam.createdAt,exam.classId,student.id,group==="B"?"B":"A"])).toUpperCase();
export const displayPaperCode=(code:string)=>code.match(/.{1,4}/g)?.join("-")||code;
export function paperQrValue(exam:Exam,student:Student,group:string,page:number){const value=`OA2|${examPaperToken(exam)}|${studentPaperCode(exam,student,group)}|${group==="B"?"B":"A"}|${page}`;return value+"|"+digest(value).slice(0,4).toUpperCase();}
export type PaperMatch={studentId:string;group:"A"|"B";page:number|null;code:string;legacy:boolean};
export function resolvePaperCode(exam:Exam,students:Student[],input:string):PaperMatch {
 const code=input.replace(/[\s-]/g,"").toUpperCase();if(!/^[A-F0-9]{16}$/.test(code))throw Error("Kâğıt kodunu 16 karakter olarak gir. Kod, QR yanında dört grup hâlinde yazılıdır.");
 const matches:PaperMatch[]=[];for(const student of students)for(const group of ["A","B"] as const)if(studentPaperCode(exam,student,group)===code)matches.push({studentId:student.id,group,page:null,code,legacy:false});
 if(matches.length!==1)throw Error(matches.length?"Kâğıt kodu tek öğrenciye karşılık gelmedi. Elle eşleştir.":"Kâğıt kodu bu sınavda ve öğrenci listesinde bulunamadı. Doğru sınavı açtığını kontrol et.");return matches[0];
}
export function resolvePaperQr(exam:Exam,students:Student[],raw:string):PaperMatch|null {
 if(raw.startsWith("OA2|")){
  const parts=raw.split("|");if(parts.length!==6||!/^[A-F0-9]{8}$/.test(parts[1])||!/^[A-F0-9]{16}$/.test(parts[2])||!/^[AB]$/.test(parts[3])||!/^\d{1,2}$/.test(parts[4])||Number(parts[4])<1||Number(parts[4])>2)throw Error("QR içeriği geçersiz. Kâğıt kodunu veya elle eşleştirmeyi kullan.");
  if(digest(parts.slice(0,5).join("|")).slice(0,4).toUpperCase()!==parts[5])throw Error("QR kontrol kodu uyuşmadı. Kâğıt koduyla doğrula.");
  if(parts[1]!==examPaperToken(exam))throw Error("QR başka sınava veya sınav sürümüne ait. Bu sayfa aktarılmaz.");
  const match=resolvePaperCode(exam,students,parts[2]);if(match.group!==parts[3])throw Error("QR kitapçık grubu uyuşmuyor.");return {...match,page:Number(parts[4])};
 }
 let old;try{old=JSON.parse(raw);}catch{return null;}if(!old||!old.examId)return null;
 if(old.examId!==exam.id||old.examVersion!==exam.createdAt||old.classId!==exam.classId)throw Error("QR başka sınava veya sınav sürümüne ait. Bu sayfa aktarılmaz.");
 if(!students.some(s=>s.id===old.studentId))throw Error("QR öğrencisi bu sınıf listesinde yok. Elle kontrol et.");
 return {studentId:old.studentId,group:old.variant==="B"?"B":"A",page:Number.isInteger(old.page)&&old.page>=1&&old.page<=2?old.page:null,code:"",legacy:true};
}
export function reconcilePaperQrs(exam:Exam,students:Student[],codes:string[]) {
 const matches=codes.map(code=>resolvePaperQr(exam,students,code)).filter((m):m is PaperMatch=>!!m);
 const identities=new Set(matches.map(m=>`${m.studentId}/${m.group}/${m.page}`));if(identities.size>1)throw Error("Fotoğraftaki QR kodları farklı kâğıtları gösteriyor. Sayfayı tek başına yükle.");return matches[0]||null;
}
