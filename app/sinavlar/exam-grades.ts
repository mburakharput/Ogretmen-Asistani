import type { Exam, Student } from "./model";
export type GradeRow = {listening?:number;speaking?:number;student:Student;absent:boolean;group:"A"|"B";scores:Record<string,number>};
export type ExamGrades = {rows:GradeRow[];savedAt:string};
export function gradeErrors(exam:Pick<Exam,"questions"|"classId">, grades:ExamGrades):string[] {
  if(!grades || !Array.isArray(grades.rows) || typeof grades.savedAt!=="string" || !Number.isFinite(Date.parse(grades.savedAt)))return ["Puan kayıtlarının biçimi geçersiz."];
  const errors:string[]=[];const students=new Set<string>();const limits=new Map(exam.questions.map(q=>[q.id,q.points]));
  for(const row of grades.rows) {
    if(!row || !row.student || typeof row.student.id!=="string" || !row.student.id || [row.student.first_name,row.student.last_name,row.student.student_no,row.student.class_id].some(value=>typeof value!=="string") || row.student.class_id!==exam.classId || students.has(row.student.id) || typeof row.absent!=="boolean" || !["A","B"].includes(row.group) || !row.scores || typeof row.scores!=="object" || Array.isArray(row.scores)) {errors.push("Öğrenci puan kaydı geçersiz veya yinelenmiş.");continue;}
    students.add(row.student.id);
    for(const score of [row.listening,row.speaking]) if(score!==undefined && (typeof score!=="number" || !Number.isFinite(score) || score<0 || score>100)) errors.push("Dinleme veya konuşma puanı geçersiz.");
    for(const [id,score] of Object.entries(row.scores)) {
      const max=limits.get(id);
      if(max===undefined || typeof score!=="number" || !Number.isFinite(score) || score<0 || score>max || Math.abs(score*100-Math.round(score*100))>0.00001)errors.push(`${row.student.student_no}: soru puanı geçersiz.`);
    }
  }
  return [...new Set(errors)];
}
export function gradeSummary(exam:Pick<Exam,"questions">,row:GradeRow) {
  if(row.absent)return {total:null,entered:0,complete:false};
  const entered=exam.questions.filter(q=>Object.hasOwn(row.scores,q.id)).length;
  const total=exam.questions.reduce((sum,q)=>sum+(row.scores[q.id]??0),0);
  return {total:Math.round(total*100)/100,entered,complete:entered===exam.questions.length};
}
