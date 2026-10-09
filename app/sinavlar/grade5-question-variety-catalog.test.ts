import assert from "node:assert/strict";
import test from "node:test";
import legacySkills from "./grade5-outcome-skills.json";
import { outcomeSkillCatalog } from "./outcome-skill-catalog";
import {
  officialGradeFiveOutcomes,
  officialGradeFiveProcessComponents,
} from "./meb-2026-official-catalog";
import {
  gradeFiveQuestionVarietyCatalog,
  gradeFiveQuestionVarietyCoverage,
  responseFormats,
  teacherDesignedGradeFiveSkills,
  teacherDesignedGradeFiveTaskDesigns,
  validateDistinctTaskVariety,
  validateGradeFiveQuestionVarietyCatalog,
} from "./grade5-question-variety-catalog";

const designsFor = (skillId: string) => teacherDesignedGradeFiveTaskDesigns.filter((design) => design.skillId === skillId);

test("teacher-designed skills cover all 80 outcomes and all official process components", () => {
  assert.equal(gradeFiveQuestionVarietyCatalog.layer, "teacher-designed");
  assert.equal(gradeFiveQuestionVarietyCatalog.officialOutcomeCount, 80);
  assert.equal(gradeFiveQuestionVarietyCatalog.officialProcessComponentCount, 186);
  assert.equal(teacherDesignedGradeFiveSkills.length, 195);
  assert.equal(teacherDesignedGradeFiveTaskDesigns.length, 975);
  assert.equal(gradeFiveQuestionVarietyCoverage.length, 80);
  assert.equal(new Set(teacherDesignedGradeFiveSkills.map((skill) => skill.id)).size, 195);

  for (const outcome of officialGradeFiveOutcomes) {
    assert.ok(teacherDesignedGradeFiveSkills.some((skill) => skill.outcomeCode === outcome.code), outcome.code);
  }
  for (const coverage of gradeFiveQuestionVarietyCoverage) {
    assert.ok(coverage.skillCount > 0, coverage.outcomeCode);
    assert.equal(coverage.taskDesignCount, coverage.skillCount * 5, coverage.outcomeCode);
    assert.ok(coverage.skills.every((skill) => skill.taskDesignCount === 5 && skill.responseFormatIds.length > 0), coverage.outcomeCode);
  }
  for (const component of officialGradeFiveProcessComponents) {
    const matches = teacherDesignedGradeFiveSkills.filter((skill) => skill.targetProcessComponentIds.includes(component.id));
    assert.equal(matches.length, 1, component.id);
    assert.equal(matches[0].outcomeCode, officialGradeFiveOutcomes.find((outcome) => outcome.processComponents.some((item) => item.id === component.id))?.code);
  }

  const outcomeLevelSkills = teacherDesignedGradeFiveSkills.filter((skill) => skill.assessmentAnchor === "learning-outcome");
  assert.equal(outcomeLevelSkills.length, 9);
  for (const skill of outcomeLevelSkills) {
    assert.deepEqual(skill.targetProcessComponentIds, []);
    assert.equal(officialGradeFiveOutcomes.find((outcome) => outcome.code === skill.outcomeCode)?.processComponents.length, 0);
  }
});

test("every skill has five genuinely different task structures, materials, and mental operations", () => {
  assert.deepEqual(validateGradeFiveQuestionVarietyCatalog(), []);
  for (const skill of teacherDesignedGradeFiveSkills) {
    const designs = designsFor(skill.id);
    assert.equal(designs.length, 5, skill.id);
    assert.equal(new Set(designs.map((design) => design.taskStructure)).size, 5, skill.id);
    assert.equal(new Set(designs.map((design) => design.material.kind)).size, 5, skill.id);
    assert.equal(new Set(designs.map((design) => design.mentalOperation)).size, 5, skill.id);
    assert.equal(new Set(designs.map((design) => design.varietyFingerprint)).size, 5, skill.id);
  }

  const skill = teacherDesignedGradeFiveSkills[0];
  const sample = designsFor(skill.id);
  const copiedVariations = sample.map((design, index) => ({
    ...design,
    id: `${design.id}:copy-${index}`,
    taskStructure: "same-question-shape",
    material: { ...design.material, kind: "same-material" },
    mentalOperation: "same-cognitive-operation",
    varietyFingerprint: "same-fingerprint",
  }));
  assert.ok(validateDistinctTaskVariety(skill.id, copiedVariations).length >= 4);
});

