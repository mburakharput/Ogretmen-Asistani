import assert from "node:assert/strict";
import test from "node:test";
import {createElement} from "react";
import {renderToStaticMarkup} from "react-dom/server";
import ScenarioExamGroups,{groupScenarioExams} from "./ScenarioExamGroups";
import {addScenario,emptyScenarioCatalog,type ScenarioDraft} from "./meb-scenario-catalog-model";
const draft:ScenarioDraft={id:"a",year:"2026–2027",grade:5,subject:"Türkçe",term:1,examNumber:2,title:"İkinci sınav",sourceUrl:"https://odsgm.meb.gov.tr/x",sourceDocument:"Deneme",origin:"manual",requirements:[{outcome:"T.O.5.8",count:2}],scopeItems:[],restrictions:""};
const records=[draft,{...draft,id:"b",examNumber:1},{...draft,id:"c",term:2,examNumber:1},{...draft,id:"d",year:"2025–2026",examNumber:4},{...draft,id:"e",year:"2026-2027",examNumber:1}].map(row=>addScenario(emptyScenarioCatalog(),row,"2026-10-10T12:00:00Z").records[0]);
test("exam grouping separates years and terms, normalizes year spelling and preserves all records",()=>{
 const before=JSON.stringify(records),groups=groupScenarioExams(records);
 assert.equal(groups.length,3);assert.deepEqual(groups[0].exams.map(exam=>[exam.number,exam.records.map(record=>record.id)]),[[1,["b","e"]],[2,["a"]]]);
 assert.deepEqual(groups[1].exams.map(exam=>exam.records.map(record=>record.id)),[["c"],[]]);
 assert.deepEqual(groups[2].exams.map(exam=>exam.number),[1,2,4]);assert.equal(JSON.stringify(records),before);
 assert.equal(groups[0].exams[1].records[0],records[0]);
});
test("screen shows period and exam buttons and only selected exam cards",()=>{
 const props={records,children:(record:{id:string})=>createElement("li",{key:record.id},record.id)};
 const html=renderToStaticMarkup(createElement(ScenarioExamGroups,props));
 assert.ok(html.includes("1. Sınav"));assert.ok(html.includes("2. Sınav"));assert.ok(html.includes("2. Dönem"));assert.ok(html.includes('aria-pressed="true"'));
 for(const id of ["b","e"])assert.equal(html.split(`<li>${id}</li>`).length-1,1);
 for(const id of ["a","c","d"])assert.ok(!html.includes(`<li>${id}</li>`));
});
