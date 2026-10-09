import assert from "node:assert/strict";
import test from "node:test";
import legacyProfiles from "./grade5-outcome-skills.json";
import officialCatalog from "./meb-2026-grade5-official-catalog.json";
import {
  officialGradeFiveOutcomes,
} from "./meb-2026-official-catalog";
import {
  teacherDesignedGradeFiveSkills as baseSkills,
  teacherDesignedGradeFiveTaskDesigns as baseTasks,
} from "./grade5-question-variety-catalog";
import {
  gradeFivePilotOutcomeReferences,
  gradeFivePilotSkills,
  gradeFivePilotTaskDrafts,
  pilotLegacySkillRelations,
  validateGradeFivePilot,
} from "./grade5-question-variety-pilot";

const pilotCodes = ["T.O.5.8", "T.O.5.20", "T.Y.5.13", "T.K.5.8"];
const tasksFor = (skillId: string) => gradeFivePilotTaskDrafts.filter((task) => task.pilotSkillId === skillId);

test("pilot is isolated to the four outputs and leaves all 975 base templates intact", () => {
  assert.equal(baseSkills.length, 195);
  assert.equal(baseTasks.length, 975);
  assert.deepEqual([...new Set(gradeFivePilotSkills.map((skill) => skill.outcomeCode))].sort(), [...pilotCodes].sort());
  assert.deepEqual([...new Set(gradeFivePilotTaskDrafts.map((task) => task.outcomeCode))].sort(), [...pilotCodes].sort());
  assert.equal(gradeFivePilotSkills.length, 26);
  assert.equal(gradeFivePilotTaskDrafts.length, 130);
  assert.ok(gradeFivePilotTaskDrafts.every((task) => task.templateStatus === "generator-template"));
  assert.deepEqual(validateGradeFivePilot(), []);
});

test("pilot skills split multi-behavior components and preserve componentless outcome anchoring", () => {
  const counts = Object.fromEntries(pilotCodes.map((code) => [code, gradeFivePilotSkills.filter((skill) => skill.outcomeCode === code).length]));
  assert.deepEqual(counts, { "T.O.5.8": 5, "T.O.5.20": 9, "T.Y.5.13": 7, "T.K.5.8": 5 });
  for (const skill of gradeFivePilotSkills) {
    const officialOutcome = officialGradeFiveOutcomes.find((outcome) => outcome.code === skill.outcomeCode)!;
    if (skill.outcomeCode === "T.K.5.8") {
      assert.equal(officialOutcome.processComponents.length, 0);
      assert.equal(skill.assessmentAnchor, "learning-outcome");
      assert.deepEqual(skill.sourceProcessComponentIds, []);
    } else {
      assert.equal(skill.assessmentAnchor, "process-component");
      assert.ok(skill.sourceProcessComponentIds.length);
      assert.ok(skill.sourceProcessComponentIds.every((id) => officialOutcome.processComponents.some((component) => component.id === id)));
    }
  }
  assert.equal(gradeFivePilotSkills.filter((skill) => skill.outcomeCode === "T.O.5.8" && skill.sourceProcessComponentIds.includes("T.O.5.8/b")).length, 4);
  assert.equal(gradeFivePilotSkills.filter((skill) => skill.outcomeCode === "T.O.5.20" && skill.sourceProcessComponentIds.includes("T.O.5.20/b")).length, 8);
  assert.equal(gradeFivePilotSkills.filter((skill) => skill.outcomeCode === "T.Y.5.13" && skill.sourceProcessComponentIds.includes("T.Y.5.13/b")).length, 6);
});

test("each pilot skill has five distinct, directly targeted generator templates", () => {
  for (const skill of gradeFivePilotSkills) {
    const tasks = tasksFor(skill.id);
    assert.equal(tasks.length, 5, skill.id);
    assert.equal(new Set(tasks.map((task) => task.material.kind)).size, 5, skill.id);
    assert.equal(new Set(tasks.map((task) => task.mentalOperation)).size, 5, skill.id);
    assert.equal(new Set(tasks.map((task) => task.instructionTemplate)).size, 5, skill.id);
    assert.equal(new Set(tasks.map((task) => task.expectedStudentBehavior)).size, 5, skill.id);
    assert.equal(new Set(tasks.map((task) => task.evaluationEvidence.at(-1))).size, 5, skill.id);
    for (const task of tasks) {
      assert.ok(task.instructionTemplate.trim().length > 30, task.id);
      assert.ok(task.expectedStudentBehavior.includes(skill.assessedScope) === false, task.id);
      assert.ok(task.evaluationEvidence.length >= 2, task.id);
      assert.equal(task.scoringCriteria.reduce((sum, criterion) => sum + criterion.weight, 0), 100, task.id);
      assert.ok(task.templateSlots.length >= 2, task.id);
      assert.ok(!task.instructionTemplate.includes("Ölçülen öğretmen tasarımı davranışı:"), task.id);
    }
  }
});

