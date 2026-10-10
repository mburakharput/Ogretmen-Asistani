import {test} from "node:test";
import assert from "node:assert/strict";
import {
 buildMaarifReport,
 hashText,
 mergeAuto,
 monthRange,
 monthScope,
 recommendMethodsAndAssessments
} from "./maarif-auto-report";
import type {PlanScope} from "../../planlama/plan-scope";

const plan:PlanScope={
 version:1,
 fileId:"f",
 year:"2026-2027",
 grade:5,
 revision:"r",
 warnings:[],
 themes:[
  {id:"t1",title:"Erdem",outcomes:["T.O.5.1","T.Y.5.2"],verified:true,warning:""},
  {id:"t2",title:"Doğrulanmamış",outcomes:["T.K.5.1"],verified:false,warning:""}
 ],
 weeks:[
  {id:"w0",number:4,start:"2026-09-28",end:"2026-10-02",themeIds:["t1"],text:"Metin anlama ve grup çalışması",hours:"5",outcomes:[],explicit:false},
  {id:"w1",number:5,start:"2026-10-12",end:"2026-10-16",themeIds:["t1"],text:"Sınıf içi tartışma ve fikir alışverişi",hours:"5",outcomes:[],explicit:false},
  {id:"w2",number:9,start:"2026-11-09",end:"2026-11-13",themeIds:["t2"],text:"Konuşma sınavı",hours:"5",outcomes:[],explicit:false}
 ]
};

const outcomes=[
 {code:"T.O.5.1",title:"Okuma",grade:5},
 {code:"T.Y.5.2",title:"Yazma",grade:5},
 {code:"T.K.5.1",title:"Konuşma",grade:5}
];

const base={
 grade:5,
 className:"5/A",
 year:"2026–2027",
 month:10,
 plan,
 outcomes,
 records:[],
 exams:[],
 selection:null
};

test("month selection maps to academic-year calendar and plan weeks without whole-year overflow",()=>{
 assert.equal(monthRange("2026–2027",10).start,"2026-10-01");
 assert.equal(monthRange("2026–2027",10).end,"2026-10-31");
 assert.equal(monthRange("2026–2027",2).end,"2027-02-28");

 const scope=monthScope(plan,"2026–2027",10);
 // w0 (Sep 28 - Oct 02) and w1 (Oct 12 - Oct 16) overlap October; w2 (Nov 09 - Nov 13) does not.
 assert.equal(scope.weeks.length,2);
 assert.deepEqual(scope.weeks.map(w=>w.id),["w0","w1"]);
 // Outcomes from October weeks only, not November (T.K.5.1 is excluded)
 assert.deepEqual(scope.outcomes,["T.O.5.1","T.Y.5.2"]);
});

test("duplicate outcomes across multiple weeks in the same month are deduplicated",()=>{
 const duplicatePlan:PlanScope={
  ...plan,
  weeks:[
   {id:"w1",number:5,start:"2026-10-05",end:"2026-10-09",themeIds:["t1"],text:"",hours:"",outcomes:[],explicit:false},
   {id:"w2",number:6,start:"2026-10-12",end:"2026-10-16",themeIds:["t1"],text:"",hours:"",outcomes:[],explicit:false}
  ]
 };
 const scope=monthScope(duplicatePlan,"2026–2027",10);
 assert.deepEqual(scope.outcomes,["T.O.5.1","T.Y.5.2"]);
});

