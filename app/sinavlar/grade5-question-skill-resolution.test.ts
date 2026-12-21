import assert from "node:assert/strict";
import test from "node:test";
import legacyProfiles from "./grade5-outcome-skills.json";
import {
  teacherDesignedGradeFiveSkills as baseSkills,
  teacherDesignedGradeFiveTaskDesigns as baseTasks,
} from "./grade5-question-variety-catalog";
import {
  gradeFivePilotSkills,
  gradeFivePilotTaskDrafts,
  pilotLegacySkillRelations as pilotBatchRelations,
} from "./grade5-question-variety-pilot";
import { readingProcessLegacySkillRelations, gradeFiveReadingProcessSkills, gradeFiveReadingProcessTaskDrafts } from "./grade5-question-variety-reading-process";
import { reviewedReadingSkills, reviewedReadingTasks } from "./reviewed-reading-catalog";
import {
  resolveSkillId,
  resolveSkillsForOutcome,
  resolveTaskTemplatesForOutcome,
  resolveTaskTemplatesForSkill,
} from "./grade5-question-skill-resolution";

const pilotLegacySkillRelations = [...pilotBatchRelations, ...readingProcessLegacySkillRelations];

test("reviewed reading blueprints replace legacy outcome selection without duplicates", () => {
  for (const code of ["T.O.5.1", "T.O.5.6", "T.O.5.8", "T.O.5.20"]) {
    const result = resolveSkillsForOutcome(code);
    assert.equal(result.layer, "pilot", code);
    assert.deepEqual(result.selectedSkills.map(skill => skill.id), reviewedReadingSkills.filter(skill => skill.outcomeCode === code).map(skill => skill.id), code);
    assert.deepEqual(result.suppressedBaseSkillIds, baseSkills.filter(skill => skill.outcomeCode === code).map(skill => skill.id), code);
    const templates = resolveTaskTemplatesForOutcome(code);
    assert.deepEqual(templates.map(item => item.template.id), reviewedReadingTasks.filter(task => task.outcomeCode === code).map(task => task.id), code);
    assert.equal(new Set(templates.map(item => item.template.id)).size, templates.length, code);
  }
});

test("non-reading pilot skills and performance-only reading retain their original templates", () => {
  for (const code of ["T.O.5.2", "T.Y.5.13", "T.K.5.8"]) {
    const resolved = resolveSkillsForOutcome(code);
    const pilots = [...gradeFivePilotSkills, ...gradeFiveReadingProcessSkills].filter(skill => skill.outcomeCode === code);
    assert.equal(resolved.layer, "pilot", code);
    assert.deepEqual(resolved.selectedSkills.map(skill => skill.id), pilots.map(skill => skill.id), code);
    assert.equal(resolveTaskTemplatesForOutcome(code).length, [...gradeFivePilotTaskDrafts, ...gradeFiveReadingProcessTaskDrafts].filter(task => task.outcomeCode === code).length, code);
  }
});

test("outcomes without a detailed layer fall back to base skills and tasks", () => {
  const code = "T.D.5.1";
  const result = resolveSkillsForOutcome(code);
  assert.equal(result.layer, "base");
  assert.equal(result.reason, "base-fallback");
  assert.equal(result.selectedSkills.length, baseSkills.filter(skill => skill.outcomeCode === code).length);
  const templates = resolveTaskTemplatesForOutcome(code);
  assert.equal(templates.length, baseTasks.filter(task => task.outcomeCode === code).length);
  assert.ok(templates.every(item => item.layer === "base"));
});

test("equivalent and refined base/legacy IDs resolve to pilot leaves exactly once", () => {
  const exact = resolveSkillId("T.O.5.20.homonym");
  assert.equal(exact.layer, "pilot");
  assert.equal(exact.relation, "equivalent");
  assert.deepEqual(exact.selectedSkills.map((skill) => skill.id), ["pilot:T.O.5.20:homonym"]);
  assert.equal(resolveTaskTemplatesForSkill("T.O.5.20.homonym").length, 5);

  const refinedLegacy = resolveSkillId("T.O.5.20.synonym-antonym");
  assert.equal(refinedLegacy.layer, "pilot");
  assert.equal(refinedLegacy.relation, "refined-into");
  assert.equal(refinedLegacy.selectedSkills.length, 2);
  assert.equal(resolveTaskTemplatesForSkill("T.O.5.20.synonym-antonym").length, 10);

  const refinedBase = resolveSkillId("teacher-skill:T.O.5.8/b");
  assert.equal(refinedBase.layer, "pilot");
  assert.equal(refinedBase.relation, "refined-into");
  assert.equal(refinedBase.selectedSkills.length, 4);
  assert.equal(resolveTaskTemplatesForSkill("teacher-skill:T.O.5.8/b").length, 20);
});

test("subset-of legacy IDs preserve their narrower identity and do not widen silently", () => {
  for (const id of ["T.O.5.8.local-evidence", "T.Y.5.13.clear-sentence"]) {
    const result = resolveSkillId(id);
    assert.equal(result.layer, "legacy", id);
    assert.equal(result.reason, "legacy-scope-preserved", id);
    assert.equal(result.relation, "subset-of", id);
    assert.deepEqual(result.selectedSkills.map((skill) => skill.id), [id]);
    assert.ok(result.relatedPilotSkillIds.length > 0, id);
    const templates = resolveTaskTemplatesForSkill(id);
    assert.equal(templates.length, 5, id);
    assert.ok(templates.every((item) => item.layer === "pilot" && item.requestedSkillId === id && item.scopeRelation === "subset-of" && item.scopeConstraint), id);
  }
});

test("all 62 legacy identities remain resolvable and unrelated ones fall back unchanged", () => {
  const legacyIds = legacyProfiles.flatMap((profile) => profile.skills.map((skill) => skill.id));
  assert.equal(new Set(legacyIds).size, 62);
  for (const id of legacyIds) {
    const result = resolveSkillId(id);
    assert.notEqual(result.layer, "none", id);
    assert.equal(result.requestedId, id);
    const knownRelation = pilotLegacySkillRelations.find((relation) => relation.legacySkillId === id);
    if (knownRelation) assert.deepEqual(result.relatedPilotSkillIds, knownRelation.pilotSkillIds, id);
    else assert.deepEqual(result.selectedSkills.map((skill) => skill.id), [id], id);
  }
  for (const skill of gradeFivePilotSkills) {
    assert.equal(resolveSkillId(skill.id).selectedSkills[0]?.id, skill.id);
  }
  assert.equal(gradeFivePilotTaskDrafts.length, 130);
  assert.equal(baseTasks.length, 975);
});