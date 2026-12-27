import type {Exam,Student} from "./model";
import {gradeSummary,type GradeRow} from "./exam-grades";
const escape=(s:unknown)=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]!));
export function gradeListRows(exam:Exam,students:Student[]):GradeRow[]{
 const roster=new Map(students.filter(s=>s.class_id===exam.classId).map(s=>[s.id,s]));
 for(const row of exam.grades?.rows||[])roster.set(row.student.id,row.student);
 return [...roster.values()].sort((a,b)=>a.student_no.localeCompare(b.student_no,"tr",{numeric:true})).map(student=>exam.grades?.rows.find(r=>r.student.id===student.id)||{student,group:"A",absent:false,scores:{}});
}
export function gradeListTable(exam:Exam,students:Student[]) {
 const maximum=exam.questions.reduce((sum,q)=>sum+q.points,0);
 const headers=["Numara","Ad soyad","Grup",...exam.questions.map((q,i)=>`Soru ${i+1} · ${q.outcome} / ${q.points}`),`Toplam / ${maximum}`,"Durum"];
 const rows=gradeListRows(exam,students).map(row=>{const summary=gradeSummary(exam,row);return [row.student.student_no,`${row.student.first_name} ${row.student.last_name}`,row.group,...exam.questions.map(q=>row.absent?"":Object.hasOwn(row.scores,q.id)?String(row.scores[q.id]).replace(".",","):""),summary.complete?String(summary.total).replace(".",","):"",row.absent?"Sınava girmedi":summary.complete?"Tamamlandı":`Eksik · ${summary.entered}/${exam.questions.length}`];});
 return {headers,rows};
}
export function gradeListCsv(exam:Exam,students:Student[]){const {headers,rows}=gradeListTable(exam,students);const cell=(s:string)=>`"${(/^[\s]*[=+@-]/.test(s)?"'":"")+s.replace(/"/g,'""')}"`;return "\uFEFF"+[headers,...rows].map(row=>row.map(cell).join(";")).join("\r\n");}
export function gradeListHtml(exam:Exam,students:Student[],className:string,teacherName="Öğretmen"){
 const {headers,rows}=gradeListTable(exam,students);
 return `<!doctype html><html lang="tr"><head><meta charset="utf-8"><title>${escape(exam.title)} · Puan listesi</title><style>body{font:12px Arial,sans-serif;color:#111;margin:20px}h1{font-size:20px}table{width:100%;border-collapse:collapse}th,td{border:1px solid #aaa;padding:7px;text-align:center}th{background:#eee}td:nth-child(2){text-align:left}thead{display:table-header-group}tr{break-inside:avoid}button{padding:10px 16px;margin-bottom:16px}@page{size:A4 landscape;margin:12mm}@media print{button{display:none}body{margin:0}}</style></head><body><button onclick="window.print()">Yazdır / PDF kaydet</button><h1>${escape(exam.title)} · Puan listesi</h1><p>${escape(className)} · ${escape(exam.date)} · Kayıt: ${escape(exam.grades?.savedAt?new Date(exam.grades.savedAt).toLocaleString("tr-TR",{timeZone:"Europe/Istanbul"}):"—")}</p><p>Boş puanlar sıfır değildir. Soru sütunları A kitapçığı sırasındadır; B grubu puanları aynı soruyla eşleştirilmiştir.</p><table><thead><tr>${headers.map(h=>`<th>${escape(h)}</th>`).join("")}</tr></thead><tbody>${rows.map(row=>`<tr>${row.map(cell=>`<td>${escape(cell||"—")}</td>`).join("")}</tr>`).join("")}</tbody></table><p>${escape(teacherName)}</p></body></html>`;
}
