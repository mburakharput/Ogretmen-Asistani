import assert from "node:assert/strict";
import test from "node:test";
import {createListeningExam} from "./listening-archive";
import {examErrors} from "../sinavlar/model";

const data=JSON.stringify({title:"5. Sınıf Dinleme",grade:5,text:"Çocuklar Adana'da ağaç dikti.",questions:[
 {id:"1",type:"Kısa cevaplı",question:"Çocuklar nerede ağaç dikti?",answer:"Adana'da.",evidence:"Çocuklar Adana'da ağaç dikti."},
 {id:"2",type:"Sözcük anlamı",question:"Ağaç sözcüğünü açıklayınız.",answer:"Gövdesi olan bitki.",evidence:"Çocuklar Adana'da ağaç dikti."}
]});
const meta={classId:"5-A",classGrade:5,classBranch:"Türkçe",year:"2026-2027",date:"2026-11-01",term:"1",number:"1"};
test("native archive exam is complete and totals one hundred points",()=>{
 const exam=createListeningExam(data,meta);
 assert.equal(exam.questions.reduce((s,q)=>s+q.points,0),100);
 assert.equal(exam.questions.every(q=>q.approved),true);
 assert.equal(examErrors(exam.questions,exam.scenario,"archive").length,0);
 assert.equal(exam.classId,meta.classId);
});
test("wrong grade, branch and missing date are rejected",()=>{
 assert.throws(()=>createListeningExam(data,{...meta,classGrade:6}));
 assert.throws(()=>createListeningExam(data,{...meta,classBranch:"Matematik"}));
 assert.throws(()=>createListeningExam(data,{...meta,date:""}));
});

test("rejects impossible calendar dates and invalid academic year",()=>{
 assert.throws(()=>createListeningExam(data,{...meta,date:"2026-02-30"}));
 assert.throws(()=>createListeningExam(data,{...meta,year:"2026"}));
});
