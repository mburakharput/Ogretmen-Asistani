import assert from "node:assert/strict";
import test from "node:test";
import legacyProfiles from "./grade5-outcome-skills.json";
import officialCatalog from "./meb-2026-grade5-official-catalog.json";
import { officialGradeFiveOutcomes } from "./meb-2026-official-catalog";
import {
  teacherDesignedGradeFiveSkills as baseSkills,
  teacherDesignedGradeFiveTaskDesigns as baseTasks,
} from "./grade5-question-variety-catalog";
import { gradeFivePilotSkills, gradeFivePilotTaskDrafts, pilotLegacySkillRelations } from "./grade5-question-variety-pilot";
import {
  gradeFiveReadingProcessSkills as skills,
  gradeFiveReadingProcessTaskDrafts as tasks,
  readingProcessLegacySkillRelations as relations,
  readingProcessOutcomeCodes as codes,
  validateGradeFiveReadingProcessLayer,
} from "./grade5-question-variety-reading-process";
import {
  resolveSkillId,
  resolveSkillsForOutcome,
  resolveTaskTemplatesForOutcome,
  resolveTaskTemplatesForSkill,
} from "./grade5-question-skill-resolution";

const tasksFor = (skillId: string) => tasks.filter((item) => item.pilotSkillId === skillId);
const skillsFor = (code: string) => skills.filter((skill) => skill.outcomeCode === code);
const tokens = (text: string) => new Set(text.toLocaleLowerCase("tr-TR").split(/[^\p{L}\p{N}]+/u).filter((word) => word.length > 3));
const similarity = (a: string, b: string) => {
  const left = tokens(a);
  const right = tokens(b);
  const shared = [...left].filter((word) => right.has(word)).length;
  return shared / (new Set([...left, ...right]).size || 1);
};

test("layer is isolated to T.O.5.1–T.O.5.5 and passes its own integrity validation", () => {
  assert.deepEqual(validateGradeFiveReadingProcessLayer(), []);
  assert.deepEqual([...new Set(skills.map((skill) => skill.outcomeCode))].sort(), [...codes].sort());
  assert.deepEqual([...new Set(tasks.map((item) => item.outcomeCode))].sort(), [...codes].sort());
  assert.ok(tasks.every((item) => item.templateStatus === "generator-template"));
  assert.ok(skills.every((skill) => skill.taskIds.length >= 5));
});

test("official component counts are respected and every component is covered", () => {
  const expected: Record<string, number> = { "T.O.5.1": 2, "T.O.5.2": 0, "T.O.5.3": 2, "T.O.5.4": 3, "T.O.5.5": 3 };
  for (const code of codes) {
    const outcome = officialGradeFiveOutcomes.find((item) => item.code === code)!;
    assert.equal(outcome.processComponents.length, expected[code], code);
    const covered = new Set(skillsFor(code).flatMap((skill) => skill.sourceProcessComponentIds));
    for (const component of outcome.processComponents) assert.ok(covered.has(component.id), component.id);
    assert.ok(covered.size === outcome.processComponents.length, code);
  }
  assert.ok(skillsFor("T.O.5.2").every((skill) => skill.assessmentAnchor === "learning-outcome" && skill.sourceProcessComponentIds.length === 0));
  assert.ok(skills.filter((skill) => skill.outcomeCode !== "T.O.5.2").every((skill) => skill.assessmentAnchor === "process-component"));
});

test("multi-behavior components are split into independent skills, not one skill per component", () => {
  const perComponent = (id: string) => skills.filter((skill) => skill.sourceProcessComponentIds.includes(id)).length;
  assert.equal(perComponent("T.O.5.1/a"), 3);
  assert.equal(perComponent("T.O.5.1/b"), 2);
  assert.equal(perComponent("T.O.5.3/a"), 2);
  assert.equal(perComponent("T.O.5.3/b"), 3);
  assert.equal(perComponent("T.O.5.4/a"), 2);
  assert.equal(perComponent("T.O.5.4/b"), 2);
  assert.equal(perComponent("T.O.5.4/c"), 1);
  assert.equal(perComponent("T.O.5.5/a"), 2);
  assert.equal(perComponent("T.O.5.5/b"), 2);
  assert.equal(perComponent("T.O.5.5/c"), 3);
  assert.equal(skillsFor("T.O.5.2").length, 6);
  assert.equal(new Set(skills.map((skill) => skill.measurableBehavior)).size, skills.length);
});

