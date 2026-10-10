import assert from "node:assert/strict";
import test from "node:test";
import { officialGradeFiveOutcomes } from "./meb-2026-official-catalog";
import { teacherDesignedGradeFiveSkills } from "./grade5-question-variety-catalog";
import { resolveSkillsForOutcome, resolveTaskTemplatesForOutcome } from "./grade5-question-skill-resolution";
import {
  filterOutcomeSummaries,
  reviewFieldSkills,
  reviewOutcome,
  reviewOutcomeSummaries,
} from "./grade5-question-infrastructure-review";

const allTemplates = (code: string) => reviewOutcome(code)!.skills.flatMap((skill) => skill.templates);
const noticeIds = (items: Array<{ id: string }>) => items.map((item) => item.id);

test("summaries cover all 80 grade-5 outcomes and filter by code, title, and field", () => {
  assert.equal(reviewOutcomeSummaries.length, 80);
  assert.ok(filterOutcomeSummaries("t.o.5.2", "all", false).some((item) => item.code === "T.O.5.2"));
  assert.deepEqual(filterOutcomeSummaries("t.o.5.2 ", "all", false).map((item) => item.code).slice(0, 1), ["T.O.5.2"]);
  assert.ok(filterOutcomeSummaries("AKICI", "all", false).some((item) => item.code === "T.O.5.2"));
  assert.ok(reviewFieldSkills.length >= 4);
  for (const field of reviewFieldSkills) {
    const items = filterOutcomeSummaries("", field, false);
    assert.ok(items.length > 0 && items.every((item) => item.fieldSkill === field), field);
  }
  assert.ok(filterOutcomeSummaries("", "all", true).every((item) => item.layer === "detailed"));
  assert.equal(filterOutcomeSummaries("zzzz-yok", "all", false).length, 0);
});

test("detailed outcomes list only the detailed layer and never duplicate base records", () => {
  for (const code of ["T.O.5.1", "T.O.5.2", "T.O.5.3", "T.O.5.4", "T.O.5.5", "T.O.5.8", "T.O.5.20", "T.Y.5.13", "T.K.5.8"]) {
    const review = reviewOutcome(code)!;
    assert.equal(review.layer, "detailed", code);
    assert.deepEqual(review.skills.map((skill) => skill.id), resolveSkillsForOutcome(code).selectedSkills.map((skill) => skill.id), code);
    assert.ok(review.skills.every((skill) => skill.layer === "detailed" && !skill.id.startsWith("teacher-skill:")), code);
    assert.ok(review.suppressedBaseSkillCount > 0, code);
    const ids = review.skills.flatMap((skill) => skill.templates.map((template) => template.id));
    assert.equal(new Set(ids).size, ids.length, code);
    assert.equal(ids.length, resolveTaskTemplatesForOutcome(code).length, code);
    assert.ok(review.skills.every((skill) => skill.templates.length >= 5), code);
  }
});

test("outcomes without a detailed layer show the base layer once", () => {
  const review = reviewOutcome("T.O.5.6")!;
  assert.equal(review.layer, "base");
  assert.equal(review.skills.length, teacherDesignedGradeFiveSkills.filter((skill) => skill.outcomeCode === "T.O.5.6").length);
  assert.ok(review.skills.every((skill) => skill.layer === "base"));
  assert.ok(noticeIds(review.notices).includes("base-layer"));
  assert.equal(reviewOutcome("T.X.9.9"), undefined);
});

test("official components stay separate from teacher-designed skills and componentless outcomes get none", () => {
  for (const outcome of officialGradeFiveOutcomes) {
    const review = reviewOutcome(outcome.code)!;
    assert.deepEqual(review.outcome.processComponents, outcome.processComponents);
    for (const skill of review.skills) {
      if (!outcome.processComponents.length) assert.deepEqual(skill.componentIds, [], skill.id);
      assert.ok(skill.componentIds.every((id) => outcome.processComponents.some((component) => component.id === id)), skill.id);
    }
  }
  assert.equal(reviewOutcome("T.O.5.2")!.outcome.processComponents.length, 0);
  assert.ok(reviewOutcome("T.O.5.2")!.outcome.gradeSpecificExplanation);
});

