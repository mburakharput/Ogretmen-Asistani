import data from './reading-text-blueprint-reviews.json';
import {readingBlueprintVersion} from './reviewed-reading-catalog';
import type {ReadingText} from './reading-bank';
export function textBlueprintReview(text:ReadingText){
 const entry=data.texts.find(r=>r.textId===text.id);
 return {outcomesReviewed:data.outcomesReviewed,entry:entry&&entry.sourceText===text.text&&data.blueprintVersion===readingBlueprintVersion?entry:null,stale:!!entry&&(entry.sourceText!==text.text||data.blueprintVersion!==readingBlueprintVersion)};
}
