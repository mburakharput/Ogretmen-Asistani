import type {Question} from './model';

const prediction=(q:Question)=>q.taskTemplateIds?.some(id=>id.startsWith('reviewed-reading:T.O.5.4:'));

// A prediction task must not share an exam with a question revealing its
// source's continuation. Other questions using exactly the same stop are OK.
export function compatibleReadingStimuli(a:Question,b:Question){
 const revealsPunctuation=(q:Question,other:Question)=>!!q.punctuationTarget&&(q.punctuationTarget.sourceText===other.sharedPassage?.text||q.punctuationTarget.sourceText===other.punctuationTarget?.sourceText);
 if(revealsPunctuation(a,b)||revealsPunctuation(b,a))return false;
 if(a.visualTarget&&b.visualTarget&&a.visualTarget.repeatGroup===b.visualTarget.repeatGroup)return false;
 const revealsVisualSource=(visual:Question,other:Question)=>!!visual.visualTarget&&!!other.sharedPassage?.text&&(visual.visualTarget.sourceText===other.sharedPassage.text||visual.readingTextId===other.readingTextId);
 if(revealsVisualSource(a,b)||revealsVisualSource(b,a))return false;
 if(a.reviewedTarget&&b.reviewedTarget&&a.reviewedTarget.repeatGroup===b.reviewedTarget.repeatGroup&&a.reviewedTarget.sourceText===b.reviewedTarget.sourceText)return false;
 if(a.directTarget&&b.directTarget&&a.directTarget.repeatGroup===b.directTarget.repeatGroup&&a.directTarget.sourceText===b.directTarget.sourceText)return false;
 if(!prediction(a)&&!prediction(b))return true;
 const sameSource=!!a.readingTextId&&a.readingTextId===b.readingTextId||
  !!a.readingTaskPacket?.sourceText&&(a.readingTaskPacket.sourceText===b.readingTaskPacket?.sourceText||a.readingTaskPacket.sourceText===b.sharedPassage?.text)||
  !!b.readingTaskPacket?.sourceText&&b.readingTaskPacket.sourceText===a.sharedPassage?.text;
 if(!sameSource)return true;
 return !!prediction(a)&&!!prediction(b)&&!!a.sharedPassage?.text&&a.sharedPassage.text===b.sharedPassage?.text&&a.sharedPassage.id===b.sharedPassage?.id;
}

export function compatibleReadingSelection(question:Question,selected:Question[]){
 return selected.every(other=>compatibleReadingStimuli(question,other));
}

export function selectCompatibleReadingQuestions(pool:Question[],requirements:Array<{outcome:string;count:number}>){
 const selected:Question[]=[];
 for(const r of requirements){
  let count=0;
  for(const q of pool){
   if(count>=r.count)break;
   if(q.outcome!==r.outcome||selected.some(other=>other.id===q.id)||!compatibleReadingSelection(q,selected))continue;
   selected.push({...q});count++;
  }
 }
 return selected;
}
