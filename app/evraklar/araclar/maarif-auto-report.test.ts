import {test} from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {resolve} from "node:path";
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

test("report uses month-specific scope without inventing completed activities or technical failure text",()=>{
 const r=buildMaarifReport(base);
 assert.match(r.fields.themes,/Ekim ayı Türkçe dersi planlamasında .* çalışmalar yapıldı/);
 assert.doesNotMatch(r.fields.themes,/Planlanan kapsam|yıllık plan,/);
 assert.doesNotMatch(r.fields.themes,/Gerçekleşen kapsam/);
 assert.ok(r.needsActual.length>0);
 assert.match(r.fields.skills,/Okuma alanındaki/);
 assert.match(r.fields.support,/destekleme çalışmaları/);
 assert.match(r.fields.next,/Kasım ayının çalışma başlıkları/);
 assert.match(r.fields.family,/Ekim ayı için veli ve zümre/);
 assert.match(r.fields.challenges,/Ekim ayında/);
 assert.doesNotMatch(Object.values(r.fields).join(" "),/alınamadı|bulunamadı|kayıt yok|uygulanmıştır|sağlanmıştır|pekiştirilmiştir|yürütülmüştür/);
 assert.ok(r.rows.every(row=>row[3].trim()&&!/başarılı oldu|gözlendi|tespit edildi/.test(row[3])));
});

test("teacher records appear as actual coverage and unverified themes are flagged",()=>{
 const r=buildMaarifReport({
  ...base,
  records:[{outcome:"T.O.5.1",status:"done",date:"2026-10-14",note:""}]
 });
 assert.ok(r.rows.some(row=>row[2].includes("T.O.5.1")));
 assert.doesNotMatch(r.fields.themes,/\(|Tamamlanan çıktılar/);

 const nov=buildMaarifReport({...base,month:11});
 assert.ok(nov.warnings.some(w=>w.includes("doğrulanmamış")));
});

test("clearing selections explicitly results in empty outcome scope rather than fallback",()=>{
 const cleared=buildMaarifReport({
  ...base,
  selection:{themes:[],outcomes:[],methods:[],assessments:[]}
 });
 assert.equal(cleared.fields.outcomes,"");
 assert.equal(cleared.fields.methods,"");
 assert.equal(cleared.fields.assessment,"");
 assert.equal(cleared.rows.length,0);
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

test("every calendar month excludes unrelated dated evidence and preserves its own scope",()=>{
 for(let month=1;month<=12;month++){
  const scope=monthScope(plan,base.year,month);
  const report=buildMaarifReport({...base,month,records:[{outcome:"T.O.5.1",status:"done",date:"2026-09-12",note:"EYLÜL GÖZLEMİ"}]});
  assert.deepEqual(report.outcomes,scope.outcomes);
  assert.doesNotMatch(Object.values(report.fields).join(" "),/alınamadı|bulunamadı|kayıt yok|taslak olarak oluşturulmuştur/);
  if(month!==9)assert.doesNotMatch(Object.values(report.fields).join(" "),/EYLÜL GÖZLEMİ/);
 }
});
test("only the selected class exam and latest in-month teaching record enter the report",()=>{
 const r=buildMaarifReport({...base,classId:"5-a",exams:[{title:"A ŞUBESİ",date:"2026-10-20",classId:"5-a"},{title:"B ŞUBESİ",date:"2026-10-20",classId:"5-b"}],records:[{outcome:"T.O.5.1",status:"done",date:"2026-10-10",note:"İlk çalışma"},{outcome:"T.O.5.1",status:"in-progress",date:"2026-10-15",note:"Tekrar gerekiyor"}]});
 assert.match(r.fields.assessment,/A ŞUBESİ/);
 assert.doesNotMatch(r.fields.assessment,/B ŞUBESİ/);
 assert.match(r.fields.next,/İşlenişi devam eden/);
 assert.doesNotMatch(r.fields.themes,/Tamamlanan çıktılar/);
 assert.match(r.fields.assessment,/Tekrar gerekiyor/);
});
test("an explicit monthly plan with more than forty outcomes is not silently cut off",()=>{
 const codes=Array.from({length:45},(_,i)=>`T.O.5.${i+1}`);
 const full={...plan,themes:[{...plan.themes[0],outcomes:codes}],weeks:[{...plan.weeks[1],explicit:true,outcomes:codes}]};
 const r=buildMaarifReport({...base,plan:full});
 assert.match(r.fields.outcomes,/T\.O\.5\.45/);
});

test("all ten ready reports preserve outcome sections and have distinct review criteria without fabricated approvals",()=>{
 const html=readFileSync(resolve(process.cwd(),"public/raporlar/maarif-aylik.html"),"utf8");
 const articles=html.match(/<article\b[\s\S]*?<\/article>/g)||[];
 assert.equal(articles.length,10);
 const criteria:string[]=[];
 for(const article of articles){
  assert.match(article,/T\.[DOKY]\.5\.\d+/);
  assert.doesNotMatch(article,/alınamadı|bulunamadı|otomatik|varsayıl|başarı artışı|<div class="signature-date">\d/);
  const text=article.match(/<h2>Gözlem ve Ölçme Değerlendirme<\/h2><p>(.*?)<\/p>/)?.[1];
  assert.ok(text);
  criteria.push(text);
 }
 assert.equal(new Set(criteria).size,10);
});

 test("report dates use last working day in the month and academic year",async()=>{
 const {lastWorkingDay}=await import("./maarif-auto-report");
 assert.equal(lastWorkingDay("2026–2027",10),"2026-10-30");
 assert.equal(lastWorkingDay("2026–2027",1),"2027-01-29");
 assert.equal(lastWorkingDay("2026–2027",8),"2027-08-31");
 assert.equal(lastWorkingDay("2025–2026",8),"2026-08-31");
 assert.equal(lastWorkingDay("2024–2025",8),"2025-08-29");
 });

test("official output titles remain available when generic catalog lacks them",async()=>{
 const {officialGradeFiveOutcomes}=await import("../../sinavlar/meb-2026-official-catalog");
 const result=buildMaarifReport({...base,outcomes:[]});
 for(const code of result.outcomes){
  const official=officialGradeFiveOutcomes.find(o=>o.code===code);
  if(official)assert.ok(result.fields.outcomes.includes(official.title));
 }
 assert.doesNotMatch(result.fields.outcomes,/· Öğrenme çıktısı\[/);
});

test("weekly rows summarize skills and supply evidence and follow-up",()=>{
 const result=buildMaarifReport(base);
 assert.ok(result.rows.length>0);
 for(const row of result.rows){
  assert.ok(row[3].trim());assert.ok(row[4].trim());
  assert.doesNotMatch(row[1],/T\.[DOYK]\.5\./);
 }
});
