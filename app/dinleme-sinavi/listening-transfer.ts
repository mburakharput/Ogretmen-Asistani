import type { Question } from "../sinavlar/model";
import { questionErrors } from "../sinavlar/model";
import { parseListeningDraft } from "./listening-draft";

export const LISTENING_TRANSFER_KEY = "ogretmen-asistani:listening-transfer:v1";

export function listeningTransferQuestions(raw: string): Question[] {
  const input: unknown = JSON.parse(raw);
  if (!input || typeof input !== "object") throw new Error("Aktarım verisi geçersiz.");
  const value = input as Record<string, unknown>;
  const parsed = parseListeningDraft(JSON.stringify({
    ...value, speed: 1, voiceURI: ""
  }));
  if (!parsed.text.trim() || !parsed.questions.length ||
      parsed.questions.some(q => !q.question.trim() || !q.answer.trim())) {
    throw new Error("Dinleme metni, sorular veya cevaplar eksik.");
  }
  const passageId = crypto.randomUUID();
  return parsed.questions.map((q, index) => {
    const result: Question = {
      id: crypto.randomUUID(),
      subject: "Türkçe",
      grade: parsed.grade,
      program: "2026–2027",
      outcome: "Dinleme/izleme",
      text: q.question.trim(),
      answer: q.answer.trim(),
      rubric: "Metne uygun, doğru ve anlaşılır cevap değerlendirilir.",
      points: Math.floor(100 / parsed.questions.length) + (index < 100 % parsed.questions.length ? 1 : 0),
      source: `Dinleme sınavı: ${parsed.title}`,
      approved: false,
      // The listening passage is intentionally not added as a printed reading passage.
      readingTextId: passageId
    };
    const errors = questionErrors(result);
    if (errors.length) throw new Error(errors.join(" "));
    return result;
  });
}