test("each skill has at least five genuinely different templates, not only reworded stems", () => {
  for (const skill of skills) {
    const items = tasksFor(skill.id);
    assert.ok(items.length >= 5, skill.id);
    assert.equal(new Set(items.map((item) => item.material.kind)).size, items.length, skill.id);
    assert.equal(new Set(items.map((item) => item.mentalOperation)).size, items.length, skill.id);
    assert.equal(new Set(items.map((item) => item.expectedStudentBehavior)).size, items.length, skill.id);
    assert.equal(new Set(items.map((item) => item.evaluationEvidence[0])).size, items.length, skill.id);
    assert.ok(new Set(items.map((item) => [...item.responseFormatIds].sort().join("+"))).size >= (skill.outcomeCode === "T.O.5.2" ? 1 : 3), skill.id + ": cevap biçimi kombinasyonları yeterince farklı değil.");
    for (let i = 0; i < items.length; i += 1) {
      for (let j = i + 1; j < items.length; j += 1) {
        assert.ok(similarity(items[i].instructionTemplate, items[j].instructionTemplate) < 0.6, items[i].id + " ~ " + items[j].id);
        assert.ok(similarity(items[i].material.specification, items[j].material.specification) < 0.6, "materyal " + items[i].id + " ~ " + items[j].id);
      }
    }
    for (const item of items) {
      assert.ok(item.material.specification.length > 25 && item.instructionTemplate.length > 40, item.id);
      assert.equal(item.scoringCriteria.reduce((sum, criterion) => sum + criterion.weight, 0), 100, item.id);
      assert.deepEqual(item.suitableExamTypes, ["written"], item.id);
    }
  }
});

test("answer formats are attached only to tasks where they fit, and each format changes the prompt, product, and rubric", () => {
  for (const item of tasks) {
    assert.ok(!item.responseFormatIds.includes("paragraph") && !item.responseFormatIds.includes("listening-based"), item.id);
    if (item.responseFormatIds.includes("text-rewrite")) assert.match(item.instructionTemplate, /yeniden yaz|düzelt|güncelle|değiştir|gözden geçir/u, item.id);
    if (item.responseFormatIds.includes("text-completion")) assert.match(item.instructionTemplate + item.material.specification, /boşluk|çatı|tamamla|yarım|devam|bölüm/u, item.id);
    if (item.responseFormatIds.includes("visual-annotation")) assert.match(item.instructionTemplate, /işaretle|yerleştir|şema|ağ|ölçek|görsel|planı|çubuk|sütun/u, item.id);
    if (item.responseFormatIds.includes("oral-performance")) assert.ok(item.outcomeCode === "T.O.5.2", item.id);
    const [first, second] = item.responseVariants;
    assert.notEqual(first.instruction, second?.instruction ?? "", item.id);
    assert.ok(item.responseVariants.every((variant) => variant.instruction.startsWith(item.instructionTemplate)), item.id);
    if (second) {
      assert.notEqual(first.expectedAnswer, second.expectedAnswer, item.id);
      assert.notEqual(first.answerArea.kind, second.answerArea.kind, item.id);
      assert.notEqual(first.scoringCriteria[1].criterion, second.scoringCriteria[1].criterion, item.id);
    }
  }
  const claim = tasks.find((item) => item.id.endsWith("claim-clue-knowledge"))!;
  const long = claim.responseVariants.find((variant) => variant.responseFormatId === "long-open")!;
  const evidence = claim.responseVariants.find((variant) => variant.responseFormatId === "evidence-justified")!;
  assert.ok(long.answerArea.minSentences! >= 4);
  assert.ok(evidence.answerArea.fields.some((field) => field.id === "evidence"));
  assert.notEqual(long.scoringCriteria[1].criterion, evidence.scoringCriteria[1].criterion);
});

