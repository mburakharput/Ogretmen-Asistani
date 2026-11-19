import assert from "node:assert/strict";
import test from "node:test";
import {createElement} from "react";
import {renderToStaticMarkup} from "react-dom/server";
import BulkTeaching from "./BulkTeaching";
import TeachingAreaGroups from "./TeachingAreaGroups";
import {officialGradeFiveOutcomes} from "./meb-2026-official-catalog";
const areas=[...new Set(officialGradeFiveOutcomes.map(outcome=>outcome.fieldSkill))];
const outcomes=areas.map(area=>officialGradeFiveOutcomes.find(outcome=>outcome.fieldSkill===area)!);
const children=(rows:typeof outcomes)=>createElement("ul",null,rows.map(row=>createElement("li",{key:row.code},row.code)));
test("theme renders all four official learning areas, initially closed, with each output exactly once",()=>{
 const before=JSON.stringify(outcomes);
 const props={outcomes,expanded:false,editing:"",doneCodes:[outcomes[0].code],children};
 const html=renderToStaticMarkup(createElement(TeachingAreaGroups,props));
 assert.equal(areas.length,4);for(const area of areas)assert.ok(html.includes(area));
 for(const outcome of outcomes)assert.equal(html.split(`<li>${outcome.code}</li>`).length-1,1);
 assert.equal((html.match(/<details/g)??[]).length,4);assert.equal((html.match(/open=""/g)??[]).length,0);assert.ok(html.includes("1 çıktı · 1 işlendi"));assert.equal(JSON.stringify(outcomes),before);
});
test("editing opens only its area and filtering opens all matching areas without empty groups",()=>{
 const editingProps={outcomes,expanded:false,editing:outcomes[1].code,doneCodes:[],children};
 const html=renderToStaticMarkup(createElement(TeachingAreaGroups,editingProps));assert.equal((html.match(/open=""/g)??[]).length,1);
 const filteredProps={outcomes:outcomes.slice(0,2),expanded:true,editing:"",doneCodes:[],children};
 const filtered=renderToStaticMarkup(createElement(TeachingAreaGroups,filteredProps));assert.equal((filtered.match(/<details/g)??[]).length,2);assert.equal((filtered.match(/open=""/g)??[]).length,2);
});

test("bulk screen starts without selecting or saving anything and blocks missing class data",()=>{
 let saves=0;
 const html=renderToStaticMarkup(createElement(BulkTeaching,{codes:outcomes.map(outcome=>outcome.code),plan:null,year:"2026–2027",records:null,disabled:false,initialComparisonDate:"2026-10-10",onSave:async()=>{saves++;return true;}}));
 assert.ok(html.includes("Şube kayıtları yüklenmeden toplu kayıt yapılamaz."));assert.ok(html.includes("0 plan önerisi · 0 seçildi"));assert.ok(!html.includes("checked="));assert.equal(saves,0);assert.ok(!html.includes("çıktıyı işlendi olarak kaydet"));
});
