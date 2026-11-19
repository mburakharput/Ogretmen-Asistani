import {LISTENING_PAPER_OPTIONS_KEY} from "./paper-workspace-key";
export {LISTENING_PAPER_OPTIONS_KEY};
export type ListeningPaperOptions={classId:string;classIds:string[];template:"plain"|"letterhead";personal:boolean;qr:boolean;oneSide:boolean;examDate:string;term:"1"|"2";examNumber:"1"|"2"|"3"};
export function todayLocalISO(now:Date=new Date()):string{
 return `${now.getFullYear()}-${String(now.getMonth()+1).padStart(2,"0")}-${String(now.getDate()).padStart(2,"0")}`;
}
export function validExamDate(value:unknown):value is string{
 if(typeof value!=="string"||!/^\d{4}-\d{2}-\d{2}$/.test(value))return false;
 const [year,month,day]=value.split("-").map(Number);
 if(year<2000||year>2100||month<1||month>12)return false;
 return day>=1&&day<=new Date(year,month,0).getDate();
}
export function parseListeningPaperOptions(raw:string|null):ListeningPaperOptions|null{
 if(!raw||raw.length>10000)return null;
 try{
  const v=JSON.parse(raw) as Record<string,unknown>;
  if(!v||typeof v!=="object"||typeof v.classId!=="string"||v.classId.length>120||
    (v.template!=="plain"&&v.template!=="letterhead")||typeof v.personal!=="boolean"||
    typeof v.qr!=="boolean"||typeof v.oneSide!=="boolean")return null;
  const classIds=v.classIds===undefined?[v.classId]:v.classIds;
  if(!Array.isArray(classIds)||classIds.length<1||classIds.length>50||
    !classIds.every((id:unknown)=>typeof id==="string"&&id.length>0&&id.length<=120)||
    new Set(classIds).size!==classIds.length||!classIds.includes(v.classId))return null;
  // Older single-class drafts omitted exam metadata. Keep them readable.
  const examDate=v.examDate===undefined?todayLocalISO():v.examDate;
  const term=v.term===undefined?"1":v.term;
  const examNumber=v.examNumber===undefined?"1":v.examNumber;
  if(!validExamDate(examDate)||(term!=="1"&&term!=="2")||
    (examNumber!=="1"&&examNumber!=="2"&&examNumber!=="3"))return null;
  return {classId:v.classId,classIds,template:v.template,personal:v.personal,qr:v.qr,oneSide:v.oneSide,examDate,term,examNumber};
 }catch{return null;}
}
export function selectEligibleClasses(ids:readonly string[],eligible:readonly {id:string}[]):string[]{
 const selected=new Set(ids);
 return eligible.map(c=>c.id).filter(id=>selected.has(id));
}
