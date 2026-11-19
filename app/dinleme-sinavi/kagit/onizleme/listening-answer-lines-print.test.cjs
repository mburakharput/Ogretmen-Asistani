"use strict";
const {test}=require("node:test");
const assert=require("node:assert/strict");
const fs=require("node:fs");
const path=require("node:path");
const root=path.resolve(__dirname,"../../../..");
const read=(file)=>fs.readFileSync(path.join(root,file),"utf8");
test("answer lines use a vector SVG in both listening preview and browser print",()=>{
  const body=read("app/sinavlar/QuestionBody.tsx");
  const css=read("app/sinavlar/exam-paper.css");
  assert.match(body,/className="draft-answer-rule"/);
  assert.match(body,/strokeDasharray="0\.6 2\.0"/);
  assert.match(body,/vectorEffect="non-scaling-stroke"/);
  assert.match(css,/\.draft-answer-rule\s*\{\s*display:\s*none/);
  assert.match(css,/\.draft-listening-single \.draft-answer-line\s*\{[^}]*border-bottom:\s*0\s*!important/s);
  assert.match(css,/\.draft-listening-single \.draft-answer-line > \.draft-answer-rule\s*\{[^}]*display:\s*block/s);
});
test("non-listening answer lines retain their original style",()=>{
  const css=read("app/sinavlar/exam-paper.css");
  assert.match(css,/\.draft-answer-line\s*\{\s*height:\s*6mm;\s*border-bottom:\s*1px dotted #999;/);
  assert.match(css,/\.draft-blank-answer \.draft-answer-line\s*\{\s*border:\s*0;/);
});
