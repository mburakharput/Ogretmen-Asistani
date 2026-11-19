import type { ListeningQuestion } from "./listening-questions";

export type ListeningDraft = {
  title: string;
  textTitle?: string;
  grade: number;
  text: string;
  speed: number;
  voiceURI: string;
  gender?: "female" | "male";
  questions: ListeningQuestion[];
};

const validQuestion = (value: unknown): value is ListeningQuestion => {
  if (!value || typeof value !== "object") return false;
  const q = value as Record<string, unknown>;
  return typeof q.id === "string" && q.id.length <= 120 &&
    (q.type === "Kısa cevaplı" || q.type === "Sözcük anlamı") &&
    (q.questionBold === undefined || typeof q.questionBold === "boolean") &&
    (q.format === undefined || q.format === "meaning" || q.format === "definition" || q.format === "crossword") &&
    (q.words === undefined || (Array.isArray(q.words) && [4,5].includes(q.words.length) && q.words.every((w:unknown)=>!!w && typeof w==="object" && typeof (w as {meaning?:unknown}).meaning==="string" && typeof (w as {word?:unknown}).word==="string"))) &&
    (q.clue === undefined || (typeof q.clue === "string" && q.clue.length <= 1000)) &&
    ["question", "answer", "evidence"].every(key =>
      typeof q[key] === "string" && (q[key] as string).length <= 10000);
};

export function parseListeningDraft(content: string): ListeningDraft {
  if (content.length > 1024 * 1024) throw new Error("Taslak dosyası çok büyük.");
  let input: unknown;
  try { input = JSON.parse(content); }
  catch { throw new Error("Geçerli bir JSON taslağı seçin."); }
  if (!input || typeof input !== "object") throw new Error("Taslak biçimi geçersiz.");
  const data = input as Record<string, unknown>;
  if ((data.textTitle !== undefined && (typeof data.textTitle !== "string" || data.textTitle.length > 200)) ||
    typeof data.title !== "string" || !data.title.trim() || data.title.length > 200 ||
    typeof data.text !== "string" || data.text.length > 200000 ||
    typeof data.grade !== "number" || ![5,6,7,8].includes(data.grade) ||
    typeof data.speed !== "number" || data.speed < .75 || data.speed > 1.25 ||
    typeof data.voiceURI !== "string" || data.voiceURI.length > 500 ||
    (data.gender !== undefined && data.gender !== "female" && data.gender !== "male") ||
    !Array.isArray(data.questions) || data.questions.length > 100 ||
    !data.questions.every(validQuestion)) {
    throw new Error("Taslak alanları eksik veya geçersiz.");
  }
  const questions = data.questions as ListeningQuestion[];
  if (new Set(questions.map(q => q.id)).size !== questions.length) {
    throw new Error("Taslakta yinelenen soru kimliği var.");
  }
  return {title:data.title,...(typeof data.textTitle === "string" ? {textTitle:data.textTitle} : {}),grade:data.grade,text:data.text,speed:data.speed,voiceURI:data.voiceURI,...(data.gender ? {gender:data.gender as "female" | "male"} : {}),questions};
}
