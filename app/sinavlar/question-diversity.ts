import type { Question } from "./model";

export type RepetitionRisk = "low" | "review" | "high";

export type QuestionDiversityAssessment = {
  diversityScore: number;
  repetitionRisk: RepetitionRisk;
  instructionSimilarity: number;
  unknownDimensions: string[];
  reason: string;
};

type DiversityDimension = {
  weight: number;
  value: number;
};

function normalizedText(value: unknown): string {
  if (typeof value !== "string") return "";
  return value
    .normalize("NFKC")
    .toLocaleLowerCase("tr-TR")
    .replace(/[^\p{L}\p{N}]+/gu, " ")
    .trim();
}

function characterGrams(value: string, size: number): Set<string> {
  if (value.length < size) return new Set(value ? [value] : []);
  return new Set(
    Array.from({ length: value.length - size + 1 }, (_, index) =>
      value.slice(index, index + size)
    )
  );
}

function setSimilarity(left: Set<string>, right: Set<string>): number {
  if (!left.size && !right.size) return 1;
  if (!left.size || !right.size) return 0;
  let intersection = 0;
  for (const item of left) if (right.has(item)) intersection++;
  return intersection / (left.size + right.size - intersection);
}

export function instructionSimilarity(left: unknown, right: unknown): number {
  const a = normalizedText(left);
  const b = normalizedText(right);
  if (!a || !b) return 0;
  if (a === b) return 1;

  const aGrams = characterGrams(a, 3);
  const bGrams = characterGrams(b, 3);
  let intersection = 0;
  for (const gram of aGrams) if (bGrams.has(gram)) intersection++;
  const characterDice =
    aGrams.size + bGrams.size === 0
      ? 0
      : (2 * intersection) / (aGrams.size + bGrams.size);
  const tokenJaccard = setSimilarity(
    new Set(a.split(" ")),
    new Set(b.split(" "))
  );

  return 0.65 * characterDice + 0.35 * tokenJaccard;
}

function values(value: unknown): string[] | undefined {
  if (!Array.isArray(value)) return undefined;
  const result = value.filter(
    (item): item is string => typeof item === "string" && !!item.trim()
  );
  return result.length ? [...new Set(result)] : undefined;
}

function sharedSkillSimilarity(
  left: unknown,
  right: unknown
): number | undefined {
  const a = values(left);
  const b = values(right);
  if (!a || !b) return undefined;
  return setSimilarity(new Set(a), new Set(b));
}

function passageRelation(left: Question, right: Question): boolean | undefined {
  const leftPoolId = typeof left.readingTextId === "string" ? left.readingTextId.trim() : "";
  const rightPoolId = typeof right.readingTextId === "string" ? right.readingTextId.trim() : "";
  if (leftPoolId && rightPoolId && leftPoolId === rightPoolId) return true;

  const leftSharedId = left.sharedPassage?.id?.trim() || "";
  const rightSharedId = right.sharedPassage?.id?.trim() || "";
  if (leftSharedId && rightSharedId && leftSharedId === rightSharedId) return true;

  const leftText = normalizedText(left.sharedPassage?.text);
  const rightText = normalizedText(right.sharedPassage?.text);
  if (leftText && rightText) return leftText === rightText;

  if (leftPoolId && rightPoolId) return false;
  if (leftSharedId && rightSharedId) return false;
  return undefined;
}

function questionTypeDifference(left: unknown, right: unknown): number | undefined {
  if (typeof left !== "string" || !left.trim()) return undefined;
  if (typeof right !== "string" || !right.trim()) return undefined;
  return left.trim() === right.trim() ? 0 : 1;
}

function riskFor(similarity: number): RepetitionRisk {
  if (similarity >= 0.82) return "high";
  if (similarity >= 0.65) return "review";
  return "low";
}

export function assessQuestionDiversity(
  left: Question,
  right: Question
): QuestionDiversityAssessment {
  const sameOutcome = left.outcome.trim() === right.outcome.trim();
  const similarity = instructionSimilarity(left.text, right.text);
  const skills = sharedSkillSimilarity(left.skillIds, right.skillIds);
  const typeDifference = questionTypeDifference(
    left.questionType,
    right.questionType
  );
  const passage = passageRelation(left, right);

  const dimensions: DiversityDimension[] = [
    { weight: 10, value: sameOutcome ? 0 : 1 },
    { weight: 40, value: 1 - similarity },
  ];
  const unknownDimensions: string[] = [];

  if (skills === undefined) unknownDimensions.push("skillIds");
  else dimensions.push({ weight: 25, value: 1 - skills });

  if (typeDifference === undefined) unknownDimensions.push("questionType");
  else dimensions.push({ weight: 20, value: typeDifference });

  if (passage === undefined) unknownDimensions.push("readingTextId/sharedPassage");
  else dimensions.push({ weight: 5, value: passage ? 0 : 1 });

  const totalWeight = dimensions.reduce((sum, dimension) => sum + dimension.weight, 0);
  const diversityScore = Math.round(
    (100 * dimensions.reduce(
      (sum, dimension) => sum + dimension.weight * dimension.value,
      0
    )) / totalWeight
  );
  const repetitionRisk = riskFor(similarity);
  const reasonParts: string[] = [];

  if (repetitionRisk === "high") {
    reasonParts.push("Soru yönergeleri çok benzer; tekrar riski yüksek.");
  } else if (repetitionRisk === "review") {
    reasonParts.push("Soru yönergeleri benzer; öğretmen kontrolü önerilir.");
  } else {
    reasonParts.push("Soru yönergeleri belirgin biçimde farklı.");
  }

  if (sameOutcome) reasonParts.push("Aynı öğrenme çıktısı karşılaştırılıyor.");
  else reasonParts.push("Öğrenme çıktıları farklı.");

  if (skills !== undefined) {
    reasonParts.push(skills < 1 ? "Alt beceriler farklı." : "Alt beceriler aynı.");
  }
  if (typeDifference !== undefined) {
    reasonParts.push(typeDifference ? "Soru yaklaşımları farklı." : "Soru yaklaşımı aynı.");
  }
  if (passage === true) reasonParts.push("Ortak metin kullanımı tekrar riski sayılmadı.");
  else if (passage === false) reasonParts.push("Farklı metinler kullanılıyor.");
  if (unknownDimensions.length) {
    reasonParts.push("Eksik metadata için beceri veya tür tahmini yapılmadı.");
  }

  return {
    diversityScore,
    repetitionRisk,
    instructionSimilarity: Number(similarity.toFixed(2)),
    unknownDimensions,
    reason: reasonParts.join(" "),
  };
}