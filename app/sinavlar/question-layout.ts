import {registeredReadingImage} from './reading-illustrations';

export type QuestionImage = {
  id: string;
  src: string;
  width: number;
  height: number;
  name: string;
};

export type QuestionLayout = {
  kind: "standard" | "word-meanings" | "definition-words" | "text-types" | "puzzle-rows" | "puzzle-columns" | "puzzle-crossword";
  prompt: string;
  entries: string[];
  imageLayout: "auto" | "side" | "below";
  imageWidth?: number;
  puzzle?: PuzzleEntry[];
  hideUnusedPuzzleCells?: boolean;
  puzzleClueSide?: "left" | "right";
};

export type PuzzleEntry = { clue: string; answer: string; revealed: number[] };

export const imageMarker = /\[\[GORSEL:([a-zA-Z0-9-]+)\]\]/g;

export function cleanImageMarkers(text: string): string {
  return text.replace(imageMarker, "").trim();
}

export function inferQuestionLayout(text: string): QuestionLayout | undefined {
  const clean = cleanImageMarkers(text);
  // Yönergenin sonundaki açık sözcük listesi; okuma metninden sözcük tahmin etmez.
  const inline = /((?:anlamlarını|anlamını|anlamlarını\s+veya\s+[^:]+)\s*(?:yazınız|yazın|açıklayınız|açıklayın))\s*:\s*([^\n]+)\s*$/iu.exec(clean);
  if (inline) {
    const list = inline[2].replace(/\s*\(\d+(?:[.,]\d+)?\s*puan\)\s*$/iu, "").replace(/[.!]\s*$/u, "");
    const entries = list.split(/[,;|]/u).map(value=>value.trim().replace(/^[“"‘']|[”"’']$/gu, "")).filter(Boolean);
    if (entries.length && entries.length <= 12 && entries.every(value=>/^[\p{L}\s’'-]{1,60}$/u.test(value))) {
      return {kind:"word-meanings",prompt:clean.slice(0,inline.index)+inline[1]+".",entries,imageLayout:"auto"};
    }
  }
  const words = /(?:^|\n)\s*(?:Sözcükler|Kelimeler)\s*:\s*([^\n]+)/iu.exec(clean);
  if (words && /anlam|açıkla/iu.test(clean)) {
    const entries = words[1].split(/[,;|]/).map(v => v.trim()).filter(Boolean);
    if (entries.length >= 1 && entries.length <= 12 && entries.every(v => v.length <= 60)) {
      return { kind: "word-meanings", prompt: clean.replace(words[0], "").trim(), entries, imageLayout: "auto" };
    }
  }
  const definitions = /(?:^|\n)\s*(?:Sözcüğün Anlamı|Sözcüklerin Anlamları|Anlamlar)\s*(?:\|\s*Sözcük)?\s*:?\s*\n/iu.exec(clean);
  if (definitions && /sözcükleri.*(?:bul|yaz)|kelimeleri.*(?:bul|yaz)/iu.test(clean.slice(0, definitions.index))) {
    const entries = clean.slice(definitions.index + definitions[0].length).split(/\n+/)
      .map(v => v.replace(/\|\s*$/, "").trim()).filter(v => v && !/^Sözcük$/iu.test(v));
    if (entries.length > 0 && entries.length <= 12 && entries.every(v => v.length < 400)) {
      return { kind: "definition-words", prompt: clean.slice(0, definitions.index).trim(), entries, imageLayout: "auto" };
    }
  }
  const pieces = clean.split(/(?:^|\n)\s*\[\[METIN\]\]\s*\n?/u);
  if (pieces.length >= 3 && /tür|türü|türde/iu.test(pieces[0])) {
    return { kind: "text-types", prompt: pieces[0].trim(), entries: pieces.slice(1).map(v => v.trim()).filter(Boolean), imageLayout: "auto" };
  }
  const paragraphs = clean.split(/\n\s*\n/).map(v => v.trim()).filter(Boolean);
  if (paragraphs.length >= 3 && paragraphs.length <= 5 &&
      /metinlerin.*(?:tür|türde)|hangi türde.*(?:yaz|metin)/iu.test(paragraphs[0]) &&
      paragraphs.slice(1).every(p => p.length >= 70)) {
    return { kind: "text-types", prompt: paragraphs[0], entries: paragraphs.slice(1), imageLayout: "auto" };
  }
  if (paragraphs.length >= 2 && paragraphs.length <= 13 &&
      /(?:tanımları|anlamları).*veril|verilen.*(?:tanım|anlam)/iu.test(paragraphs[0]) &&
      /(?:sözcük|kelime).*?(?:bul|yaz)/iu.test(paragraphs[0]) &&
      paragraphs.slice(1).every(p => p.length >= 5 && p.length <= 400)) {
    return { kind: "definition-words", prompt: paragraphs[0], entries: paragraphs.slice(1), imageLayout: "auto" };
  }
  return undefined;
}

export function validQuestionImage(image: unknown): image is QuestionImage {
  if (!image || typeof image !== "object") return false;
  const value = image as QuestionImage;
  return typeof value.id === "string" && typeof value.name === "string" &&
    typeof value.src === "string" && (/^data:image\/(?:png|jpeg|webp);base64,[A-Za-z0-9+/=]+$/.test(value.src)||registeredReadingImage(value)) &&
    value.src.length <= 1600000 && Number.isFinite(value.width) && value.width > 0 &&
    Number.isFinite(value.height) && value.height > 0;
}

export async function makeQuestionImage(
  source: Blob | string,
  name = "Soru görseli"
): Promise<QuestionImage> {
  const url = typeof source === "string" ? source : URL.createObjectURL(source);
  try {
    const image = new Image();
    image.src = url;
    await image.decode();
    const scale = Math.min(1, 1400 / Math.max(image.naturalWidth, image.naturalHeight));
    const canvas = document.createElement("canvas");
    canvas.width = Math.max(1, Math.round(image.naturalWidth * scale));
    canvas.height = Math.max(1, Math.round(image.naturalHeight * scale));
    const context = canvas.getContext("2d");
    if (!context) throw new Error("Görsel işlenemedi.");
    context.fillStyle = "white";
    context.fillRect(0, 0, canvas.width, canvas.height);
    context.drawImage(image, 0, 0, canvas.width, canvas.height);
    const result = {
      id: crypto.randomUUID(), src: canvas.toDataURL("image/jpeg", 0.9),
      width: canvas.width, height: canvas.height, name,
    };
    if (!validQuestionImage(result)) throw new Error("Görsel çok büyük; daha küçük bir görsel seç.");
    return result;
  } finally {
    if (typeof source !== "string") URL.revokeObjectURL(url);
  }
}

export function resolveQuestionLayout(layout: QuestionLayout | undefined, text: string): QuestionLayout | undefined {
  if (layout && layout.kind !== "standard") return layout;
  const inferred = inferQuestionLayout(text);
  return inferred ? {...layout,...inferred,imageLayout:layout?.imageLayout || inferred.imageLayout,imageWidth:layout?.imageWidth} : layout;
}
