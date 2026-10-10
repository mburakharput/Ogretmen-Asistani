import assert from "node:assert/strict";
import test from "node:test";
import {missingRosterStudents,rosterChanges,validateRosterApproval,validateRosterSource} from "./roster-sync-model";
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

test("official roster removes only missing identities and normalizes numbers",()=>{
 const source=validateRosterSource([{no:"12",name:"Ali Can Yılmaz"}]);
 assert.deepEqual(missingRosterStudents(source,existing),[existing[1]]);
 assert.deepEqual(missingRosterStudents(validateRosterSource([{no:"0012",name:"Ali Can Yılmaz"},{no:"799",name:"Ayşe Kaya"}]),existing),[]);
 const otherClass=[{id:"new-class",student_no:"800",first_name:"Can",last_name:"Kaya"}];
 assert.deepEqual(missingRosterStudents(source,otherClass),otherClass);
 assert.throws(()=>validateRosterSource([]));
});

test("automatic additions preserve the approved EL surname separation",()=>{
 const changes=rosterChanges(validateRosterSource([{no:"702",name:"AHLAM HIŞMAN EL ŞEYHU"},{no:"760",name:"ZEYD EL AHMED"}]),[]);
 assert.equal(changes[0].first_name,"AHLAM HIŞMAN");assert.equal(changes[0].last_name,"EL ŞEYHU");
 assert.equal(changes[1].first_name,"ZEYD");assert.equal(changes[1].last_name,"EL AHMED");
});
