import catalog from "./meb-turkce-katalog.json";
import { selectQuestions } from "./model";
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
  const shuffled = [...pool];

  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));

    [shuffled[i], shuffled[j]] = [
      shuffled[j],
      shuffled[i],
    ];
  }

  return selectQuestions(shuffled, scenario);
}