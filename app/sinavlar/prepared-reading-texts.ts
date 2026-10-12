import prepared from "./prepared-reading-text-data.json";
import type {ReadingText} from "./reading-bank";
export const preparedReadingTexts = prepared as ReadingText[];
export function missingPreparedTexts(existing: ReadingText[]) {
 const ids=new Set(existing.map(t=>t.id)),contents=new Set(existing.map(t=>t.text.trim()));
 return preparedReadingTexts.filter(t=>!ids.has(t.id)&&!contents.has(t.text.trim()));
}

