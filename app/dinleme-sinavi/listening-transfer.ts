import type { Question } from "../sinavlar/model";
import { questionErrors } from "../sinavlar/model";
import { parseListeningDraft } from "./listening-draft";
import {crossword,puzzleError} from "../sinavlar/question-puzzle";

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
  const crosswordQuestions = parsed.questions.filter(q => q.type === "Sözcük anlamı" && q.format === "crossword");
  const crosswordEntries = crosswordQuestions.map(q => ({clue:q.clue?.trim() || "",answer:q.answer.trim(),revealed:[]}));
  if (crosswordQuestions.length > 1 && (puzzleError(crosswordEntries) || !crossword(crosswordEntries))) {
    throw new Error("Sözcükler kesişen bulmaca oluşturmuyor. İpuçlarını veya sözcükleri değiştirin ya da harf kutuları düzenini seçin.");
  }
  const all = parsed.questions.map((q, index) => {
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
    if (q.type === "Sözcük anlamı" && q.format && q.format !== "meaning") {
      if (!q.clue?.trim()) throw new Error("Anlamı verilen sözcük ve bulmaca için ipucu doldurun.");
      if (q.format === "definition") {
        result.layout = {
          kind: "definition-words",
          prompt: "Verilen anlamdan hareketle sözcüğü yazınız.",
          entries: [q.clue.trim()],
          imageLayout: "auto"
        };
      } else {
        result.layout = {
          kind: "puzzle-rows",
          prompt: "Aşağıdaki ipucundan hareketle sözcüğü bulmacaya yerleştiriniz.",
          entries: [q.clue.trim()],
          imageLayout: "auto",
          puzzle: [{clue:q.clue.trim(),answer:q.answer.trim(),revealed:[]}]
        };
      }
    }
    const errors = questionErrors(result);
    if (errors.length) throw new Error(errors.join(" "));
    return result;
  });
  if (crosswordQuestions.length <= 1) return all;
  const first = parsed.questions.findIndex(q => q.type === "Sözcük anlamı" && q.format === "crossword");
  const combined: Question = {
    ...all[first],
    text:"Aşağıdaki ipuçlarına göre kesişen bulmacayı çözünüz.",
    answer:crosswordQuestions.map(q => q.answer.trim()).join(", "),
    points:all.filter((_,i) => parsed.questions[i].format === "crossword" && parsed.questions[i].type === "Sözcük anlamı").reduce((sum,q)=>sum+q.points,0),
    layout:{kind:"puzzle-crossword",prompt:"İpuçlarını kullanarak kesişen sözcükleri bulunuz.",entries:crosswordEntries.map(entry=>entry.clue),imageLayout:"auto",puzzle:crosswordEntries}
  };
  const errors = questionErrors(combined);
  if (errors.length) throw new Error(errors.join(" "));
  return all.filter((_,i)=>!(parsed.questions[i].format === "crossword" && parsed.questions[i].type === "Sözcük anlamı") || i===first).map(q=>q.id===all[first].id?combined:q);
}
