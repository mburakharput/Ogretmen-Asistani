import type {Exam} from "./model";
import {gradeSummary} from "./exam-grades";
export function studentExamHistory(exams:Exam[],classId:string,studentId:string,year?:string){
 return exams.filter(e=>e.classId===classId&&(!year||e.year===year)).sort((a,b)=>b.date.localeCompare(a.date)||b.createdAt.localeCompare(a.createdAt)).map(exam=>{const row=exam.grades?.rows.find(r=>r.student.id===studentId);const result=row?gradeSummary(exam,row):null;return {exam,row,status:row?.absent?"absent":result?.complete&&exam.questions.length>0?"complete":"incomplete",total:result?.complete&&exam.questions.length>0?result.total:null,entered:result?.entered||0};});
}
export function studentExamAverage(history:ReturnType<typeof studentExamHistory>){const complete=history.filter(h=>h.total!==null);return {count:complete.length,average:complete.length?complete.reduce((sum,h)=>sum+h.total!,0)/complete.length:null};}
