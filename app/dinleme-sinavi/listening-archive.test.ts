import assert from "node:assert/strict";
import test from "node:test";
import {createListeningExam,listeningArchiveConflict} from "./listening-archive";
import {examErrors} from "../sinavlar/model";

const data=JSON.stringify({title:"5. Sınıf Dinleme",grade:5,text:"Çocuklar Adana'da ağaç dikti.",questions:[
 {id:"1",type:"Kısa cevaplı",question:"Çocuklar nerede ağaç dikti?",answer:"Adana'da.",evidence:"Çocuklar Adana'da ağaç dikti."},
 {id:"q2",type:"Kısa cevaplı",question:"Ne dikildi?",answer:"Ağaç.",evidence:"Çocuklar Adana'da ağaç dikti."},
 {id:"q3",type:"Kısa cevaplı",question:"Kimler ağaç dikti?",answer:"Çocuklar.",evidence:"Çocuklar Adana'da ağaç dikti."},
 {id:"q4",type:"Kısa cevaplı",question:"Nerede oldu?",answer:"Adana.",evidence:"Çocuklar Adana'da ağaç dikti."},
 {id:"words",type:"Sözcük anlamı",question:"Anlamları verilen sözcükleri yazınız.",answer:"",evidence:"",format:"definition",words:[{meaning:"Ağaçlarla kaplı alan.",word:"orman"},{meaning:"Üzerinde yazı yazılan eşya.",word:"masa"},{meaning:"Sayfaları olan eser.",word:"kitap"},{meaning:"Eğitim gören kişi.",word:"öğrenci"}]}
]});
const meta={classId:"5-A",classGrade:5,classBranch:"Türkçe",year:"2026-2027",date:"2026-11-01",term:"1",number:"1"};
test("native archive exam is complete and totals one hundred points",()=>{
 const exam=createListeningExam(data,meta);
 assert.equal(exam.questions.reduce((s,q)=>s+q.points,0),100);
 assert.equal(exam.questions.every(q=>q.approved),true);
 assert.equal(examErrors(exam.questions,exam.scenario,"archive").length,0);
 assert.equal(exam.classId,meta.classId);
 assert.equal(exam.listening?.text,"Çocuklar Adana'da ağaç dikti.");
 assert.equal(exam.listening?.gender,"female");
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

test("selected narration settings are preserved",()=>{
 const input=JSON.stringify({...JSON.parse(data),gender:"male",speed:1.15,voiceURI:"tr-TR"});
 const exam=createListeningExam(input,meta);
 assert.equal(exam.listening?.gender,"male");
 assert.equal(exam.listening?.speed,1.15);
});

test("archive uses selected academic year instead of a hard-coded program",()=>{
 const exam=createListeningExam(data,{...meta,year:"2027-2028"});
 assert.equal(exam.scenario.program,"2027–2028");
 assert.ok(exam.questions.every(q=>q.program==="2027–2028"));
});

test("prevents repeated archive import into the same class and exam slot",()=>{
 const existing=createListeningExam(data,meta);
 const next=createListeningExam(data,meta);
 assert.equal(listeningArchiveConflict([existing],next),true);
 assert.equal(listeningArchiveConflict([existing],{...next,number:"2"}),false);
 assert.equal(listeningArchiveConflict([existing],{...next,classId:"5-B"}),false);
 assert.equal(listeningArchiveConflict([] ,next),false);
});

test("listening text title is independent of exam title and preserved for print",()=>{
 const input=JSON.stringify({...JSON.parse(data),title:"Dinleme Sınavı",textTitle:"Ziyâ Paşa ve Adana"});
 const exam=createListeningExam(input,meta);
 assert.equal(exam.title,"Dinleme Sınavı");
 assert.equal(exam.listening?.textTitle,"Ziyâ Paşa ve Adana");
});