test("T.O.5.2 uses observation, oral reading, recording, and process evaluation instead of ordinary paper questions", () => {
  const fluency = tasks.filter((item) => item.outcomeCode === "T.O.5.2");
  assert.equal(fluency.length, 30);
  for (const item of fluency) {
    assert.equal(item.ordinaryPaperQuestionEligible, false, item.id);
    assert.ok(["reading-aloud-station", "process-observation"].includes(item.evaluationEnvironment), item.id);
    assert.ok(item.responseFormatIds.every((id) => ["oral-performance", "process-log", "visual-annotation"].includes(id)), item.id);
    assert.ok(item.performanceCriteria!.length >= 1 && item.performanceCriteria!.length <= 3, item.id);
    assert.ok(["analytic-performance-rubric", "process-observation-checklist"].includes(item.scoringApproach), item.id);
    assert.ok(item.responseVariants.every((variant) => variant.scoringApproach === item.scoringApproach), item.id);
  }
  assert.ok(fluency.some((item) => item.evaluationEnvironment === "process-observation" && item.requiresMultipleApplications));
  assert.ok(skillsFor("T.O.5.2").some((skill) => /sessiz/u.test(skill.measurableBehavior)));
  assert.ok(skillsFor("T.O.5.2").some((skill) => /rubrik|ölçek/u.test(skill.measurableBehavior)));
  assert.ok(!fluency.some((item) => /\b\d+\s*(sözcük|kelime)\b/iu.test(item.instructionTemplate)), "Programda bulunmayan sayısal hız normu eklenmemeli.");
});

test("process-heavy skills in T.O.5.3 and T.O.5.5 use process evidence where a paper item cannot show the behavior", () => {
  const observedIds = tasks.filter((item) => item.evaluationEnvironment === "process-observation" && item.outcomeCode !== "T.O.5.2").map((item) => item.id);
  assert.ok(observedIds.some((id) => id.includes("T.O.5.3:choice-revision")));
  assert.ok(observedIds.some((id) => id.includes("T.O.5.5:source-check")));
  assert.ok(observedIds.some((id) => id.includes("T.O.5.5:assisted-check")));
  assert.ok(tasks.filter((item) => item.evaluationEnvironment === "process-observation").every((item) => !item.ordinaryPaperQuestionEligible));
  assert.ok(tasks.filter((item) => item.evaluationEnvironment === "written-task").every((item) => item.ordinaryPaperQuestionEligible));
});

test("DYS remains supporting-only and no ready questions or answer keys are produced", () => {
  assert.equal(officialCatalog.officialLayers.languageStructures.length, 17);
  assert.ok(officialCatalog.officialLayers.languageStructures.every((item) => !item.independentlyAssessed));
  assert.ok(tasks.every((item) => !item.supportingLanguageStructureIds?.length));
  assert.ok(tasks.every((item) => item.templateSlots.length >= 2 && item.templateSlots.every((slot) => /^\{.+\}$/u.test(slot))));
  assert.ok(tasks.every((item) => !("answerKey" in item) && !("questionText" in item)));
  for (const item of tasks.filter((entry) => entry.outcomeCode === "T.O.5.5")) {
    assert.ok(item.templateSlots.includes("{hedefSozVarligi}"), item.id);
    assert.ok(item.scoringCriteria.every((criterion) => !/ezber/iu.test(criterion.criterion)), item.id);
  }
});

test("official titles and component texts are unchanged and referenced rather than copied", () => {
  const expectedTitles: Record<string, string> = {
    "T.O.5.1": "Okumada materyal seçimini yönetebilme",
    "T.O.5.2": "Akıcı okuyabilme",
    "T.O.5.3": "Okumada strateji, yöntem ve teknik seçimlerini yönetebilme",
    "T.O.5.4": "Okuyacağı metnin içeriğine yönelik tahminde bulunabilme",
    "T.O.5.5": "Metinde geçen anlamını bilmediği söz varlığı unsurlarının anlamını tahmin edebilme",
  };
  for (const code of codes) {
    assert.equal(officialGradeFiveOutcomes.find((outcome) => outcome.code === code)?.title, expectedTitles[code]);
    assert.ok(officialGradeFiveOutcomes.find((outcome) => outcome.code === code)?.gradeSpecificExplanation !== undefined || ["T.O.5.1", "T.O.5.4"].includes(code), code);
  }
  assert.equal(officialCatalog.officialLayers.outcomes.length, 80);
});

test("existing 195/975, 26/130, and 62 legacy identities are preserved", () => {
  assert.equal(baseSkills.length, 195);
  assert.equal(baseTasks.length, 975);
  assert.equal(gradeFivePilotSkills.length, 26);
  assert.equal(gradeFivePilotTaskDrafts.length, 130);
  assert.equal(new Set(legacyProfiles.flatMap((entry) => entry.skills.map((skill) => skill.id))).size, 62);
  assert.ok(skills.every((skill) => !baseSkills.some((base) => base.id === skill.id) && !gradeFivePilotSkills.some((pilot) => pilot.id === skill.id)));
  assert.ok(tasks.every((item) => !baseTasks.some((base) => base.id === item.id) && !gradeFivePilotTaskDrafts.some((pilot) => pilot.id === item.id)));
});

