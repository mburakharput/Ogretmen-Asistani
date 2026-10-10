import assert from "node:assert/strict";
import test from "node:test";
import {rosterChanges,validateRosterApproval,validateRosterSource} from "./roster-sync-model";
const existing=[{id:"history",student_no:"0012",first_name:"Ali Can",last_name:"Yılmaz"},{id:"missing",student_no:"799",first_name:"Ayşe",last_name:"Kaya"}];
test("number normalization preserves identity and does not delete unseen students",()=>{
 const before=JSON.stringify(existing),source=validateRosterSource([{no:"12",name:"ALİ CAN YILMAZ"},{no:"13",name:"Mehmet Ali Öztürk"}]);
 const changes=rosterChanges(source,existing);
 assert.equal(changes[0].kind,"same");assert.equal(changes[0].id,"history");assert.equal(changes[1].kind,"new");assert.equal(changes[1].approved,false);assert.equal(changes[1].first_name,"Mehmet Ali");assert.equal(JSON.stringify(existing),before);
});
test("a different name with the same number requires explicit identity review",()=>{
 const change=rosterChanges(validateRosterSource([{no:"12",name:"Ali Deniz Yılmaz"}]),existing)[0];
 assert.equal(change.kind,"conflict");assert.equal(change.approved,false);
 assert.equal(validateRosterApproval(change,change),null);
 assert.deepEqual(validateRosterApproval(change,{...change,approved:true}),{first_name:"Ali Deniz",last_name:"Yılmaz"});
 assert.throws(()=>validateRosterApproval(change,{...change,approved:true,id:"another"}));
 assert.throws(()=>validateRosterApproval(change,{...change,approved:true,first_name:"Başka"}));
});
test("duplicate numbers, malformed rows and ambiguous current identity fail before writes",()=>{
 assert.throws(()=>validateRosterSource([{no:"0012",name:"Ali Yılmaz"},{no:"12",name:"Ayşe Kaya"}]));
 assert.throws(()=>validateRosterSource([]));assert.throws(()=>validateRosterSource([null]));
 assert.throws(()=>validateRosterSource([{no:"NaN",name:"Ali Yılmaz"}]));
 assert.throws(()=>rosterChanges([{no:"12",name:"Ali Yılmaz"}],[existing[0],{...existing[0],id:"duplicate"}]));
});
