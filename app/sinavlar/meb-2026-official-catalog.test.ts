import assert from "node:assert/strict";
import test from "node:test";
import oldCatalog from "./meb-turkce-katalog.json";
import oldGradeFiveSkills from "./grade5-outcome-skills.json";
import { questionErrors, type Question } from "./model";
import { outcomeSkillCatalog } from "./outcome-skill-catalog";
import {
  meb2026GradeFiveCatalog,
  officialGradeFiveLanguageStructures,
  officialGradeFiveOutcome,
  officialGradeFiveOutcomes,
  officialGradeFiveProcessComponents,
  officialProcessComponentsFor,
} from "./meb-2026-official-catalog";

const expectedRanges = [
  ["T.D.5.", 20, "DİNLEME/İZLEME", "listening-viewing"],
  ["T.O.5.", 22, "OKUMA", "written"],
  ["T.K.5.", 21, "KONUŞMA", "speaking"],
  ["T.Y.5.", 17, "YAZMA", "written"],
] as const;

test("official grade-five catalog has exactly 80 source-backed outcomes", () => {
  assert.equal(officialGradeFiveOutcomes.length, 80);
  assert.equal(new Set(officialGradeFiveOutcomes.map((item) => item.code)).size, 80);
  for (const [prefix, count, fieldSkill, assessmentContext] of expectedRanges) {
    const records = officialGradeFiveOutcomes.filter((item) => item.code.startsWith(prefix));
    assert.equal(records.length, count, prefix);
    assert.deepEqual(records.map((item) => item.code), Array.from({ length: count }, (_, index) => `${prefix}${index + 1}`));
    for (const record of records) {
      assert.equal(record.grade, 5);
      assert.equal(record.fieldSkill, fieldSkill);
      assert.equal(record.assessmentContext, assessmentContext);
      assert.equal(record.source.year, 2026);
      assert.ok(record.source.pdfPage >= 32 && record.source.pdfPage <= 56);
      assert.match(record.source.document, /2026/u);
      assert.ok(record.title.trim());
    }
  }
  assert.ok(officialGradeFiveOutcomes.every((item) => !/\.([678])\./u.test(item.code)));
});

test("official outcome titles cannot contain table markers or be empty", () => {
  for (const outcome of officialGradeFiveOutcomes) {
    assert.ok(outcome.title.trim(), outcome.code + " has an empty title");
    assert.ok(!["✔", "*"].includes(outcome.title.trim()), outcome.code + " title is a table marker");
  }
  assert.equal(
    officialGradeFiveOutcome("T.K.5.8")?.title,
    "Konuşmasında sesini uygun şekilde kullanabilme"
  );
  assert.equal(officialGradeFiveOutcome("T.K.5.8")?.source.pdfPage, 47);
});

test("official process components are complete, unique, and owned by their outcomes", () => {
  assert.equal(officialGradeFiveProcessComponents.length, 186);
  assert.equal(new Set(officialGradeFiveProcessComponents.map((item) => item.id)).size, officialGradeFiveProcessComponents.length);
  const nested = officialGradeFiveOutcomes.flatMap((outcome) => outcome.processComponents);
  assert.deepEqual(officialGradeFiveProcessComponents, nested);
  for (const outcome of officialGradeFiveOutcomes) {
    const letters = outcome.processComponents.map((item) => item.letter);
    assert.equal(new Set(letters).size, letters.length, outcome.code);
    for (const component of outcome.processComponents) {
      assert.equal(component.id, `${outcome.code}/${component.letter}`);
      assert.match(component.letter, /^[a-zçğıöşü]$/u);
      assert.ok(component.text.trim());
      assert.equal(officialProcessComponentsFor(outcome.code).includes(component), true);
    }
  }
  assert.deepEqual(officialProcessComponentsFor("T.O.5.2"), []);
  assert.equal((officialGradeFiveOutcome("T.O.5.2")?.gradeSpecificExplanation?.trim().length ?? 0) > 0, true);
  assert.match(officialGradeFiveOutcome("T.D.5.13")?.gradeSpecificExplanation ?? "", /^Anahtar kelimeler,/u);
  assert.match(officialGradeFiveOutcome("T.O.5.21")?.gradeSpecificExplanation ?? "", /^Özetleme sürecinde/u);
  assert.equal(officialGradeFiveOutcome("T.K.5.1")?.processComponents[1]?.text, "Söz sırası alır ve/veya verir.");
  assert.ok(officialGradeFiveProcessComponents.every((component) => !component.text.includes("Sözlü Üretim") && !component.text.includes("Sözlü Etkileşim") && !component.text.includes("✔")));
});

