import type {Exam,Student} from "./model";
export type PrintGroups={ab?:boolean;assignments?:Record<string,"A"|"B">};
export function printPreferenceKey(exam:Pick<Exam,"id"|"createdAt">){return `ogretmen-asistani:sinav-cikti:${exam.id}:${exam.createdAt}`;}
export function printedGroup(studentId:string,students:Student[],settings:PrintGroups|null):"A"|"B" {
 if(settings?.ab!==true)return "A";
 const assigned=settings.assignments?.[studentId];
 if(assigned==="A"||assigned==="B")return assigned;
 const index=students.findIndex(student=>student.id===studentId);
 return index>=0&&index%2===1?"B":"A";
}
