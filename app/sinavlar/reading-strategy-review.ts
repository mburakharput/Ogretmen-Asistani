import reviews from './reading-strategy-text-reviews.json';
import data from './reading-strategy-packages.json';
import {readingBlueprintVersion} from './reviewed-reading-catalog';
import type {ReadingText} from './reading-bank';
export function readingStrategyReview(text:ReadingText){
 const entry=reviews.texts.find(t=>t.textId===text.id);
 const current=entry?.sourceText===text.text&&reviews.blueprintVersion===readingBlueprintVersion;
 return {entry:current?entry:null,stale:!!entry&&!current,packages:current?data.packages.filter(p=>p.materials.some(m=>m.textId===text.id&&m.sourceText===text.text)):[]};
}
export function availableReadingStrategyPackages(passages:ReadingText[]){
 return data.packages.filter(p=>p.materials.every(m=>passages.some(t=>t.id===m.textId&&t.text===m.sourceText)));
}