test("each template exposes behavior, material, operation, evidence, instruction, formats, environment, and scoring as a generator template", () => {
  for (const code of ["T.O.5.1", "T.O.5.4", "T.O.5.6", "T.K.5.8"]) {
    for (const template of allTemplates(code)) {
      assert.ok(template.measuredBehavior.trim() && template.material.kind && template.material.specification.trim() && template.mentalOperation.trim(), template.id);
      assert.ok(template.exampleInstruction.trim() && template.responseVariants.length > 0, template.id);
      assert.ok(template.environmentLabel && template.scoringApproachLabel && template.examTypeLabels.length, template.id);
      assert.ok(template.responseVariants.every((variant) => variant.label && variant.scoringCriteria.reduce((sum, item) => sum + item.weight, 0) === 100), template.id);
      assert.ok(!("answerKey" in template) && !("questionText" in template), template.id);
    }
  }
});

test("T.O.5.2 shows performance and process-observation warnings and never looks like a paper question", () => {
  const review = reviewOutcome("T.O.5.2")!;
  assert.ok(noticeIds(review.notices).includes("performance-environment"));
  assert.ok(noticeIds(review.notices).includes("no-numeric-norm"));
  const templates = allTemplates("T.O.5.2");
  assert.equal(templates.length, 30);
  assert.ok(templates.every((template) => !template.ordinaryPaperQuestionEligible && noticeIds(template.notices).includes("not-paper-question")));
});

test("pedagogical risk notes are attached to the right skills and templates", () => {
  const skill = (code: string, slug: string) => reviewOutcome(code)!.skills.find((item) => item.slug === slug)!;
  assert.ok(noticeIds(skill("T.O.5.2", "silent-reading-fluency").notices).includes("indirect-evidence"));
  assert.ok(noticeIds(skill("T.O.5.2", "fluency-progress-monitoring").notices).includes("indirect-evidence"));
  assert.ok(!noticeIds(skill("T.O.5.2", "word-accuracy").notices).includes("indirect-evidence"));
  assert.ok(noticeIds(skill("T.O.5.3", "choice-revision").notices).includes("optional-behavior"));
  assert.ok(!noticeIds(skill("T.O.5.3", "strategy-selection").notices).includes("optional-behavior"));
  assert.ok(noticeIds(skill("T.O.5.5", "assisted-check").notices).includes("real-help-required"));
  for (const item of reviewOutcome("T.O.5.5")!.skills) assert.ok(noticeIds(item.notices).includes("vocabulary-not-independent"), item.id);
  const realHelp = allTemplates("T.O.5.5").filter((template) => template.environment === "process-observation");
  assert.ok(realHelp.length >= 2);
  assert.ok(realHelp.every((template) => noticeIds(template.notices).includes("real-help-required") && !template.ordinaryPaperQuestionEligible));
  const meaning = allTemplates("T.O.5.2").find((template) => template.id.endsWith(":meaning-of-read-word"))!;
  assert.ok(noticeIds(meaning.notices).includes("vocabulary-not-independent"));
  assert.ok(noticeIds(reviewOutcome("T.O.5.20")!.notices).includes("vocabulary-not-independent"));
});

test("speaking and listening outcomes carry environment warnings", () => {
  assert.ok(noticeIds(reviewOutcome("T.K.5.8")!.notices).includes("speaking"));
  assert.ok(allTemplates("T.K.5.8").every((template) => template.speechModeLabels.length > 0 && !template.ordinaryPaperQuestionEligible));
  const listening = reviewOutcomeSummaries.find((item) => item.context === "listening-viewing")!;
  assert.ok(noticeIds(reviewOutcome(listening.code)!.notices).includes("listening"));
});

test("templates are labeled by maturity and never presented as ready or approved questions", () => {
  const detailed = allTemplates("T.O.5.5");
  const base = allTemplates("T.O.5.6");
  assert.ok(detailed.length > 0 && base.length > 0);
  assert.ok(detailed.every((item) => item.maturity === "detailed" && item.statusLabel === "Beceriye özgü ayrıntılı kurgu — öğretmen onayı bekliyor"));
  assert.ok(base.every((item) => item.maturity === "base" && item.statusLabel === "Temel kurgu taslağı — pedagojik ayrıntılandırma bekliyor"));
  assert.ok([...detailed, ...base].every((item) => !/onaylandı|hazır soru$/iu.test(item.statusLabel)));
});
