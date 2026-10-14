import data from './reading-teacher-example-pack.json';

export type TeacherAnswerExample={answer:string;classification:'full'|'partial'|'incorrect';points:number;reason:string};
export type TeacherExampleRecord={
 taskId:string;title:string;target:string;
 positive:{passageText:string;question:string;answer:string;acceptedAnswers:string[];evidence:string[];maxPoints:number;scoringCriteria:{criterion:string;points:number}[];answerExamples:TeacherAnswerExample[]};
 negative:{passageText:string;expectedSupported:false;reason:string;invalidQuestion:string;whyInvalid:string};
 evaluation:{id:string;passageText:string;expectedSupported:boolean;expectedRelation:string;evidence:string[]}[];
};
export const readingTeacherExamplePack=data as {version:string;componentId:string;status:string;teacherApproved:boolean;source:string;records:TeacherExampleRecord[]};
export function readingTeacherExample(taskId:string){return readingTeacherExamplePack.records.find(r=>r.taskId===taskId);}

/** Sınama metinleri ve beklenen sınama cevapları öğretim istemine hiçbir zaman girmez. */
export function formatTeacherExampleForModel(taskId:string,options:{includeDraft?:boolean}={}){
 const record=readingTeacherExample(taskId);
 if(!record||(!readingTeacherExamplePack.teacherApproved&&!options.includeDraft))return '';
 return JSON.stringify({version:readingTeacherExamplePack.version,teacherApproved:readingTeacherExamplePack.teacherApproved,taskId:record.taskId,target:record.target,positive:record.positive,negative:record.negative});
}
