import type {Exam} from "./model";
import {gradeSummary,type GradeRow} from "./exam-grades";
export function outcomeResult(exam:Exam,row:GradeRow,code:string){
 const questions=exam.questions.filter(q=>q.outcome===code);
 const maximum=questions.reduce((sum,q)=>sum+q.points,0);
 const entered=questions.filter(q=>Object.hasOwn(row.scores,q.id)).length;
 const complete=!row.absent&&entered===questions.length&&maximum>0;
 const earned=questions.reduce((sum,q)=>sum+(row.scores[q.id]??0),0);
 return {code,maximum,entered,count:questions.length,earned:complete?earned:null,percent:complete?earned/maximum*100:null};
}
export function analyzeExam(exam:Exam){
 const rows=exam.grades?.rows||[];
 const complete=rows.filter(row=>gradeSummary(exam,row).complete);
 const codes=[...new Set(exam.questions.map(q=>q.outcome))];
 return {rows,complete:complete.length,absent:rows.filter(row=>row.absent).length,incomplete:rows.filter(row=>!row.absent&&!gradeSummary(exam,row).complete).length,
 average:complete.length?complete.reduce((sum,row)=>sum+gradeSummary(exam,row).total!,0)/complete.length:null,
 outcomes:codes.map(code=>{const questions=exam.questions.filter(q=>q.outcome===code);const maximum=questions.reduce((sum,q)=>sum+q.points,0)*complete.length;const earned=complete.reduce((sum,row)=>sum+outcomeResult(exam,row,code).earned!,0);return {code,count:questions.length,earned,maximum,percent:maximum>0?earned/maximum*100:null};})};
}
