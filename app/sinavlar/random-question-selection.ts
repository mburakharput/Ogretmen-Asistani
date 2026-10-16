import type { Question, Scenario } from "./model";
import { resolveQuestionLayout } from "./question-layout";
import { answerUnits } from "./exam-scoring";
import { puzzleWord } from "./question-puzzle";
import {compatibleReadingSelection} from './reading-stimulus-compatibility';

export function questionFormat(question: Question): string {
  const kind = resolveQuestionLayout(question.layout, question.text)?.kind;
  if (kind?.startsWith("puzzle-")) return "puzzle";
  if (answerUnits(question).writing) return "writing";
  if (question.images?.length || question.sharedPassage?.image) return "image";
  return kind && kind !== "standard" ? kind : "text";
}

// Pick within each official requirement; random weights favour formats not yet used.
export function randomScenarioQuestions(pool: Question[], scenario: Scenario, random = Math.random): Question[] {
  const selected: Question[] = [];
  const used = new Set<string>();
  const counts = new Map<string, number>();
  for (const requirement of scenario.requirements) {
    for (let index = 0; index < requirement.count; index++) {
      const candidates = pool.filter(q => q.outcome === requirement.outcome && !used.has(q.id)&&compatibleReadingSelection(q,selected));
      if (!candidates.length) break;
      const formats = [...new Set(candidates.map(questionFormat))];
      const weights = formats.map(format => 1 / (1 + (counts.get(format) || 0) * 3));
      let roll = random() * weights.reduce((sum, weight) => sum + weight, 0);
      let chosenFormat = formats[formats.length - 1];
      for (let i = 0; i < formats.length; i++) {
        roll -= weights[i];
        if (roll < 0) { chosenFormat = formats[i]; break; }
      }
      const matching = candidates.filter(q => questionFormat(q) === chosenFormat);
      const chosen = matching[Math.min(matching.length - 1, Math.floor(random() * matching.length))];
      const layout = chosen.layout;
      const entries = layout?.puzzle;
      if (layout?.kind === "puzzle-crossword" && entries && entries.length > 1 &&
          entries.every(entry => !entry.revealed.length) && random() < 0.5) {
        const given = Math.min(entries.length - 1, Math.floor(random() * entries.length));
        selected.push({...chosen, layout: {...layout, puzzle: entries.map((entry, i) => i === given
          ? {...entry, revealed: [Math.min(puzzleWord(entry.answer).length, Math.floor(random() * puzzleWord(entry.answer).length) + 1)]}
          : entry)}});
      } else selected.push(chosen);
      used.add(chosen.id);
      counts.set(chosenFormat, (counts.get(chosenFormat) || 0) + 1);
    }
  }
  return selected;
}
