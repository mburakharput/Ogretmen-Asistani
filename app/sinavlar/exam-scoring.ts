import type { Question } from "./model";

function apportion(
  weights: number[],
  total: number,
  minimum = 0
): number[] {
  const available = total - weights.length * minimum;

  if (available < 0) {
    throw new Error("Puan, ölçüt sayısı için yetersiz.");
  }

  const sum = weights.reduce((n, weight) => n + weight, 0);

  const exact = weights.map(
    (weight) => (available * weight) / sum
  );

  const result = exact.map(
    (value) => minimum + Math.floor(value)
  );

  const order = exact
    .map((value, index) => ({
      index,
      fraction: value - Math.floor(value),
    }))
    .sort(
      (a, b) =>
        b.fraction - a.fraction ||
        a.index - b.index
    );

  const remaining =
    total - result.reduce((n, value) => n + value, 0);

  for (let i = 0; i < remaining; i++) {
    result[order[i].index]++;
  }

  return result;
}

export function answerUnits(
  question: Question
): { count: number; writing: boolean } {
  if (question.layout?.kind.startsWith("puzzle-") && question.layout.puzzle?.length) return { count: question.layout.puzzle.length, writing: false };
  if (question.layout && question.layout.kind !== "standard" && question.layout.entries.length) return { count: question.layout.entries.length, writing: false };
  const text = question.text.toLocaleLowerCase("tr");

  const writing =
    question.outcome.startsWith("T.Y.") &&
    !question.outcome.endsWith(".16");

  const numbers: Record<string, number> = {
    bir: 1,
    iki: 2,
    üç: 3,
    dört: 4,
    beş: 5,
    altı: 6,
    yedi: 7,
    sekiz: 8,
    dokuz: 9,
    on: 10,
  };

  const pattern =
    /(?:^|[\s(])(\d+|bir|iki|üç|dört|beş|altı|yedi|sekiz|dokuz|on)\s+(?:(?:farklı|tane|adet)\s+)?(?:sözcü[kğ]|kelime|söz grubu|cümle|bilgi|unsur|cevap|madde|örnek|gerekçe)/g;

  const counts = [...text.matchAll(pattern)]
    .map(
      (match) =>
        numbers[match[1]] || Number(match[1])
    )
    .filter((count) => count >= 1 && count <= 10);

  const range = text.match(
    /(\d+)\s*[–-]\s*(\d+)\s*cümle/
  );

  if (range) {
    counts.push(Number(range[2]));
  }

  if (writing) {
    return {
      count: Math.max(
        1,
        Math.min(
          5,
          counts.length ? Math.max(...counts) : 4
        )
      ),
      writing: true,
    };
  }

  if (counts.length) {
    return {
      count: Math.max(...counts),
      writing: false,
    };
  }

  if (/kişi.*yer.*zaman.*olay/.test(text)) {
    return { count: 4, writing: false };
  }

  if (/nerede.*ne zaman|yer.*zaman/.test(text)) {
    return { count: 2, writing: false };
  }

  const criterionLines = question.rubric
    .split("\n")
    .filter(
      (line) =>
        /\d+(?:[.,]\d+)?\s*puan/.test(line) &&
        !/toplam/i.test(line)
    );

  return {
    count: Math.max(
      1,
      Math.min(6, criterionLines.length || 1)
    ),
    writing: false,
  };
}

function questionTotals(questions: Question[]): number[] {
  if (questions.length < 4 || questions.length > 20) {
    return [];
  }

  const units = questions.map(answerUnits);
  const weights = units.map((unit) => unit.count);
  const weightSum = weights.reduce(
    (sum, weight) => sum + weight,
    0
  );

  const allowed = [5, 10, 15, 20, 25, 30];

  type State = {
    cost: number;
    points: number[];
  };

  let states = new Map<number, State>([
    [0, { cost: 0, points: [] }],
  ]);

  for (let i = 0; i < questions.length; i++) {
    const next = new Map<number, State>();
    const ideal = (100 * weights[i]) / weightSum;
    const remaining = questions.length - i - 1;

    for (const [used, state] of states) {
      for (const points of allowed) {
        const total = used + points;

        if (total + remaining * 5 > 100) continue;
        if (total + remaining * 30 < 100) continue;

        const cost =
          state.cost +
          Math.pow(points - ideal, 2) / weights[i] +
          (!units[i].writing &&
          points % units[i].count !== 0
            ? 4
            : 0);

        const previous = next.get(total);

        if (!previous || cost < previous.cost) {
          next.set(total, {
            cost,
            points: [...state.points, points],
          });
        }
      }
    }

    states = next;
  }

  return states.get(100)?.points || [];
}

function removeOldPoints(text: string): string {
  return text
    .replace(
      /\(?\s*\d+\s*[x×*]\s*\d+\s*=\s*\d+\s*puan\s*\)?/gi,
      ""
    )
    .replace(
      /her biri\s*\d+(?:[.,]\d+)?\s*puan(?:dır)?\.?/gi,
      ""
    )
    .replace(
      /\(?\s*\d+(?:[.,]\d+)?\s*puan\s*\)?/gi,
      ""
    )
    .trim();
}

function scaleRubric(
  rubric: string,
  total: number
): string {
  const lines = rubric.split("\n");

  const entries = lines
    .map((line, index) => ({
      line,
      index,
      match: line.match(
        /(\d+(?:[.,]\d+)?)\s*puan/i
      ),
    }))
    .filter(
      (entry) =>
        entry.match &&
        !/toplam/i.test(entry.line)
    );

  if (!entries.length) return rubric;

  const weights = entries.map((entry) =>
    Number(entry.match![1].replace(",", "."))
  );

  if (
    weights.some(
      (weight) =>
        !Number.isFinite(weight) || weight <= 0
    )
  ) {
    return rubric;
  }

  // Yüzde bir puan hassasiyetiyle toplamı tam tuttur.
  const allocated = apportion(
    weights,
    total * 100,
    1
  );

  entries.forEach((entry, index) => {
    const value = allocated[index] / 100;

    let line = entry.line.replace(
      /\d+(?:[.,]\d+)?\s*puan/i,
      `${value.toLocaleString("tr-TR", {
        maximumFractionDigits: 2,
      })} puan`
    );

    // Eski alt puan notlarını kaldır.
    line = line
      .replace(
        /\(?her biri\s*\d+(?:[.,]\d+)?\s*\)?/gi,
        ""
      )
      .replace(/\s+\)/g, ")");

    lines[entry.index] = line;
  });

  return (
    lines
      .filter(
        (line) => !/toplam.*\d+.*puan/i.test(line)
      )
      .join("\n") +
    `\nToplam: ${total} puan.`
  );
}

export function scoreExamQuestions(
  questions: Question[]
): Question[] {
  if (!questions.length || questions.length > 100) {
    return structuredClone(questions);
  }

  const totals = questionTotals(questions);
  if (totals.length !== questions.length) {
  return structuredClone(questions);
}

  return questions.map((original, index) => {
    const question = structuredClone(original);

    question.points = totals[index];

    // İçe aktarılan eski puanlar yeni başlıkla çelişmesin.
    question.text = removeOldPoints(question.text);
    question.answer = removeOldPoints(question.answer);
    if (question.layout) question.layout.prompt = removeOldPoints(question.layout.prompt);

    question.rubric = scaleRubric(
      question.rubric,
      question.points
    );

    return question;
  });
}