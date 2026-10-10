import {classes} from "../data/school";
export const scheduleDays=["Pazartesi","Salı","Çarşamba","Perşembe","Cuma"] as const;
export type ScheduleLesson={id:string;day:number;period:number|null;classId:string|null;classLabel:string;subject:string;start:string;end:string};
export type LessonSchedule={version:1;source:{name:string;format:string;importedAt:string};reviewedAt:string;year?:string;lessons:ScheduleLesson[]};
const fold=(value:string)=>value.normalize("NFC").toLocaleLowerCase("tr-TR").trim();
export function scheduleDay(value:string){const text=fold(value);return scheduleDays.findIndex(day=>text.includes(fold(day)))+1;}
export function scheduleClass(value:string){const match=/(?<![\p{L}\d])([5-8])\s*[-/.]?\s*([a-zçğıöşü])(?![\p{L}])/iu.exec(value);if(!match)return {classId:null,classLabel:""};const id=`${match[1]}-${match[2].toLocaleLowerCase("tr-TR")}`;return {classId:classes.some(c=>c.id===id)?id:null,classLabel:`${match[1]}/${match[2].toLocaleUpperCase("tr-TR")}`};}
export function validLessonSchedule(value:unknown):value is LessonSchedule{
 if(!value||typeof value!=="object")return false;const v=value as LessonSchedule;
 const time=(value:unknown)=>typeof value==="string"&&(value===""||/^(?:[01]\d|2[0-3]):[0-5]\d$/.test(value));
 return v.version===1&&(v.year===undefined||typeof v.year==="string"&&/^\d{4}[-–]\d{4}$/.test(v.year))&&v.source&&typeof v.source.name==="string"&&v.source.name.length<=300&&typeof v.source.format==="string"&&v.source.format.length<=20&&Number.isFinite(Date.parse(v.source.importedAt))&&typeof v.reviewedAt==="string"&&(!v.reviewedAt||Number.isFinite(Date.parse(v.reviewedAt)))&&Array.isArray(v.lessons)&&v.lessons.length<=120&&new Set(v.lessons.map(row=>row?.id)).size===v.lessons.length&&v.lessons.every(row=>row&&typeof row.id==="string"&&!!row.id&&Number.isInteger(row.day)&&row.day>=1&&row.day<=5&&(row.period===null||Number.isInteger(row.period)&&row.period>=1&&row.period<=16)&&(row.classId===null||classes.some(c=>c.id===row.classId))&&typeof row.classLabel==="string"&&row.classLabel.length<=40&&typeof row.subject==="string"&&row.subject.length<=100&&time(row.start)&&time(row.end)&&(!row.start||!row.end||row.start<row.end));
}
export function reviewedClassDays(schedule:unknown,classId:string):number[]|null{
 if(schedule===undefined||schedule===null)return null;
 if(!validLessonSchedule(schedule)||!schedule.reviewedAt)return [];
 return [...new Set(schedule.lessons.filter(lesson=>lesson.classId===classId&&fold(lesson.subject)==="türkçe").map(lesson=>lesson.day))].sort();
}
function lesson(cell:string,day:number,period:number|null,timeText=""):ScheduleLesson|null{
 const identity=scheduleClass(cell);if(!identity.classLabel)return null;
 const subject=/türkçe|turkce/iu.test(cell)?"Türkçe":/rehberlik/iu.test(cell)?"Rehberlik":"";
 const times=[...timeText.matchAll(/(\d{1,2})[.:](\d{2})/g)].map(match=>`${match[1].padStart(2,"0")}:${match[2]}`);
 return {id:"",day,period,...identity,subject,start:times[0]??"",end:times[1]??""};
}
export function parseScheduleRows(rows:string[][]):ScheduleLesson[]{
 const lessons:ScheduleLesson[]=[];
 const header=rows.findIndex(row=>row.filter(cell=>scheduleDay(cell)).length>=2);
 if(header>=0){const columns=rows[header].map((cell,index)=>({day:scheduleDay(cell),index})).filter(column=>column.day);
 for(const row of rows.slice(header+1)){const left=row.filter((_,index)=>!columns.some(column=>column.index===index)).join(" "),match=/^\s*(\d{1,2})(?:\s*\.(?!\d)|\s*ders|\s|$)/iu.exec(left),period=match?Number(match[1]):null;
 for(const column of columns){const item=lesson(row[column.index]??"",column.day,period,left);if(item)lessons.push(item);}}}
 else {const periodHeader=rows.find(row=>row.slice(1).filter(cell=>/^\s*\d{1,2}(?:\s*\.(?!\d)|\s*ders|\s*$)/iu.test(cell)).length>=2)??rows[0];for(const row of rows){const day=scheduleDay(row[0]??"");if(!day)continue;for(let index=1;index<row.length;index++){const head=periodHeader?.[index]??"",match=/^\s*(\d{1,2})(?:\s*\.(?!\d)|\s*ders|\s|$)/iu.exec(head),item=lesson(row[index]??"",day,match?Number(match[1]):null,head);if(item)lessons.push(item);}}}
 return finish(lessons);
}
function finish(lessons:ScheduleLesson[]){const seen=new Set<string>();return lessons.filter(row=>{const key=JSON.stringify({...row,id:""});if(seen.has(key))return false;seen.add(key);return true;}).map((row,index)=>({...row,id:`lesson-${index+1}`}));}
export function parseScheduleText(text:string):ScheduleLesson[]{
 if(text.length>100000)throw Error("Program metni çok uzun.");
 const headings=[...text.matchAll(/Pazartesi|Salı|Çarşamba|Perşembe|Cuma/giu)],lessons:ScheduleLesson[]=[];
 for(let index=0;index<headings.length;index++){const heading=headings[index],day=scheduleDay(heading[0]),section=text.slice(heading.index!+heading[0].length,headings[index+1]?.index??text.length);
 for(const line of section.split(/[;\n]+/u)){const identities=[...line.matchAll(/(?<![\p{L}\d])[5-8]\s*[-/.]?\s*[a-zçğıöşü](?![\p{L}])/giu)];
 for(let n=0;n<identities.length;n++){const match=identities[n],start=n?match.index!:0,end=identities[n+1]?.index??line.length,span=line.slice(start,end),periodMatch=/(\d{1,2})(?:\s*[-–]\s*(\d{1,2}))?\s*\.?(?:\s*ders)/iu.exec(span);
 const from=periodMatch?Number(periodMatch[1]):null,to=periodMatch?.[2]?Number(periodMatch[2]):from;
 if(from!==null&&(from<1||!to||to<from||to>16))continue;
 for(const period of from===null?[null]:Array.from({length:to!-from+1},(_,i)=>from+i)){const item=lesson(span,day,period,span);if(item)lessons.push(item);}}}}
 return finish(lessons);
}
export function scheduleText(schedule:LessonSchedule){return scheduleDays.map((day,index)=>`${day}: `+schedule.lessons.filter(lesson=>lesson.day===index+1).map(lesson=>`${lesson.period?lesson.period+". ders ":""}${lesson.classLabel} ${lesson.subject}`.trim()).join("; ")).join("\n");}
