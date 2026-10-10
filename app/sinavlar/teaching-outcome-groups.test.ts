import assert from "node:assert/strict";
import test from "node:test";
import {teachingOutcomeGroups} from "./teaching-outcome-groups";
import type {PlanScope} from "../planlama/plan-scope";
const plan:PlanScope={version:1,fileId:"p",year:"2026–2027",grade:5,revision:"1",warnings:[],themes:[{id:"t",title:"Tema",outcomes:["A"],verified:true,warning:""}],weeks:[{id:"w1",number:1,start:"2026-09-14",end:"2026-09-18",themeIds:["t"],text:"",hours:"6",outcomes:[],explicit:false},{id:"w2",number:20,start:"2027-02-08",end:"2027-02-12",themeIds:["t"],text:"",hours:"6",outcomes:["B"],explicit:true}]};
test("semester grouping follows actual weeks and preserves unmapped outputs",()=>{
 const before=JSON.stringify(plan), groups=teachingOutcomeGroups(["A","B","C"],plan,plan.year);
 assert.deepEqual(groups.map(g=>[g.term,g.codes]),[[1,["A"]],[2,["B"]],[null,["C"]]]);
 assert.equal(JSON.stringify(plan),before);
});
test("missing or incompatible plan hides no outputs and guesses no semester",()=>{
 for(const candidate of [null,{...plan,grade:6},{...plan,year:"2025–2026"}]) assert.deepEqual(teachingOutcomeGroups(["A","B"],candidate,plan.year).map(g=>[g.term,g.codes]),[[null,["A","B"]]]);
 const other={...plan,year:"2025–2026"}; assert.ok(teachingOutcomeGroups(["A","B"],other,other.year).every(g=>g.term===null));
});
