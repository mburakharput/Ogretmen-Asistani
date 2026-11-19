import type {Exam} from "../sinavlar/model";
import {examErrors} from "../sinavlar/model";
import {listeningTransferQuestions} from "./listening-transfer";
import {parseListeningDraft} from "./listening-draft";

export function createListeningExam(raw:string,meta:{classId:string;classGrade:number;classBranch:string;year:string;date:string;term:string;number:string}):Exam {
 const payload=JSON.parse(raw) as {title?:string;grade?:number};
 const day=new Date(`${meta.date}T12:00:00Z`);
 const validDate=Number.isFinite(day.getTime()) && day.toISOString().slice(0,10)===meta.date;
 const questions=listeningTransferQuestions(raw);
 const program=meta.year.replace(/-/g,"–");
 const draft=parseListeningDraft(JSON.stringify({...payload,speed:(payload as {speed?:number}).speed??1,voiceURI:(payload as {voiceURI?:string}).voiceURI??"",questions:(payload as {questions?:unknown}).questions}));
 if(!meta.classId || !/^\d{4}-\d{2}-\d{2}$/.test(meta.date) || !validDate || !["1","2"].includes(meta.term) ||
    !/^[1-9]\d*$/.test(meta.number) || meta.classBranch.trim().toLocaleLowerCase("tr-TR")!=="türkçe" ||
    meta.classGrade!==payload.grade || !/^\d{4}[-–]\d{4}$/.test(meta.year)) throw new Error("Türkçe dersine ait uygun sınıfı ve sınav tarihini seçin.");
 // Approval is explicit in the confirmation dialog of the import flow.
 const approved=questions.map(q=>({...q,program,approved:true}));
 const scenario={id:crypto.randomUUID(),title:"Dinleme Sınavı",source:"Öğretmen tarafından onaylanan dinleme soruları",
    subject:"Türkçe",grade:meta.classGrade,program,requirements:[{outcome:"Dinleme/izleme",count:approved.length}]};
 const errors=examErrors(approved,scenario,"archive");
 if(errors.length)throw new Error(errors.join(" "));
 return {id:crypto.randomUUID(),title:payload.title?.trim()||"Dinleme Sınavı",classId:meta.classId,
  date:meta.date,year:meta.year,term:meta.term,number:meta.number,duration:40,scenario,questions:approved,
  listening:{text:draft.text,textTitle:draft.textTitle || "",speed:draft.speed,gender:draft.gender||"female"},
  createdAt:new Date().toISOString()};
}

/** Prevent accidental double-import into the same exam slot without changing existing records. */
export function listeningArchiveConflict(existing:Exam[], incoming:Exam):boolean {
 return existing.some(exam =>
  exam.classId===incoming.classId &&
  exam.year===incoming.year &&
  exam.term===incoming.term &&
  exam.number===incoming.number &&
  exam.date===incoming.date
 );
}
