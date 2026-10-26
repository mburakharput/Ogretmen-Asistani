import {keepPassageQuestionsTogether} from './question-order';
import catalog from "./meb-turkce-katalog.json";
import { candidates } from "./model";
import {selectCompatibleReadingQuestions} from './reading-stimulus-compatibility';
import {recommendAnswerArea} from './answer-area-recommendation';
import type { Question, Scenario } from "./model";

export const MEB_SCENARIOS: (
  Scenario & {
    term: number;
    examNumber: number;
  }
)[] = catalog.scenarios;

export function outcomesFor(
  grade: number,
  program: string
) {
  const normalizedProgram = program
    .replace(/\s/g, "")
    .replace(/[-–—]/g, "-");

  if (normalizedProgram !== "2026-2027") {
    return [];
  }

  return catalog.outcomes.filter(
    outcome => outcome.grade === grade
  );
}

export function randomQuestions(
  pool: Question[],
  scenario: Scenario,
  rng: () => number = Math.random
) {
  let best:Question[]=[];let bestCost=Infinity;
  const eligible=pool.filter(q=>candidates([q],scenario,q.outcome).length>0);
  // Prefer a compact complete random selection. Real A4 measurement still runs
  // in the print view: this estimate never certifies a paper as printable.
  for(let attempt=0;attempt<12;attempt++){
    const shuffled=[...eligible];
    for(let i=shuffled.length-1;i>0;i--){const j=Math.floor(rng()*(i+1));[shuffled[i],shuffled[j]]=[shuffled[j],shuffled[i]];}
    const selected=selectCompatibleReadingQuestions(shuffled,scenario.requirements),passages=new Set<string>();
    let cost=0;
    for(const q of selected){
      cost+=Math.ceil(q.text.length/95)*5+recommendAnswerArea(q).minimumLines*6;
      if(q.layout?.kind.startsWith('puzzle-'))cost+=65;
      if(q.images?.length)cost+=65;
      const text=q.sharedPassage?.text;
      if(text&&!passages.has(text)){passages.add(text);cost+=20+text.length/85*5+(q.sharedPassage?.image?55:0);}
    }
    if(selected.length>best.length||selected.length===best.length&&cost<bestCost){best=selected;bestCost=cost;}
  }
  return keepPassageQuestionsTogether(best);
}
