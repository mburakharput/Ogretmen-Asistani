import type { Question } from "./model";

export type AnswerFormat =
  | "short-answer"
  | "multiple-short-facts"
  | "numbered-list"
  | "event-sequence"
  | "comparison"
  | "explanation"
  | "paragraph"
  | "long-text"
  | "custom";

export type AnswerAreaLayoutKind =
  | "compact"
  | "item-lines"
  | "numbered-lines"
  | "sequence-lines"
  | "comparison-columns"
  | "paragraph-lines"
  | "long-text-lines";

export type AnswerAreaManualSettings = {
  lines?: number;
  layout?: AnswerAreaLayoutKind;
};

export type AnswerAreaRecommendation = {
  answerFormat: AnswerFormat;
  lines: number;
  minimumLines: number;
  layout: {
    kind: AnswerAreaLayoutKind;
    columns: 1 | 2;
  };
  decisionBasis: "expectedAnswerFormat" | "questionType" | "instruction" | "legacy-default";
  requestedItemCount?: number;
  reason: string;
  manualOverrides: string[];
};

const numberWords: Record<string, number> = {
  bir: 1,
  iki: 2,
  üç: 3,
  uc: 3,
  dört: 4,
  dort: 4,
  beş: 5,
  bes: 5,
  altı: 6,
  alti: 6,
  yedi: 7,
  sekiz: 8,
  dokuz: 9,
  on: 10,
};

function normalized(value: unknown): string {
  return typeof value === "string"
    ? value
        .normalize("NFKD")
        .toLocaleLowerCase("tr-TR")
        .replace(/\p{M}/gu, "")
        .replace(/ı/gu, "i")
    : "";
}

function numberValue(value: string | undefined): number | undefined {
  if (!value) return undefined;
  if (/^\d+$/u.test(value)) return Number(value);
  return numberWords[value];
}

function requestedItemCount(text: string): number | undefined {
  const number = "\\d{1,2}|bir|iki|uc|dort|bes|alti|yedi|sekiz|dokuz|on";
  const units =
    "madde|bilgi|ornek|neden|ozellik|olay|oneri|baslik|sozcu[k]|kelime|gerekce|benzerlik|farklilik|nokta";
  const pattern = new RegExp(
    `\\b(${number})(?:\\s*[-–]\\s*(${number}))?\\s+(?:${units})[\\p{L}]*\\b`,
    "giu"
  );
  let total = 0;
  for (const match of normalized(text).matchAll(pattern)) {
    const start = numberValue(match[1]);
    const end = numberValue(match[2]) ?? start;
    if (start !== undefined && end !== undefined) total += Math.max(start, end);
  }
  return total > 0 ? Math.min(total, 50) : undefined;
}

function requestedSentenceCount(text: string): number | undefined {
  const pattern = /\b(\d{1,2}|bir|iki|uc|dort|bes|alti|yedi|sekiz|dokuz|on)(?:\s*[-–]\s*(\d{1,2}|bir|iki|uc|dort|bes|alti|yedi|sekiz|dokuz|on))?\s+cumle[\p{L}]*\b/giu;
  let highest = 0;
  for (const match of normalized(text).matchAll(pattern)) {
    const start = numberValue(match[1]);
    const end = numberValue(match[2]) ?? start;
    if (start !== undefined && end !== undefined) highest = Math.max(highest, end);
  }
  return highest || undefined;
}

function explicitLineCount(text: string): number | undefined {
  const number = "\\d{1,3}|bir|iki|uc|dort|bes|alti|yedi|sekiz|dokuz|on";
  const pattern = new RegExp(`\\b(${number})\\s*(?:satir|cizgi)[\\p{L}]*\\b`, "giu");
  const matches = [...normalized(text).matchAll(pattern)];
  const highest = Math.max(0, ...matches.map((match) => numberValue(match[1]) || 0));
  return highest > 0 ? Math.min(highest, 100) : undefined;
}

function explicitWordCount(text: string): number | undefined {
  const number = "\\d{1,4}|bir|iki|uc|dort|bes|alti|yedi|sekiz|dokuz|on";
  const pattern = new RegExp(`\\b(${number})\\s*(?:kelime|sozcu[k])[\\p{L}]*\\b`, "giu");
  const matches = [...normalized(text).matchAll(pattern)];
  const highest = Math.max(0, ...matches.map((match) => numberValue(match[1]) || 0));
  return highest > 0 ? Math.min(highest, 2000) : undefined;
}