test("answer-format variants adapt the prompt, expected product, rubric, and answer area", () => {
  const synonymSkill = gradeFivePilotSkills.find((skill) => skill.id === "pilot:T.O.5.20:synonym-near")!;
  const task = tasksFor(synonymSkill.id).find((item) => item.id.endsWith("synonym-context-pair"))!;
  const short = task.responseVariants.find((variant) => variant.responseFormatId === "text-rewrite")!;
  const evidence = task.responseVariants.find((variant) => variant.responseFormatId === "evidence-justified")!;
  assert.notEqual(short.instruction, evidence.instruction);
  assert.notEqual(short.expectedAnswer, evidence.expectedAnswer);
  assert.notEqual(short.answerArea.kind, evidence.answerArea.kind);
  assert.notEqual(short.scoringCriteria[1].criterion, evidence.scoringCriteria[1].criterion);
  assert.ok(evidence.answerArea.fields.some((field) => field.id === "evidence"));
});

test("T.K.5.8 tasks use task-specific production/interaction modes and selective voice criteria", () => {
  const voiceSkills = gradeFivePilotSkills.filter((skill) => skill.outcomeCode === "T.K.5.8");
  const criteriaBySkill: Record<string, string[]> = {
    "pilot:T.K.5.8:breath": ["nefes"],
    "pilot:T.K.5.8:articulation": ["boğum"],
    "pilot:T.K.5.8:pronunciation": ["telaffuz", "sesletim"],
    "pilot:T.K.5.8:volume": ["ses şiddeti", "duyulabilir"],
    "pilot:T.K.5.8:pausing-intonation": ["durak", "tonlama", "vurgu"],
  };
  for (const skill of voiceSkills) {
    const tasks = tasksFor(skill.id);
    for (const task of tasks) {
      assert.equal(task.ordinaryPaperQuestionEligible, false, task.id);
      assert.ok(task.speechModes?.length, task.id);
      assert.ok(task.performanceCriteria?.length, task.id);
      assert.ok(task.performanceCriteria?.some((criterion) => criteriaBySkill[skill.id].some((word) => criterion.toLocaleLowerCase("tr-TR").includes(word))), task.id);
      assert.ok(task.performanceCriteria!.length < 6, task.id);
    }
  }
  const interactionTasks = gradeFivePilotTaskDrafts.filter((task) => task.outcomeCode === "T.K.5.8" && task.speechModes?.includes("oral-interaction"));
  const productionTasks = gradeFivePilotTaskDrafts.filter((task) => task.outcomeCode === "T.K.5.8" && task.speechModes?.includes("oral-production"));
  assert.ok(interactionTasks.length > 0);
  assert.ok(productionTasks.length > interactionTasks.length);
  assert.ok(interactionTasks.every((task) => /eş|dinleyici|etkileşim|diyalog|eşiniz/iu.test(task.description + " " + task.instructionTemplate)));
});

test("legacy IDs resolve through explicit equivalent/refinement links without deleting old records", () => {
  const legacyIds = new Set(legacyProfiles.flatMap((entry) => entry.skills.map((skill) => skill.id)));
  const sourceIds = new Set([...legacyIds, ...baseSkills.map((skill) => skill.id)]);
  for (const relation of pilotLegacySkillRelations) {
    assert.ok(sourceIds.has(relation.legacySkillId), relation.legacySkillId);
    assert.ok(relation.pilotSkillIds.every((id) => gradeFivePilotSkills.some((skill) => skill.id === id)), relation.legacySkillId);
    assert.ok(["equivalent", "subset-of", "refined-into"].includes(relation.relation));
  }
  for (const skill of gradeFivePilotSkills) {
    for (const oldId of [...skill.legacySkillIds, ...skill.priorVarietySkillIds]) {
      assert.ok(sourceIds.has(oldId), oldId);
      assert.ok(pilotLegacySkillRelations.some((relation) => relation.legacySkillId === oldId && relation.pilotSkillIds.includes(skill.id)), oldId + " -> " + skill.id);
    }
  }
  assert.equal(legacyIds.size, 62);
});

test("DYS stays a supporting layer and the T.K.5.8 PDF title discrepancy is visible, not silently rewritten", () => {
  assert.equal(officialCatalog.officialLayers.languageStructures.length, 17);
  assert.ok(officialCatalog.officialLayers.languageStructures.every((item) => !item.independentlyAssessed));
  assert.ok(gradeFivePilotSkills.every((skill) => !skill.outcomeCode.startsWith("DYS.")));
  assert.ok(gradeFivePilotTaskDrafts.every((task) => !task.outcomeCode.startsWith("DYS.")));
  const voiceReference = gradeFivePilotOutcomeReferences.find((reference) => reference.outcomeCode === "T.K.5.8")!;
  assert.equal(voiceReference.pdfPage, 47);
  assert.equal(voiceReference.officialTitle, "Konuşmasında sesini uygun şekilde kullanabilme");
  assert.equal(voiceReference.catalogTranscriptionNeedsCorrection, false);
  assert.equal(voiceReference.catalogTitle, voiceReference.officialTitle);
});