import type { Question } from "./model";
import type { PuzzleEntry } from "./question-layout";
import { inferQuestionLayout } from "./question-layout";
import { outcomesFor } from "./meb-curriculum";
import { puzzleWord } from "./question-puzzle";

const normalize = (value: string) => value.toLocaleLowerCase("tr-TR").replace(/[^a-zçğıöşü0-9]/g, "");
const isWord = (value: string) => /^[A-ZÇĞİÖŞÜ]{2,18}$/.test(puzzleWord(value));
const clean = (value: string) => value.replace(/\(?\d+(?:[.,]\d+)?\s*puan\)?/giu, "").replace(/[.;]\s*$/, "").trim();

export function isVocabularyQuestion(question: Question): boolean {
  if (!question.outcome.trim() || /T\.Y\./iu.test(question.outcome)) return false;
  if (question.layout?.kind.startsWith("puzzle-")) return true;
  if (["word-meanings", "definition-words"].includes(question.layout?.kind || "")) return true;
  const title = outcomesFor(question.grade, question.program).find(o => o.code === question.outcome)?.title || "";
  return /söz varlığı|sözcük|kelime|bağlam.*anlam|eş anlam|zıt anlam/iu.test(title) ||
    /(?:sözcük|kelime).*(?:anlam|tanım|bul)|(?:eş|zıt|karşıt) anlam/iu.test(question.text);
}

export function puzzleSeeds(question: Question): PuzzleEntry[] {
  if (question.layout?.puzzle?.length) return structuredClone(question.layout.puzzle);
  const layout = question.layout || inferQuestionLayout(question.text);
  const lines = question.answer.split(/\n|;/).map(clean).filter(Boolean);
  const pairs: { word: string; meaning: string }[] = [];
  const relation = /eş anlam/iu.test(question.text) ? "eş anlamlısı" : /zıt|karşıt anlam/iu.test(question.text) ? "zıt anlamlısı" : "";
  for (const line of lines) {
    const value = line.replace(/^\d+[.)-]\s*/, "");
    const match = /^(.+?)\s*[:=–—]\s*(.+)$/u.exec(value);
    if (!match) continue;
    const left = clean(match[1]), right = clean(match[2]);
    if (relation && isWord(left) && isWord(right)) pairs.push({ word: right, meaning: `“${left}” sözcüğünün ${relation}.` });
    else if (isWord(left)) pairs.push({ word: left, meaning: right });
    else if (isWord(right)) pairs.push({ word: right, meaning: left });
  }
  if (layout?.kind === "word-meanings") {
    return layout.entries.filter(e => e.trim()).map(word => ({
      answer: word.trim(), clue: pairs.find(p => normalize(p.word) === normalize(word))?.meaning || "", revealed: [],
    })).slice(0,10);
  }
  if (layout?.kind === "definition-words") {
    return layout.entries.filter(e => e.trim()).map((meaning,index) => {
      const numbered = lines.find(line => new RegExp(`^${index+1}[.)-]\\s*`).test(line))?.replace(/^\d+[.)-]\s*/, "");
      const matched = pairs.find(p => normalize(p.meaning) === normalize(meaning));
      return { clue: meaning.trim(), answer: matched?.word || (numbered && isWord(numbered) ? numbered : ""), revealed: [] };
    }).slice(0,10);
  }
  if (pairs.length) return pairs.slice(0,10).map(p => ({ clue: p.meaning, answer: p.word, revealed: [] }));
  if (relation && isWord(clean(question.answer))) {
    const source = question.text.match(/[“"‘']([^”"’']{2,30})[”"’']/u)?.[1];
    if (source) return [{ clue: `“${source}” sözcüğünün ${relation}.`, answer: clean(question.answer), revealed: [] }];
  }
  return [{ clue: "", answer: "", revealed: [] }];
}

export function puzzlePrompt(question: Question): string {
  const paragraphs = question.text.split(/\n\s*\n/).map(p => p.trim());
  const context = !question.sharedPassage ? paragraphs.filter(p => p.length > 180 &&
    !/(?:sözcük|kelime).*(?:yazınız|bulunuz|açıklayınız)|puan/iu.test(p)).join("\n\n") : "";
  return [context, question.sharedPassage ? "Verilen metinden yararlanarak bulmacayı doldurunuz." : "İpuçlarından yararlanarak bulmacayı doldurunuz."].filter(Boolean).join("\n\n");
}

export function puzzleKey(entries: PuzzleEntry[], points: number) {
  const cents = Math.round(points * 100);
  const each = Math.floor(cents / entries.length);
  const remainder = cents % entries.length;
  return {
    answer: entries.map((entry,i) => `${i+1}. ${puzzleWord(entry.answer)}`).join("\n"),
    rubric: entries.map((entry,i) => `${i+1}. Doğru sözcük (${puzzleWord(entry.answer)}): ${((each+(i<remainder?1:0))/100).toLocaleString("tr-TR",{maximumFractionDigits:2})} puan.`).join("\n") + `\nToplam: ${points} puan.`,
  };
}
