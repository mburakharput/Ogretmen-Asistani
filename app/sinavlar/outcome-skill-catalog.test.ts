import assert from "node:assert/strict";
import test from "node:test";
import catalog from "./meb-turkce-katalog.json";
import {outcomeSkillCatalog,outcomeSkillsFor,questionTypesForSkill,officialReferenceFor} from "./outcome-skill-catalog";

test("all registered grade 5 outcomes have sourced classifications",()=>{
  for(const outcome of catalog.outcomes.filter(o=>o.grade===5)) {
    assert.ok(outcomeSkillsFor(outcome.code).length>=2,outcome.code);
    const source=officialReferenceFor(outcome.code);
    assert.ok(source?.sourceUrl.startsWith("https://tymm.meb.gov.tr/"),outcome.code);
    assert.ok(source && source.sourcePage>=38 && source.sourcePage<=56);
  }
});
test("skill ids are unique and all suggestions resolve to question types",()=>{
  assert.equal(new Set(outcomeSkillCatalog.map(s=>s.id)).size,outcomeSkillCatalog.length);
  for(const skill of outcomeSkillCatalog) {
    assert.equal(skill.status,"teacher-draft");
    assert.equal(questionTypesForSkill(skill.id).length,skill.questionTypeIds.length,skill.id);
    assert.ok(skill.sourceTemplateExamples.every(example=>example.trim().length>0));
  }
});
test("existing surface ids and performance restrictions are preserved",()=>{
  assert.deepEqual(outcomeSkillsFor("T.O.5.6").map(s=>s.id),["T.O.5.6.explicit-detail","T.O.5.6.event-sequence","T.O.5.6.problem-solution"]);
  for(const skill of outcomeSkillsFor("T.O.5.2")) assert.ok(questionTypesForSkill(skill.id).every(type=>type.assessmentMode==="performance"));
  assert.ok(outcomeSkillsFor("T.O.5.5").find(s=>s.id.endsWith("context"))?.suitableTextFeatures.some(s=>s.includes("bağlam")));
  assert.deepEqual(outcomeSkillsFor("T.O.6.6"),[]);
});
