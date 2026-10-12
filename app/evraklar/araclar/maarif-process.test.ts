import {test} from "node:test";
import assert from "node:assert/strict";
import {themeProcess} from "./maarif-process";
import type {PlanScope} from "../../planlama/plan-scope";
test("theme narrative distinguishes continuation and new theme and active skills",()=>{
 const themes=[{id:"a",title:"Oyun",verified:true,warning:"",outcomes:["T.D.5.1","T.Y.5.1"]},{id:"b",title:"Yeni tema",verified:true,warning:"",outcomes:["T.K.5.1"]}];
 const plan:PlanScope={version:1,fileId:"p",year:"2026-2027",grade:5,revision:"1",warnings:[],themes,weeks:[{id:"w",number:1,start:"2026-09-14",end:"2026-09-18",themeIds:["a"],text:"",hours:"",outcomes:[],explicit:false}]};
 const text=themeProcess(plan,themes,themes.flatMap(t=>t.outcomes),()=>"", "Ekim","2026-10-01","2026-10-31");
 assert.match(text,/devam edildi/);assert.match(text,/hazırlık çalışmalarıyla başlandı/);
 assert.match(text,/Dinleme ve izleme/);assert.match(text,/Yazma çalışmalarında/);assert.match(text,/Konuşma çalışmalarında/);
 assert.doesNotMatch(text,/iki kitap|müzeler gezildi|başarı oranı/);
});

test("monthly texts stay within their dated theme weeks",()=>{
 const theme={id:"a",title:"Doğa",verified:true,warning:"",outcomes:["T.O.5.1"]};
 const plan:PlanScope={version:1,fileId:"p",year:"2026-2027",grade:5,revision:"1",warnings:[],themes:[theme],weeks:[1,2,3,4,5,6,7,8,9,10,11,12].map(m=>({id:String(m),number:m,start:`2027-${String(m).padStart(2,"0")}-01`,end:`2027-${String(m).padStart(2,"0")}-07`,themeIds:["a"],text:`AYA ÖZEL METİN ${m}`,hours:"",outcomes:[],explicit:false}))};
 for(let m=1;m<=12;m++){
  const prefix=`2027-${String(m).padStart(2,"0")}`;
  const text=themeProcess(plan,[theme],theme.outcomes,()=>"okuma",String(m),prefix+"-01",prefix+"-28");
  assert.ok(text.includes(`“AYA ÖZEL METİN ${m}”`));
  for(let n=1;n<=12;n++)if(n!==m)assert.ok(!text.includes(`“AYA ÖZEL METİN ${n}”`));
 }
});