test("pilot-relevant grade-specific notes retain the PDF's complete fifth-grade cells", () => {
  const voiceNote = officialGradeFiveOutcome("T.K.5.8")?.gradeSpecificExplanation ?? "";
  assert.ok(voiceNote.includes("Nefes kontrolünü diyafram aracılığıyla sağlar."));
  assert.ok(voiceNote.includes("Sesleri doğru boğumlayarak anlaşılır konuşma çalışmaları yapar."));
  assert.ok(voiceNote.includes("Kelimeleri doğru telaffuz eder."));
  assert.ok(voiceNote.includes("dinleyici kitlesinin büyüklüğüne ve mekâna göre sesini alçaltıp, yükselterek konuşur."));
  assert.ok(voiceNote.includes("Duraklayarak veya ses tonuna duygu katarak konuşma alıştırmaları yapar."));

  const vocabularyNote = officialGradeFiveOutcome("T.O.5.20")?.gradeSpecificExplanation ?? "";
  assert.ok(vocabularyNote.includes("Eş, yakın, zıt anlamlı ve eş sesli kelimeler; çağrıştırdığı kelimeler, atasözü, deyim, kalıp sözler, ikileme, pekiştirme."));

  assert.equal(officialGradeFiveOutcome("T.K.5.9")?.gradeSpecificExplanation, undefined);
  assert.equal(officialGradeFiveOutcome("T.K.5.10")?.gradeSpecificExplanation, "Öğrenci; dinlediği/izlediği içerikler, okuduğu metinler veya günlük yaşantısından yola çıkarak karşılaştırma yapar.");
});

test("Appendix 1 is separate and cannot become an independent assessment target", () => {
  assert.equal(officialGradeFiveLanguageStructures.length, 17);
  assert.equal(new Set(officialGradeFiveLanguageStructures.map((item) => item.code)).size, 17);
  assert.deepEqual(officialGradeFiveLanguageStructures.map((item) => item.code), [
    ...Array.from({ length: 8 }, (_, index) => `DYS.DO.5.${index + 1}`),
    ...Array.from({ length: 9 }, (_, index) => `DYS.KY.5.${index + 1}`),
  ]);
  for (const item of officialGradeFiveLanguageStructures) {
    assert.equal(item.grade, 5);
    assert.equal(item.source.year, 2026);
    assert.equal(item.source.pdfPage, 198);
    assert.equal(item.independentlyAssessed, false);
    assert.equal(item.assessmentPolicy, "supporting-content-only");
    assert.ok(item.officialText.trim());
  }
  assert.ok(officialGradeFiveLanguageStructures.find((item) => item.code === "DYS.DO.5.6")?.officialText.includes("-DAn çok, -DAn az, -DAn daha"));
  assert.ok(officialGradeFiveLanguageStructures.find((item) => item.code === "DYS.KY.5.8")?.officialText.includes("gördüğüm kadarıyla"));
  assert.equal(meb2026GradeFiveCatalog.languageStructureAssessmentRule.sourcePage, 8);
  assert.equal(meb2026GradeFiveCatalog.languageStructureAssessmentRule.independentlyAssessed, false);
  assert.equal(meb2026GradeFiveCatalog.languageStructureAssessmentRule.officialText, "Bu sebeple \"işlev temelli dil yapıları ve söz varlığı\" ölçme ve değerlendirme süreçlerine dâhil edilmeyecektir.");
  assert.equal(officialGradeFiveOutcome("DYS.DO.5.1"), undefined);
});

test("official speech modes preserve production and interaction separately", () => {
  const speechOutcomes = officialGradeFiveOutcomes.filter((item) => item.code.startsWith("T.K.5."));
  assert.equal(speechOutcomes.length, 21);
  for (const outcome of speechOutcomes) {
    assert.ok(outcome.communicationModes?.length, outcome.code);
    assert.ok(outcome.communicationModes?.every((mode) => ["oral-production", "oral-interaction"].includes(mode)));
  }
  assert.deepEqual(officialGradeFiveOutcome("T.K.5.4")?.communicationModes, ["oral-interaction"]);
});

test("the existing grade-five bank and teacher-designed skill identities remain intact", () => {
  assert.equal(oldCatalog.outcomes.filter((item) => item.grade === 5).length, 29);
  assert.equal(oldGradeFiveSkills.length, 29);
  assert.equal(new Set(outcomeSkillCatalog.map((item) => item.id)).size, outcomeSkillCatalog.length);
  assert.ok(outcomeSkillCatalog.some((item) => item.id === "T.O.5.6.explicit-detail"));
  assert.ok(oldGradeFiveSkills.some((item) => item.outcomeCode === "T.O.5.6"));

  const legacyQuestion: Question = {
    id: "legacy-question",
    subject: "Türkçe",
    grade: 5,
    program: "2026-2027",
    outcome: "T.O.5.6",
    text: "Metindeki bilgiyi yazınız.",
    answer: "Ela kütüphaneye gitmiştir.",
    rubric: "Doğru yanıt 10 puan.",
    points: 10,
    source: "test",
    approved: false,
  };
  assert.deepEqual(questionErrors(legacyQuestion), []);
});