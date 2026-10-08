import assert from "node:assert/strict";
import test from "node:test";
import type { Question } from "./model";
import { assessQuestionDiversity } from "./question-diversity";

function question(overrides: Partial<Question> = {}): Question {
  return {
    id: "question-a",
    subject: "Türkçe",
    grade: 5,
    program: "2026-2027",
    outcome: "T.O.5.6",
    text: "Metinde belirtilen bilgiyi yazınız.",
    answer: "",
    rubric: "",
    points: 10,
    source: "test",
    approved: false,
    ...overrides,
  };
}

test("aynı çıktıdaki neredeyse aynı yönergeyi yüksek tekrar riski sayar", () => {
  const result = assessQuestionDiversity(
    question({ text: "Metindeki bilgilere göre Ela pazartesi günü kütüphaneye ne zaman gitmiştir?" }),
    question({
      id: "question-b",
      text: "Metindeki bilgilere göre Ela pazartesi günü okul kütüphanesine ne zaman gitmiştir?",
    })
  );

  assert.equal(result.repetitionRisk, "high");
  assert.ok(result.instructionSimilarity >= 0.82);
});

test("aynı çıktıdaki farklı alt becerileri çeşitlilik olarak puanlar", () => {
  const result = assessQuestionDiversity(
    question({
      skillIds: ["T.O.5.6.explicit-detail"],
      questionType: "short-answer",
      text: "Ela kitap köşesini kiminle hazırlamıştır?",
    }),
    question({
      id: "question-b",
      skillIds: ["T.O.5.6.event-sequence"],
      questionType: "event-sequence",
      text: "Metindeki olayları gerçekleşme sırasına göre sıralayınız.",
    })
  );

  assert.ok(result.diversityScore > 50);
  assert.equal(result.repetitionRisk, "low");
});

test("aynı metindeki farklı yaklaşımları tekrar hatası saymaz", () => {
  const sharedPassage = { id: "passage-1", text: "Ortak okuma metni." };
  const result = assessQuestionDiversity(
    question({
      skillIds: ["T.O.5.6.explicit-detail"],
      questionType: "short-answer",
      text: "Ela kütüphaneye ne zaman gitmiştir?",
      sharedPassage,
    }),
    question({
      id: "question-b",
      skillIds: ["T.O.5.6.problem-solution"],
      questionType: "problem-solution-pair",
      text: "Metindeki sorunu ve çözümünü ayrı ayrı yazınız.",
      sharedPassage,
    })
  );

  assert.equal(result.repetitionRisk, "low");
  assert.match(result.reason, /Ortak metin kullanımı tekrar riski sayılmadı/u);
});

test("farklı metinlerdeki aynı yönerge için tekrar riski gösterir", () => {
  const result = assessQuestionDiversity(
    question({
      text: "Metinde belirtilen sorunu ve çözümünü yazınız.",
      readingTextId: "text-1",
    }),
    question({
      id: "question-b",
      text: "Metinde belirtilen sorunu ve çözümünü yazınız.",
      readingTextId: "text-2",
    })
  );

  assert.equal(result.repetitionRisk, "high");
  assert.match(result.reason, /Farklı metinler kullanılıyor/u);
});

test("eski kayıtlardaki eksik beceri ve tür bilgisine tahminde bulunmaz", () => {
  const result = assessQuestionDiversity(
    question({ text: "Metinde Ela nereye gitmiştir?" }),
    question({ id: "question-b", text: "Olaylar hangi sırayla gerçekleşmiştir?" })
  );

  assert.ok(Number.isFinite(result.diversityScore));
  assert.ok(result.unknownDimensions.includes("skillIds"));
  assert.ok(result.unknownDimensions.includes("questionType"));
  assert.match(result.reason, /tahmini yapılmadı/u);
});