function classify(value: string): AnswerFormat | undefined {
  const text = normalized(value);
  if (!text) return undefined;
  if (/uzun metin|kompozisyon|deneme yaz|makale yaz|long[- ]text/u.test(text)) return "long-text";
  if (/paragraf|kisa bir yazi|kisa yazi|paragraph/u.test(text)) return "paragraph";
  if (/olay siralama|olaylarin.*sira|event[- ]sequence|sirasina gore sirala/u.test(text)) return "event-sequence";
  if (/karsilastir|benzerlik|farklilik|comparison/u.test(text)) return "comparison";
  if (/numarali liste|numaralandirilmis|numbered[- ]list/u.test(text)) return "numbered-list";
  if (/birden fazla kisa bilgi|kisa bilgiler|madde listesi|liste halinde|item[- ]list|multiple[- ]short/u.test(text)) return "multiple-short-facts";
  if (/tek kelime|tek sozcuk|kisa yanit|kisa cevap|short[- ]answer|nedir/u.test(text)) return "short-answer";
  if (/acikla|aciklama|yorumla|gerekce|explanation/u.test(text)) return "explanation";
  return undefined;
}

function fromQuestionType(value: unknown): AnswerFormat | undefined {
  const type = normalized(value).replace(/_/gu, "-");
  if (!type) return undefined;
  if (["short-answer", "short-response", "tek-kelime"].includes(type)) return "short-answer";
  if (["item-list", "multiple-short-facts", "problem-solution-pair"].includes(type)) return "multiple-short-facts";
  if (["numbered-list", "ordered-list"].includes(type)) return "numbered-list";
  if (["event-sequence", "event-order"].includes(type)) return "event-sequence";
  if (["comparison", "compare"].includes(type)) return "comparison";
  if (["explanation", "reasoned-response"].includes(type)) return "explanation";
  if (["paragraph", "paragraph-writing"].includes(type)) return "paragraph";
  if (["long-text", "essay", "long-form-writing"].includes(type)) return "long-text";
  return classify(type);
}

function layoutFor(format: AnswerFormat): AnswerAreaLayoutKind {
  switch (format) {
    case "short-answer":
      return "compact";
    case "multiple-short-facts":
      return "item-lines";
    case "numbered-list":
      return "numbered-lines";
    case "event-sequence":
      return "sequence-lines";
    case "comparison":
      return "comparison-columns";
    case "paragraph":
      return "paragraph-lines";
    case "long-text":
      return "long-text-lines";
    case "explanation":
    case "custom":
      return "paragraph-lines";
  }
}

function estimatedLines(
  format: AnswerFormat,
  itemCount: number | undefined,
  sentenceCount: number | undefined,
  wordCount: number | undefined
): number {
  let lines: number;
  switch (format) {
    case "short-answer":
      lines = 2;
      break;
    case "multiple-short-facts":
      lines = Math.max(3, itemCount || 3);
      break;
    case "numbered-list":
      lines = Math.max(3, itemCount || 4);
      break;
    case "event-sequence":
      lines = Math.max(4, itemCount || 4);
      break;
    case "comparison":
      lines = Math.max(5, (itemCount || 2) * 2);
      break;
    case "explanation":
      lines = Math.max(5, (itemCount || 1) * 2);
      break;
    case "paragraph":
      lines = Math.max(8, (sentenceCount || 4) * 2);
      break;
    case "long-text":
      lines = Math.max(14, wordCount ? Math.ceil(wordCount / 10) : 14);
      break;
    case "custom":
      lines = 6;
      break;
  }

  if (format !== "paragraph" && sentenceCount) {
    lines = Math.max(lines, sentenceCount * 2);
  }
  if (wordCount) lines = Math.max(lines, Math.ceil(wordCount / 10));
  return lines;
}

function legacyFormat(text: string): AnswerFormat {
  if (/(?:hikâye|hikaye|öykü|kompozisyon|metin|olay)\s+(?:yaz|oluştur|kurgula)|kısa bir yazı|betimley/iu.test(text)) {
    return "paragraph";
  }
  if (/sözcük|kelime|başlık|konusu|anlamını|anlamlarını|nedir|belirtiniz/iu.test(text)) {
    return "short-answer";
  }
  return "explanation";
}

