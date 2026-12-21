"use strict";
const {test} = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const {pathToFileURL} = require("node:url");
const helper = pathToFileURL(path.resolve(__dirname,"question-stem-session.ts")).href;
const baseline = Object.freeze({question:"Ziya Paşa ne yaptı?",answer:"Fidan diktirdi",evidence:"Fidan diktirdi.",text:"Ziya Paşa Adana'da fidan diktirdi.",grade:5});
const props = ["question","answer","evidence","text","grade"];
test("every review input change invalidates the previous session",async()=>{
  const {questionStemSessionKey:key}=await import(helper);
  const original=key(baseline);
  for(const property of props){
    const changed={...baseline,[property]:property==="grade"?6:baseline[property]+" (changed)"};
    assert.notEqual(key(changed),original,`${property} must invalidate the review session`);
    assert.equal(key(changed),key({...changed}),"same input has stable session identity");
  }
});
test("React review component remounts the session and invalidates stale async replies",()=>{
  const source=fs.readFileSync(path.resolve(__dirname,"QuestionStemAssistant.tsx"),"utf8");
  assert.match(source,/questionStemSessionKey\(\{question,answer,evidence,text,grade\}\)/);
  assert.match(source,/<QuestionStemAssistantSession key=\{sessionKey\}/);
  assert.match(source,/useEffect\(\(\)=>\(\)=>\{requestToken\.current\+\+;\},\[\]\)/);
  assert.match(source,/if\(requestToken\.current!==token\)return/);
});
