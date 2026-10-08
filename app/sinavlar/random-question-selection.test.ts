import assert from "node:assert/strict";
import test from "node:test";
import type { Question, Scenario } from "./model";
import { randomScenarioQuestions } from "./random-question-selection";
const base: Question = {id:"text",subject:"Türkçe",grade:5,program:"2026–2027",outcome:"A",text:"Cevabı yazınız.",answer:"kitap",rubric:"10 puan",points:10,source:"test",approved:true};
const puzzle: Question = {...base,id:"puzzle",layout:{kind:"puzzle-crossword",prompt:"Bulmacayı tamamlayınız.",entries:[],imageLayout:"auto",puzzle:[{clue:"Okuma eseri",answer:"kitap",revealed:[]},{clue:"Yazı aracı",answer:"kalem",revealed:[]}]}};
const scenario: Scenario = {id:"s",title:"test",source:"test",subject:"Türkçe",grade:5,program:base.program,requirements:[{outcome:"A",count:2},{outcome:"B",count:1}]};
test("random selection preserves counts and never duplicates or changes the pool",()=>{
  const pool=[base,puzzle,{...base,id:"b",outcome:"B"},{...base,id:"c",outcome:"C"}];
  const before=JSON.stringify(pool);
  const chosen=randomScenarioQuestions(pool,scenario,()=>0);
  assert.equal(chosen.filter(q=>q.outcome==="A").length,2);
  assert.equal(chosen.filter(q=>q.outcome==="B").length,1);
  assert.equal(new Set(chosen.map(q=>q.id)).size,3);
  assert.equal(JSON.stringify(pool),before);
});
test("crossword hint variant reveals exactly one letter",()=>{
  const chosen=randomScenarioQuestions([puzzle],{...scenario,requirements:[{outcome:"A",count:1}]},()=>0)[0];
  assert.deepEqual(chosen.layout?.puzzle?.map(e=>e.revealed),[[1],[]]);
});
