import type {Exam,Student} from "./model";
import {gradeSummary} from "./exam-grades";
export const scoreBands=[{label:"0–44",min:0,max:45},{label:"45–54",min:45,max:55},{label:"55–69",min:55,max:70},{label:"70–84",min:70,max:85},{label:"85–100",min:85,max:101}] as const;
export function classStatistics(exam:Exam){
 const scores=(exam.grades?.rows||[]).map(row=>gradeSummary(exam,row)).filter(item=>item.complete&&exam.questions.length>0).map(item=>item.total!);
 return {minimum:scores.length?Math.min(...scores):null,maximum:scores.length?Math.max(...scores):null,distribution:scoreBands.map(band=>{const count=scores.filter(score=>score>=band.min&&score<band.max).length;return {...band,count,percent:scores.length?count/scores.length*100:null};})};
}
export function analysisRoster(exam:Exam,roster:Student[]){
 const rows=exam.grades?.rows||[],known=new Set(rows.map(row=>row.student.id));
 return {...exam,grades:{savedAt:exam.grades?.savedAt||exam.createdAt,rows:[...rows,...roster.filter(student=>student.class_id===exam.classId&&!known.has(student.id)).map(student=>({student,absent:false,group:"A" as const,scores:{}}))]}};
}
function comparisonKey(exam:Exam){return JSON.stringify([exam.year.replace(/[–—]/g,"-"),exam.term,exam.number,exam.scenario.grade,exam.scenario.subject.trim(),exam.scenario.program.replace(/[–—]/g,"-"),exam.questions.map(question=>`${question.outcome}:${question.points}`).sort()]);}
export function comparisonCandidates(exam:Exam,allExams:Exam[]){const key=comparisonKey(exam);return allExams.filter(item=>item.id!==exam.id&&item.classId!==exam.classId&&comparisonKey(item)===key);}
