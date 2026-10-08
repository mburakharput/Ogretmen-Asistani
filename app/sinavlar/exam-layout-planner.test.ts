import assert from "node:assert/strict";
import test from "node:test";
import type { Question } from "./model";
import { planExamLayout } from "./exam-layout-planner";

function question(overrides: Partial<Question> = {}): Question {
  return {
    id: "question-1",
    subject: "Türkçe",
    grade: 5,
    program: "2026-2027",
    outcome: "T.O.5.6",
    text: "Metne göre Ela nereye gitmiştir?",
    answer: "Okul kütüphanesine.",
    rubric: "Doğru yanıt: 10 puan",
    points: 10,
    source: "test",
    approved: true,
    questionType: "short-answer",
    expectedAnswerFormat: "Tek sözcük veya kısa yanıt",
    ...overrides,
  };
}

test("pairs two consecutive short-answer questions", () => {
  const plan = planExamLayout([
    question({ id: "question-1" }),
    question({ id: "question-2", text: "Ela kiminle kitap köşesi hazırlamıştır?" }),
  ]);

  assert.equal(plan.rows.length, 1);
  assert.deepEqual(plan.rows[0].questionIds, ["question-1", "question-2"]);
  assert.equal(plan.rows[0].columns, 2);
  assert.deepEqual(plan.placements.map((item) => item.questionNumber), [1, 2]);
  assert.deepEqual(plan.placements.map((item) => item.points), [10, 10]);
});

test("keeps long writing full-width after a short-question row", () => {
  const plan = planExamLayout([
    question({ id: "short-1" }),
    question({ id: "short-2", text: "Mert kime yardım etmiştir?" }),
    question({
      id: "long-1",
      text: "Kitapların önemini en az 120 kelimelik bir metinle açıklayınız.",
      questionType: "long-text",
      expectedAnswerFormat: "Uzun metin oluşturma",
    }),
  ]);

  assert.deepEqual(plan.rows.map((row) => row.columns), [2, 1]);
  assert.equal(plan.placements[2].width, "full");
  assert.equal(plan.placements[2].layout, "full-width");
});

test("splits an illustrated question with image on the left and preserves ratio", () => {
  const plan = planExamLayout(
    [
      question({
        images: [{ id: "image-1", src: "/image.png", width: 1200, height: 800, name: "Grafik" }],
      }),
    ],
    { manual: { "question-1": { imageSide: "left", imageColumnRatio: 0.35 } } }
  );
  const placement = plan.placements[0];

  assert.equal(placement.width, "full");
  assert.equal(placement.layout, "image-split");
  assert.equal(placement.images[0]?.side, "left");
  assert.equal(placement.images[0]?.imageColumnRatio, 0.35);
  assert.equal(placement.images[0]?.questionColumnRatio, 0.65);
  assert.equal(placement.images[0]?.aspectRatio.value, 1.5);
  assert.equal(placement.images[0]?.preserveAspectRatio, true);
});

test("splits an illustrated question with image on the right", () => {
  const plan = planExamLayout(
    [
      question({
        images: [{ id: "image-2", src: "/image.png", width: 600, height: 900, name: "Fotoğraf" }],
      }),
    ],
    { manual: { "question-1": { imageSide: "right" } } }
  );

  assert.equal(plan.placements[0].images[0]?.side, "right");
  assert.equal(plan.placements[0].images[0]?.aspectRatio.value, 2 / 3);
  assert.equal(plan.rows[0].columns, 1);
});

test("keeps all question images in the image column", () => {
  const plan = planExamLayout([
    question({
      images: [
        { id: "image-1", src: "/one.png", width: 800, height: 600, name: "Bir" },
        { id: "image-2", src: "/two.png", width: 600, height: 800, name: "İki" },
      ],
    }),
  ]);

  assert.deepEqual(plan.placements[0].images.map((image) => image.id), ["image-1", "image-2"]);
  assert.equal(plan.placements[0].layout, "image-split");
});

test("keeps shared passage text once and links questions in source order", () => {
  const sharedPassage = { id: "passage-1", text: "Ela pazartesi okul kütüphanesine gitmiştir." };
  const plan = planExamLayout([
    question({ id: "question-1", sharedPassage }),
    question({ id: "question-2", sharedPassage, text: "Ela kütüphanede kiminle buluşmuştur?" }),
  ]);

  assert.equal(plan.passageGroups.length, 1);
  assert.equal(plan.passageGroups[0].text, sharedPassage.text);
  assert.deepEqual(plan.passageGroups[0].questionIds, ["question-1", "question-2"]);
  assert.equal(plan.passageGroups[0].displayBeforeQuestionId, "question-1");
  assert.equal(plan.rows[0].columns, 2);
  assert.deepEqual(plan.rows[0].questionIds, ["question-1", "question-2"]);
});

test("preserves a manually locked full-width choice", () => {
  const plan = planExamLayout(
    [
      question({ id: "locked-short" }),
      question({ id: "following-short" }),
    ],
    { manual: { "locked-short": { width: "full", locked: true } } }
  );

  assert.equal(plan.placements[0].width, "full");
  assert.equal(plan.placements[0].locked, true);
  assert.equal(plan.rows[0].questionIds.length, 1);
  assert.match(plan.placements[0].reason, /Yerleşim kilitli/u);
});

test("layout preferences change the width threshold", () => {
  const sample = question({
    text: "Metindeki üç bilgiyi yazınız.",
    questionType: "multiple-short-facts",
    expectedAnswerFormat: "Birden fazla kısa bilgi",
  });
  const compact = planExamLayout([sample, question({ id: "second" })], { preference: "compact" });
  const balanced = planExamLayout([sample, question({ id: "second" })], { preference: "balanced" });
  const spacious = planExamLayout([sample, question({ id: "second" })], { preference: "spacious" });

  assert.equal(compact.preference, "compact");
  assert.equal(compact.rows[0].columns, 2);
  assert.equal(balanced.rows[0].columns, 1);
  assert.equal(spacious.rows[0].columns, 1);
});

test("plans legacy questions without metadata and does not guarantee fit", () => {
  const plan = planExamLayout([
    question({
      text: "Metnin konusunu belirtiniz.",
      questionType: undefined,
      expectedAnswerFormat: undefined,
      skillIds: undefined,
      readingTextId: undefined,
    }),
  ]);

  assert.equal(plan.placements[0].answerArea.format, "short-answer");
  assert.equal(plan.placements[0].answerArea.lines, 2);
  assert.equal(plan.measuredFitGuaranteed, false);
  assert.match(plan.note, /DOM ölçümüyle doğrulanmalıdır/u);
});

test("manual answer lines, page break, width, and lock are carried into the plan", () => {
  const plan = planExamLayout(
    [question()],
    {
      manual: {
        "question-1": {
          width: "half",
          answerLines: 6,
          newPage: true,
          locked: true,
        },
      },
    }
  );

  assert.equal(plan.placements[0].width, "half");
  assert.equal(plan.placements[0].answerArea.lines, 6);
  assert.equal(plan.placements[0].newPage, true);
  assert.equal(plan.placements[0].locked, true);
  assert.equal(plan.rows[0].pageBreakBefore, true);
});

test("starts a paired short-question row on a new page when requested", () => {
  const plan = planExamLayout(
    [question({ id: "first" }), question({ id: "second" })],
    { manual: { first: { newPage: true } } }
  );

  assert.deepEqual(plan.rows[0].questionIds, ["first", "second"]);
  assert.equal(plan.rows[0].columns, 2);
  assert.equal(plan.rows[0].pageBreakBefore, true);
});