test("response formats are separate, selectable variants that change instructions, scoring, and answer areas", () => {
  const usedFormatIds = new Set(teacherDesignedGradeFiveTaskDesigns.flatMap((design) => design.responseFormatIds));
  assert.deepEqual([...usedFormatIds].sort(), responseFormats.map((format) => format.id).sort());

  const adaptableDesign = teacherDesignedGradeFiveTaskDesigns.find((design) =>
    design.responseFormatIds.includes("short-open") && design.responseFormatIds.includes("long-open"));
  assert.ok(adaptableDesign);
  const short = adaptableDesign.responseVariants.find((variant) => variant.responseFormatId === "short-open");
  const long = adaptableDesign.responseVariants.find((variant) => variant.responseFormatId === "long-open");
  assert.ok(short && long);
  assert.notEqual(short.instruction, long.instruction);
  assert.notEqual(short.expectedAnswer, long.expectedAnswer);
  assert.notEqual(short.answerArea.kind, long.answerArea.kind);
  assert.notEqual(short.scoringCriteria[0].criterion, long.scoringCriteria[0].criterion);
  for (const design of teacherDesignedGradeFiveTaskDesigns) {
    for (const variant of design.responseVariants) {
      assert.equal(variant.scoringCriteria.reduce((sum, item) => sum + item.weight, 0), 100, design.id);
      assert.ok(variant.answerArea.fields.length, design.id);
    }
  }
});

test("listening and speaking task types cannot become ordinary written questions", () => {
  const listening = teacherDesignedGradeFiveTaskDesigns.filter((design) => design.outcomeCode.startsWith("T.D.5."));
  const speaking = teacherDesignedGradeFiveTaskDesigns.filter((design) => design.outcomeCode.startsWith("T.K.5."));
  assert.ok(listening.length > 0 && speaking.length > 0);
  for (const design of listening) {
    assert.deepEqual(design.suitableExamTypes, ["listening-viewing"]);
    assert.equal(design.material.requiresAudioOrVideo, true);
    assert.equal(design.ordinaryPaperQuestionEligible, false);
    assert.ok(design.responseFormatIds.includes("listening-based"));
  }
  for (const design of speaking) {
    assert.deepEqual(design.suitableExamTypes, ["speaking"]);
    assert.equal(design.ordinaryPaperQuestionEligible, false);
    assert.ok(design.responseFormatIds.includes("oral-performance"));
    const skill = teacherDesignedGradeFiveSkills.find((item) => item.id === design.skillId)!;
    assert.ok(skill.eligibleSpeechModes?.includes(design.speechMode!));
  }
  const readingFluencySkills = teacherDesignedGradeFiveSkills.filter((skill) => skill.outcomeCode === "T.O.5.2");
  const readingFluency = readingFluencySkills.flatMap((skill) => designsFor(skill.id));
  assert.equal(readingFluencySkills.length, 2);
  assert.equal(readingFluency.length, 10);
  assert.ok(readingFluency.every((design) => design.evaluationEnvironment === "reading-aloud-station" && !design.ordinaryPaperQuestionEligible));
});

test("existing skill identities and question-bank files remain separate and unchanged", () => {
  const legacyIds = new Set(legacySkills.flatMap((entry) => entry.skills.map((skill) => skill.id)));
  assert.equal(legacyIds.size, 62);
  assert.ok([...legacyIds].every((id) => !teacherDesignedGradeFiveSkills.some((skill) => skill.id === id)));
  assert.ok(outcomeSkillCatalog.some((skill) => skill.id === "T.O.5.6.explicit-detail"));
  assert.equal(outcomeSkillCatalog.some((skill) => skill.id.startsWith("teacher-skill:")), false);
});