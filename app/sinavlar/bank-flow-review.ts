import revisions from './bank-flow-revisions.json';
import type {ReadingText} from './reading-bank';

// Exact prior bodies only. Titles, identities and personal text edits survive.
export function applyBankFlowReview(text:ReadingText):ReadingText{
 const revision=revisions.find(r=>r.id===text.id&&r.previousText===text.text);
 return revision?{...text,text:revision.text,preparationNotes:revision.preparationNotes}:text;
}