export function recommendAnswerArea(
  question: Question,
  manual: AnswerAreaManualSettings = {}
): AnswerAreaRecommendation {
  const text = [question.text, question.layout?.prompt]
    .filter((part): part is string => typeof part === "string")
    .join(" ");
  const itemCount = requestedItemCount(text);
  const sentenceCount = requestedSentenceCount(text);
  const lineCount = explicitLineCount(text);
  const wordCount = explicitWordCount(text);
  const expectedText = normalized(question.expectedAnswerFormat);
  const expectedFormat = classify(expectedText);
  const ambiguousShortList =
    expectedText.includes("veya") &&
    /kisa yanit|kisa cevap/u.test(expectedText) &&
    /liste|madde/u.test(expectedText);

  let answerFormat: AnswerFormat;
  let decisionBasis: AnswerAreaRecommendation["decisionBasis"];
  if (expectedText) {
    answerFormat = expectedFormat || "custom";
    if (ambiguousShortList && itemCount && itemCount > 1) {
      answerFormat = "multiple-short-facts";
    }
    decisionBasis = "expectedAnswerFormat";
  } else {
    const typeFormat = fromQuestionType(question.questionType);
    if (typeFormat) {
      answerFormat = typeFormat;
      decisionBasis = "questionType";
    } else {
      const instructionFormat = classify(text);
      if (instructionFormat) {
        answerFormat = instructionFormat;
        decisionBasis = "instruction";
      } else if (question.questionType || question.expectedAnswerFormat) {
        answerFormat = "custom";
        decisionBasis = question.expectedAnswerFormat ? "expectedAnswerFormat" : "questionType";
      } else {
        answerFormat = legacyFormat(text);
        decisionBasis = "legacy-default";
      }
    }
  }

  let lines = estimatedLines(answerFormat, itemCount, sentenceCount, wordCount);
  if (lineCount) lines = Math.max(lines, lineCount);

  let layoutKind = layoutFor(answerFormat);
  if (answerFormat === "short-answer" && itemCount && itemCount > 1) {
    layoutKind = "item-lines";
  }
  if (sentenceCount && sentenceCount >= 4 && layoutKind === "compact") {
    layoutKind = "paragraph-lines";
  }
  if ((wordCount || 0) >= 120 || (lineCount || 0) >= 14) {
    layoutKind = "long-text-lines";
  }

  const manualOverrides: string[] = [];
  if (Number.isInteger(manual.lines) && manual.lines! > 0) {
    lines = manual.lines!;
    manualOverrides.push("lines");
  }
  if (manual.layout) {
    layoutKind = manual.layout;
    manualOverrides.push("layout");
  }

  const reasons: string[] = [];
  if (decisionBasis === "expectedAnswerFormat") {
    reasons.push(`Beklenen cevap biçimi öncelikli kullanıldı${expectedText ? ` (${question.expectedAnswerFormat})` : ""}.`);
  } else if (decisionBasis === "questionType") {
    reasons.push(`Soru türü (${question.questionType}) temel alındı.`);
  } else if (decisionBasis === "instruction") {
    reasons.push("Cevap biçimi metadata alanlarında yok; yönergeye göre sınıflandırıldı.");
  } else {
    reasons.push("Yeni metadata yok; eski yönerge tahminiyle uyumlu varsayılan kullanıldı.");
  }
  if (itemCount) reasons.push(`${itemCount} istenen madde dikkate alındı.`);
  if (sentenceCount) reasons.push(`${sentenceCount} cümlelik açık uzunluk talimatı dikkate alındı.`);
  if (wordCount) reasons.push(`${wordCount} kelimelik hedef dikkate alındı.`);
  if (lineCount) reasons.push(`En az ${lineCount} satır talimatı korundu.`);
  if (manualOverrides.length) reasons.push("Öğretmenin manuel ayarı otomatik önerinin üzerine alındı.");

  return {
    answerFormat,
    lines,
    minimumLines: lines,
    layout: {
      kind: layoutKind,
      columns: layoutKind === "comparison-columns" ? 2 : 1,
    },
    decisionBasis,
    requestedItemCount: itemCount,
    reason: reasons.join(" "),
    manualOverrides,
  };
}