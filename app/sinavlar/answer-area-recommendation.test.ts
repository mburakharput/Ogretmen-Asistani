import assert from "node:assert/strict";
import test from "node:test";
import type { Question } from "./model";
import { recommendAnswerArea } from "./answer-area-recommendation";

function question(overrides: Partial<Question> = {}): Question {
  return {
    id: "question-1",
    subject: "Türkçe",
    grade: 5,
    program: "2026-2027",
    outcome: "T.O.5.6",
    text: "Soruyu cevaplayınız.",
    answer: "",
    rubric: "",
    points: 10,
    source: "test",
    approved: false,
    ...overrides,
  };
}

test("short answer format keeps the answer area compact", () => {
  const result = recommendAnswerArea(
    question({
      text: "Metne göre Ela nereye gitmiştir?",
      expectedAnswerFormat: "Tek sözcük, söz grubu veya kısa cümle.",
    })
  );

  assert.equal(result.answerFormat, "short-answer");
  assert.equal(result.lines, 2);
  assert.equal(result.layout.kind, "compact");
  assert.equal(result.decisionBasis, "expectedAnswerFormat");
});

test("three-item numbered list receives at least three writing lines", () => {
  const result = recommendAnswerArea(
    question({
      text: "Üç maddede metindeki açık bilgileri yazınız.",
      expectedAnswerFormat: "Numaralı liste",
    })
  );

  assert.equal(result.answerFormat, "numbered-list");
  assert.equal(result.requestedItemCount, 3);
  assert.ok(result.lines >= 3);
  assert.equal(result.layout.kind, "numbered-lines");
});

test("event ordering uses sequential lines", () => {
  const result = recommendAnswerArea(
    question({
      text: "Dört olayı gerçekleşme sırasına göre sıralayınız.",
      questionType: "event-sequence",
      expectedAnswerFormat: "Olayların numaralandırıldığı sıralı kısa ifadeler.",
    })
  );

  assert.equal(result.answerFormat, "event-sequence");
  assert.ok(result.lines >= 4);
  assert.equal(result.layout.kind, "sequence-lines");
});

test("paragraph sentence count increases the writing area", () => {
  const result = recommendAnswerArea(
    question({
      text: "Konu hakkında 4-5 cümlelik bir paragraf yazınız.",
      expectedAnswerFormat: "Paragraf yazma",
    })
  );

  assert.equal(result.answerFormat, "paragraph");
  assert.equal(result.lines, 10);
  assert.equal(result.requestedItemCount, undefined);
  assert.equal(result.layout.kind, "paragraph-lines");
  assert.match(result.reason, /5 cümlelik açık uzunluk talimatı/u);
});

test("written-out item counts and minimum line instructions are respected", () => {
  const result = recommendAnswerArea(
    question({
      text: "Üç özellik belirtiniz ve en az sekiz satırla açıklayınız.",
      expectedAnswerFormat: "Açıklama",
    })
  );

  assert.equal(result.requestedItemCount, 3);
  assert.equal(result.lines, 8);
  assert.match(result.reason, /En az 8 satır talimatı korundu/u);
});

test("legacy question without metadata receives a compatible default", () => {
  const result = recommendAnswerArea(question());

  assert.equal(result.answerFormat, "explanation");
  assert.equal(result.lines, 5);
  assert.equal(result.decisionBasis, "legacy-default");
  assert.match(result.reason, /eski yönerge tahminiyle uyumlu/u);
});

test("comparison, explanation, and long text formats are supported", () => {
  const comparison = recommendAnswerArea(
    question({ expectedAnswerFormat: "Karşılaştırma", text: "İki metni karşılaştırınız." })
  );
  const explanation = recommendAnswerArea(
    question({ expectedAnswerFormat: "Açıklama", text: "Nedenini açıklayınız." })
  );
  const longText = recommendAnswerArea(
    question({ expectedAnswerFormat: "Uzun metin oluşturma", text: "En az 150 kelimelik bir metin yazınız." })
  );

  assert.equal(comparison.layout.columns, 2);
  assert.equal(explanation.answerFormat, "explanation");
  assert.equal(longText.answerFormat, "long-text");
  assert.ok(longText.lines >= 15);
});

test("manual answer area settings override automatic recommendations", () => {
  const result = recommendAnswerArea(
    question({ expectedAnswerFormat: "Tek sözcük veya kısa yanıt" }),
    { lines: 7, layout: "long-text-lines" }
  );

  assert.equal(result.lines, 7);
  assert.equal(result.minimumLines, 7);
  assert.equal(result.layout.kind, "long-text-lines");
  assert.deepEqual(result.manualOverrides, ["lines", "layout"]);
  assert.match(result.reason, /manuel ayarı otomatik önerinin üzerine alındı/u);
});