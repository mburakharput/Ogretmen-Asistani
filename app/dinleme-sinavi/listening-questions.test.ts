import assert from "node:assert/strict";
import test from "node:test";
import {candidateSentences,draftListeningQuestions,estimateListeningSeconds,questionsReadyForPrint} from "./listening-questions";

const passage = "Ziyâ Paşa Adana'da bataklıkların kurutulmasını sağladı. Daha sonra kentte ağaçlandırma çalışmaları başlatıldı. Bu çalışmalar insanların yaşamını kolaylaştırdı.";

test("empty text has no duration or questions", () => {
  assert.equal(estimateListeningSeconds(""), 0);
  assert.deepEqual(draftListeningQuestions(""), []);
  assert.equal(questionsReadyForPrint([]), false);
});

test("duration scales inversely with playback rate", () => {
  const text = Array(135).fill("sözcük").join(" ");
  assert.equal(estimateListeningSeconds(text, 1), 60);
  assert.equal(estimateListeningSeconds(text, 1.25), 48);
});

test("draft questions keep source evidence and require teacher answers", () => {
  const generated = draftListeningQuestions(passage);
  assert.ok(candidateSentences(passage).length > 0);
  assert.ok(generated.length > 0);
  assert.ok(generated.every(item => passage.includes(item.evidence)));
  assert.equal(questionsReadyForPrint(generated), false);
  assert.ok(generated.every(item => item.type === "Kısa cevaplı" || item.type === "Sözcük anlamı"));
});

test("print is allowed only when all questions and answers are complete", () => {
  const [draft] = draftListeningQuestions(passage);
  assert.ok(draft);
  assert.equal(questionsReadyForPrint([{...draft,question:"Ne yapıldı?",answer:"Bataklıklar kurutuldu."}]),true);
  assert.equal(questionsReadyForPrint([{...draft,question:"Ne yapıldı?",answer:" "}]),false);
});
