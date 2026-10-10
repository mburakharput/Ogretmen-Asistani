import {test} from "node:test";
import assert from "node:assert/strict";
import {validAnnualNotes,validAnnualPlanIndex,weekAtDate,weekOutcomes} from "./annual-panel-model";
import type {PlanScope} from "../plan-scope";
const plan:PlanScope={version:1,fileId:"c1000000-0000-4000-8000-000000000001",year:"2026-2027",grade:5,revision:"r1",warnings:[],themes:[{id:"t1",title:"Tema",outcomes:["T.O.5.1","T.Y.5.1"],verified:true,warning:""}],weeks:[{id:"w1",number:1,start:"2026-09-14",end:"2026-09-18",themeIds:["t1"],text:"",hours:"6",outcomes:[],explicit:false},{id:"w2",number:2,start:"2026-09-21",end:"2026-09-25",themeIds:["t1"],text:"",hours:"6",outcomes:["T.O.5.3"],explicit:true}]};
test("explicit weekly mapping takes precedence over repeated theme outcomes",()=>{
 assert.deepEqual(weekOutcomes(plan,plan.weeks[1]),["T.O.5.3"]);
 assert.deepEqual(weekOutcomes(plan,{...plan.weeks[1],outcomes:[]}),[]);
 assert.deepEqual(weekOutcomes(plan,plan.weeks[0]),["T.O.5.1","T.Y.5.1"]);
});
test("week lookup handles weekends and dates outside the school year",()=>{
 assert.equal(weekAtDate(plan,"2026-09-23")?.id,"w2");
 assert.equal(weekAtDate(plan,"2026-09-20")?.id,"w1");
 assert.equal(weekAtDate(plan,"2026-08-01")?.id,"w1");
 assert.equal(weekAtDate({...plan,weeks:[]},"2026-09-20"),undefined);
});
test("account notes and plan indices reject invalid shapes",()=>{
 assert.equal(validAnnualNotes({version:1,notes:{w1:"Öğretmen notu"}}),true);
 assert.equal(validAnnualNotes({version:1,notes:[]}),false);
 assert.equal(validAnnualNotes({version:1,notes:{w1:"x".repeat(2001)}}),false);
 assert.equal(validAnnualPlanIndex({version:1,plans:[{fileId:plan.fileId,title:"Türkçe",year:plan.year,grade:5}]}),true);
 assert.equal(validAnnualPlanIndex({version:1,plans:[null]}),false);
});
