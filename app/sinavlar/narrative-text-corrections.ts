import corrections from "./narrative-text-corrections.json";
import type {ReadingText} from "./reading-bank";
export function narrativeCorrections(existing:ReadingText[]){
 return existing.filter(t=>corrections.some(c=>c.id===t.id&&c.previousText===t.text));
}
export function correctNarrativeTexts(existing:ReadingText[]){
 return existing.map(t=>{const c=corrections.find(c=>c.id===t.id&&c.previousText===t.text);return c?{...t,text:c.text,preparationNotes:c.preparationNotes}:t;});
}
