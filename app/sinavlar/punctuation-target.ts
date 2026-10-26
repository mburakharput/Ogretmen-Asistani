import type {Question} from './model';
import data from './reviewed-writing-conventions-data.json';

export type PunctuationTarget={textId:string;sourceText:string;start:number;end:number;original:string;masked:string;mode:string;holes:Array<{offset:number;mark:string}>};
export function validPunctuationTarget(target:PunctuationTarget){
 if(!['rewrite','fill'].includes(target.mode)||target.sourceText.slice(target.start,target.end)!==target.original)return false;
 const holes=[...target.original.matchAll(/[.,:;’'!?]/gu)].map(m=>({offset:m.index,mark:m[0]}));
 return holes.length>=2&&JSON.stringify(holes)===JSON.stringify(target.holes)&&target.masked===target.original.replace(/[.,:;’'!?]/gu,target.mode==='fill'?'(   )':'');
}
export function validPunctuationQuestion(q:Question){
 const t=q.punctuationTarget;
 if(!t||q.sharedPassage||q.readingTextId!==t.textId||!validPunctuationTarget(t))return false;
 const entry=data.entries.find(e=>e.textId===t.textId&&e.sourceText===t.sourceText);
 return !!entry?.records.some(r=>q.taskTemplateIds?.includes(r.taskId)&&r.candidates.some(c=>'punctuationTarget' in c&&JSON.stringify(c.punctuationTarget)===JSON.stringify(t)&&c.question===q.text));
}
