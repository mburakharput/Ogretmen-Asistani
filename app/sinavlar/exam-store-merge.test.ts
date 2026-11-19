import test from "node:test";
import assert from "node:assert/strict";
import {mergeSeparateExamRecords} from "./exam-store-merge";
import type {Store} from "./model";
const empty = ():Store=>({version:1,questions:[],scenarios:[],exams:[],passages:[]});
test("merges non-overlapping records without replacing remote entries",()=>{
 const cloud=empty(); const local=empty();
 cloud.passages=[{id:"remote",text:"Buluttaki metin"} as never];
 local.passages=[{id:"local",text:"Yerel metin"} as never];
 const result=mergeSeparateExamRecords(local,cloud);
 assert.equal(result.conflicts.length,0);assert.equal(result.added,1);
 assert.deepEqual(result.store.passages?.map(p=>p.id),["remote","local"]);
});
test("same ID changed on both sides is blocked",()=>{
 const cloud=empty();const local=empty();
 cloud.passages=[{id:"same",text:"remote"} as never];
 local.passages=[{id:"same",text:"local"} as never];
 const result=mergeSeparateExamRecords(local,cloud);
 assert.deepEqual(result.conflicts,["Metin: same"]);assert.equal(result.added,0);
});
