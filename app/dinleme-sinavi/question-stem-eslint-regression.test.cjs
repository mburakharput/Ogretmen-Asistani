"use strict";
const assert=require("node:assert/strict");
const test=require("node:test");
const fs=require("node:fs");
const path=require("node:path");
const source=fs.readFileSync(path.join(__dirname,"QuestionStemAssistant.tsx"),"utf8");
test("review session is keyed to all information affecting the answer",()=>{
 assert.match(source,/JSON\.stringify\(\[question,answer,evidence,text,grade\]\)/);
 assert.match(source,/<QuestionStemAssistantSession key=\{sessionKey\}/);
});
test("effect only invalidates old async work during unmount",()=>{
 assert.match(source,/useEffect\(\(\)=>\(\)=>\{requestToken\.current\+\+;\},\[\]\)/);
 assert.doesNotMatch(source,/useEffect\(\(\)=>\{[^}]*set(?:Proposal|Edited|Error|TeacherConfirmed|Editing|Busy)\(/);
});
test("teacher consent and source checks remain mandatory",()=>{
 assert.match(source,/checkEditedStemReview\(/);
 assert.match(source,/confirmed:teacherConfirmed/);
 assert.match(source,/if\(!currentCheck\.allowed\)/);
});
