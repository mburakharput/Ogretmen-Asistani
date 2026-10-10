import assert from "node:assert/strict";
import test from "node:test";
import {expectedTeachingCodes,markExpectedTeachingDone} from "./bulk-teaching";
import {emptyClassRecords,upsertTeachingRecord} from "./teaching-outcomes-model";
import type {PlanScope} from "../planlama/plan-scope";
const now="2026-10-10T12:00:00Z";
const plan:PlanScope={version:1,fileId:"p",year:"2026–2027",grade:5,revision:"1",warnings:[],themes:[{id:"a",title:"Tema",verified:true,warning:"",outcomes:["T.D.5.3","T.O.5.8"]},{id:"b",title:"İleri",verified:true,warning:"",outcomes:["T.O.5.8","T.K.5.1"]}],weeks:[{id:"1",number:1,start:"2026-09-14",end:"2026-09-18",themeIds:["a"],explicit:false,outcomes:[],text:"",hours:"6"},{id:"2",number:5,start:"2026-10-12",end:"2026-10-16",themeIds:["b"],explicit:false,outcomes:[],text:"",hours:"6"}]};
const codes=["T.D.5.3","T.O.5.8","T.K.5.1","T.Y.5.1"];
test("bulk suggestions follow verified completed themes, preserve repeats and do not create teaching records",()=>{
 const records=emptyClassRecords("5-a"),before=JSON.stringify(records);
 assert.deepEqual(expectedTeachingCodes(codes,plan,plan.year,"2026-10-10",records),["T.D.5.3","T.O.5.8"]);
 assert.deepEqual(expectedTeachingCodes(codes,plan,plan.year,"2026-09-18",records),[]);
 assert.deepEqual(expectedTeachingCodes(codes,{...plan,themes:plan.themes.map(t=>({...t,verified:false}))},plan.year,"2026-10-10",records),[]);
 assert.deepEqual(expectedTeachingCodes(codes,plan,"2025–2026","2026-10-10",records),[]);
 assert.equal(JSON.stringify(records),before);
});
test("only explicitly selected outcomes change, preserving class identity, notes, history and other dates",()=>{
 const records=upsertTeachingRecord(emptyClassRecords("5-a"),{outcome:"T.O.5.8",status:"in-progress",date:"2026-09-15",note:"İlk çalışma"},"2026-09-15T12:00:00Z");
 const before=JSON.stringify(records),next=markExpectedTeachingDone({codes:["T.O.5.8"],plan,year:plan.year,comparisonDate:"2026-10-10",records,doneDate:"2026-10-09",now});
 assert.equal(next.classId,"5-a");assert.equal(next.records.length,1);assert.equal(next.records[0].status,"done");assert.equal(next.records[0].date,"2026-10-09");assert.equal(next.records[0].note,"İlk çalışma");assert.deepEqual(next.history,[records.records[0]]);assert.equal(JSON.stringify(records),before);
 assert.deepEqual(expectedTeachingCodes(codes,plan,plan.year,"2026-10-10",next),["T.D.5.3"]);
});
test("invalid, future, unplanned and duplicate selections fail without partial mutation",()=>{
 const records=emptyClassRecords("5-a"),before=JSON.stringify(records);
 const base={codes:["T.O.5.8"],plan,year:plan.year,comparisonDate:"2026-10-10",records,doneDate:"2026-10-09",now};
 for(const change of [{doneDate:""},{doneDate:"2026-10-11"},{comparisonDate:"2026-10-01"},{codes:["T.O.5.8","T.O.5.8"]},{codes:["T.O.5.8","T.K.5.1"]},{plan:null}])assert.throws(()=>markExpectedTeachingDone({...base,...change}));
 assert.equal(JSON.stringify(records),before);
});
