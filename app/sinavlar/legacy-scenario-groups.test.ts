import test from "node:test";
import assert from "node:assert/strict";
import {legacyScenarioGroups} from "./legacy-scenario-groups";
import type {Scenario} from "./model";
const base:Scenario={id:"meb-2026-2027-turkce-6-1-2-3",title:"Senaryo 3",grade:6,subject:"Türkçe",program:"2026–2027",source:"MEB",requirements:[{outcome:"T.6.3.1",count:2}]};
test("existing scenarios are grouped without altering identifiers or saved data",()=>{
 const records=[base,{...base,id:"manual"},{...base,grade:7,id:"meb-2026-2027-turkce-7-1-1-1"}];const before=JSON.stringify(records);
 const result=legacyScenarioGroups(records,6);assert.equal(result.grouped.length,1);assert.equal(result.grouped[0].term,1);assert.equal(result.grouped[0].examNumber,2);assert.equal(result.grouped[0].id,base.id);assert.deepEqual(result.grouped[0].requirements,base.requirements);assert.deepEqual(result.ungrouped,[records[1]]);assert.equal(JSON.stringify(records),before);
});
test("explicit metadata wins and ambiguous older records remain visible outside exam groups",()=>{
 const explicit={...base,id:"manual",term:2,examNumber:1};assert.equal(legacyScenarioGroups([explicit],6).grouped[0].term,2);
 const bad=[{...base,id:"meb-2026-2027-turkce-8-1-1-1"},{...base,program:"Eski program"}];assert.equal(legacyScenarioGroups(bad,6).ungrouped.length,2);
});