test("legacy and base relations are explicit, symmetrical, and resolve each identity exactly once", () => {
  const legacyIds = new Set(legacyProfiles.flatMap((entry) => entry.skills.map((skill) => skill.id)));
  const sourceIds = new Set([...legacyIds, ...baseSkills.map((skill) => skill.id)]);
  assert.equal(new Set(relations.map((relation) => relation.legacySkillId)).size, relations.length);
  assert.ok(relations.every((relation) => !pilotLegacySkillRelations.some((other) => other.legacySkillId === relation.legacySkillId)));
  for (const relation of relations) {
    assert.ok(sourceIds.has(relation.legacySkillId), relation.legacySkillId);
    for (const id of relation.pilotSkillIds) {
      const skill = skills.find((entry) => entry.id === id)!;
      assert.ok(skill, id);
      assert.ok([...skill.legacySkillIds, ...skill.priorVarietySkillIds].includes(relation.legacySkillId), relation.legacySkillId + " -> " + id);
    }
  }
  for (const skill of skills) {
    for (const oldId of [...skill.legacySkillIds, ...skill.priorVarietySkillIds]) {
      assert.ok(relations.some((relation) => relation.legacySkillId === oldId && relation.pilotSkillIds.includes(skill.id)), oldId + " -> " + skill.id);
    }
  }
  for (const code of codes) {
    for (const base of baseSkills.filter((skill) => skill.outcomeCode === code)) {
      const result = resolveSkillId(base.id);
      assert.equal(result.layer, "pilot", base.id);
      assert.ok(["equivalent", "refined-into"].includes(result.relation!), base.id);
      assert.equal(new Set(result.selectedSkills.map((skill) => skill.id)).size, result.selectedSkills.length, base.id);
      assert.ok(result.selectedSkills.every((skill) => skill.outcomeCode === code), base.id);
      assert.equal(resolveTaskTemplatesForSkill(base.id).length, result.selectedSkills.length * 5, base.id);
    }
    for (const legacy of legacyProfiles.find((entry) => entry.outcomeCode === code)!.skills) {
      const relation = relations.find((entry) => entry.legacySkillId === legacy.id)!;
      const result = resolveSkillId(legacy.id);
      assert.deepEqual(result.relatedPilotSkillIds, relation.pilotSkillIds, legacy.id);
      if (relation.relation === "subset-of") {
        assert.equal(result.layer, "legacy", legacy.id);
        assert.deepEqual(result.selectedSkills.map((skill) => skill.id), [legacy.id], legacy.id);
        assert.ok(resolveTaskTemplatesForSkill(legacy.id).every((item) => item.layer === "pilot" && item.scopeRelation === "subset-of" && item.scopeConstraint === legacy.measurableBehavior), legacy.id);
      } else {
        assert.equal(result.layer, "pilot", legacy.id);
      }
    }
  }
});

test("new reviewed reading layer takes precedence while historical pilot identity remains addressable", () => {
  for (const code of codes.filter(code => code !== "T.O.5.2")) {
    const result = resolveSkillsForOutcome(code);
    assert.equal(result.layer, "pilot", code);
    assert.ok(result.selectedSkills.length > 0, code);
    assert.ok(result.selectedSkills.every(skill => skill.id.startsWith("reviewed-reading-skill:") && skill.outcomeCode === code), code);
    assert.deepEqual(result.suppressedBaseSkillIds, baseSkills.filter(skill => skill.outcomeCode === code).map(skill => skill.id), code);
    const templates = resolveTaskTemplatesForOutcome(code);
    assert.ok(templates.length > 0, code);
    assert.ok(templates.every(item => item.layer === "pilot" && item.template.id.startsWith("reviewed-reading:") && item.template.outcomeCode === code), code);
    assert.equal(new Set(templates.map(item => item.template.id)).size, templates.length, code);
    for (const historical of skillsFor(code)) {
      const resolved = resolveSkillId(historical.id);
      assert.equal(resolved.selectedSkills[0]?.id, historical.id, historical.id);
      assert.equal(resolveTaskTemplatesForSkill(historical.id).length, tasksFor(historical.id).length, historical.id);
    }
  }
  assert.ok(resolveTaskTemplatesForOutcome("T.O.5.2").some(item => !item.template.ordinaryPaperQuestionEligible));
});

