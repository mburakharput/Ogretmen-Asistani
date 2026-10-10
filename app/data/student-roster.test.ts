import assert from "node:assert/strict";
import test from "node:test";
import {splitStudentRoster,isPermanentlyAbsent} from "./student-roster";
test("explicit absence choices replace number ranges and preserve records",()=>{const rows=[{student_no:"799",id:"a"},{student_no:"12",id:"b"},{student_no:"700",id:"c"}];const before=JSON.stringify(rows),g=splitStudentRoster(rows,["12"]);assert.deepEqual(g.regular.map(s=>s.id),["c","a"]);assert.deepEqual(g.permanentlyAbsent.map(s=>s.id),["b"]);assert.equal(JSON.stringify(rows),before);assert.equal(isPermanentlyAbsent("700"),false);assert.equal(splitStudentRoster(rows).permanentlyAbsent.length,0);});