test("skill-based method and assessment recommendations reflect active skills and plan data",()=>{
 // Only reading outcome: recommends rehberli-okuma and kontrol-listesi, not yazma-atolyesi
 const readRec=recommendMethodsAndAssessments(["T.O.5.1"]);
 assert.ok(readRec.methods.includes("rehberli-okuma"));
 assert.ok(readRec.assessments.includes("kontrol-listesi"));
 assert.ok(!readRec.methods.includes("yazma-atolyesi"));
 assert.ok(!readRec.assessments.includes("rubrik"));

 // Writing outcome: recommends yazma-atolyesi and rubrik
 const writeRec=recommendMethodsAndAssessments(["T.Y.5.2"]);
 assert.ok(writeRec.methods.includes("yazma-atolyesi"));
 assert.ok(writeRec.assessments.includes("rubrik"));

 // Plan texts with discussion / group work
 const discWeeks=[{id:"w1",number:5,start:"2026-10-05",end:"2026-10-09",themeIds:[],text:"metin üzerinde tartışma ve grup çalışması",hours:"",outcomes:[],explicit:false}];
 const textRec=recommendMethodsAndAssessments(["T.O.5.1"],discWeeks);
 assert.ok(textRec.methods.includes("tartisma"));
 assert.ok(textRec.methods.includes("grup-calismasi"));

 // Registered exams recommend short exam / kisa-sinav
 const examRec=recommendMethodsAndAssessments(["T.O.5.1"],[],[{title:"1. Yazılı",date:"2026-10-25",classId:"5-a"}]);
 assert.ok(examRec.assessments.includes("kisa-sinav"));
});

test("report separates planned from actual, generates rich text, and does not invent achievement",()=>{
 const r=buildMaarifReport(base);
 assert.match(r.fields.themes,/Planlanan kapsam/);
 assert.match(r.fields.themes,/Gerçekleşen kapsam/);
 assert.match(r.fields.themes,/yıllık plan takvimi esas alınarak taslak olarak oluşturulmuştur/);
 assert.ok(r.needsActual.length>0);
 assert.match(r.fields.assessment,/öğretmen gözlem kayıtlarıyla somutlaştırılacaktır/);
 assert.match(r.fields.skills,/Okuma:/);
 assert.match(r.fields.literacy,/Söz varlığı:/);
 assert.match(r.fields.support,/Öğrenme çıktısına ulaşmakta güçlük yaşayan/);
 assert.match(r.fields.next,/Kasım ayı için planlanan temalar/);
});

test("teacher records appear as actual coverage and unverified themes are flagged",()=>{
 const r=buildMaarifReport({
  ...base,
  records:[{outcome:"T.O.5.1",status:"done",date:"2026-10-14",note:""}]
 });
 assert.match(r.fields.themes,/Tamamlanan çıktılar: T\.O\.5\.1 \(2026-10-14\)/);

 const nov=buildMaarifReport({...base,month:11});
 assert.ok(nov.warnings.some(w=>w.includes("doğrulanmamış")));
});

test("clearing selections explicitly results in empty outcome scope rather than fallback",()=>{
 const cleared=buildMaarifReport({
  ...base,
  selection:{themes:[],outcomes:[],methods:[],assessments:[]}
 });
 assert.match(cleared.fields.outcomes,/öğrenme çıktısı seçilmedi/);
 assert.match(cleared.fields.methods,/Yöntem seçilmedi/);
 assert.match(cleared.fields.assessment,/Değerlendirme aracı seçilmedi/);
});

test("non-grade-5 grades never receive official process components",()=>{
 const r=buildMaarifReport({...base,grade:6,plan:null});
 assert.doesNotMatch(r.fields.outcomes,/Resmî süreç bileşenleri \(MEB 2026\)/);
});

test("regeneration keeps teacher-edited sections unless forced",()=>{
 const auto={themes:"yeni",support:"yeni destek",grade:"5"};
 const first=mergeAuto({themes:"",support:""},auto);
 assert.equal(first.fields.themes,"yeni");

 const edited={...first.fields,autoSig:JSON.stringify(first.sig),support:"Öğretmenin yazdığı özel destek"};
 const second=mergeAuto(edited,{themes:"yeni 2",support:"başka taslak"});
 assert.equal(second.fields.themes,"yeni 2");
 assert.equal(second.fields.support,"Öğretmenin yazdığı özel destek");
 assert.deepEqual(second.protectedKeys,["support"]);

 assert.equal(mergeAuto(edited,{support:"başka taslak"},["support"]).fields.support,"başka taslak");
 assert.notEqual(hashText("a"),hashText("b"));
});
