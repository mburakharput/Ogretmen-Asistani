import {recordedReadingDrafts,recordedReadingQuestion} from './recorded-reading-questions';
import {questionErrors,type Question} from './model';
import {questionTypeCatalog} from './outcome-skill-catalog';
import {readingPassage,type ReadingText} from './reading-bank';
import type {QuestionVariationId} from './question-variations';
import {approvedBlueprint} from './approved-literacy-catalog';

export type ReadingQuestionDraft={question:Question;evidence:string;checked:boolean;touched?:boolean};

// Selection previews are derived, not appended to component state. Only an
// edit/check action needs state; revisiting a blueprint preserves those edits.
export function recordedReadingSelection({passage,year,taskId,taskName,skillId,questionType,variationId}:{passage:ReadingText;year:string;taskId:string;taskName:string;skillId:string;questionType:string;variationId:QuestionVariationId}){
 const drafts:ReadingQuestionDraft[]=[],issues:{id:string;reason:string;failed:boolean}[]=[];
 for(const candidate of recordedReadingDrafts(passage,taskId)){
  try{
   const item=recordedReadingQuestion(passage,taskId,questionType,variationId,candidate.id);
   if(!item.supported){issues.push({id:taskId,reason:item.reason,failed:false});continue;}
   const criteria=item.criteria,totalPoints=item.maxPoints||10;
   const question:Question={id:`recorded-${candidate.id}-${item.generationReview?.version||'unversioned'}-${year}-${questionType}-${variationId}`,subject:'Türkçe',grade:passage.grade,program:year,name:taskName,taskTemplateIds:[taskId],outcome:approvedBlueprint(taskId)?.outcomeCode||skillId.replace('reviewed-reading-skill:','').split('/')[0],skillIds:[skillId],questionType:item.questionType,expectedAnswerFormat:questionTypeCatalog.find(t=>t.id===item.questionType)!.expectedAnswerFormat,questionVariationId:variationId,layout:item.layout,images:item.images,visualTarget:item.visualTarget,punctuationTarget:item.punctuationTarget,readingTextId:passage.id,text:item.prompt,answer:item.answer,rubric:criteria.map((c,n)=>`${c}: ${Math.floor(totalPoints/criteria.length)+(n<totalPoints%criteria.length?1:0)} puan`).join('\n'),points:totalPoints,source:[passage.title,passage.author,passage.source].filter(Boolean).join(' · '),approved:false,generationReview:item.generationReview,generationModel:item.modelUsed,directTarget:item.directTarget,reviewedTarget:item.reviewedTarget,readingTaskPacket:item.readingTaskPacket,sharedPassage:item.visualTarget||item.punctuationTarget?undefined:item.readingStimulus||readingPassage(passage,passage.id)};
   const errors=questionErrors(question);if(errors.length)throw Error(errors.join(' '));
   drafts.push({question,evidence:item.evidence,checked:false});
  }catch(error){issues.push({id:taskId,reason:error instanceof Error?error.message:'Kayıtlı soru açılamadı.',failed:true});}
 }
 return {drafts,issues};
}

export function selectionDrafts(previews:ReadingQuestionDraft[],edits:ReadingQuestionDraft[],saved:Question[]){
 return previews.map(preview=>{
  const edited=edits.find(d=>d.question.id===preview.question.id);if(edited&&edited.question.sharedPassage?.text===preview.question.sharedPassage?.text)return edited;
  const packet=preview.question.readingTaskPacket;
  const packetMatches=(q:Question)=>!packet||!!q.readingTaskPacket&&q.readingTaskPacket.candidateId===packet.candidateId&&q.readingTaskPacket.version===packet.version&&q.readingTaskPacket.sourceText===packet.sourceText;
  const stored=saved.find(q=>packetMatches(q)&&(q.id===preview.question.id||!!q.generationReview&&q.generationReview.version===preview.question.generationReview?.version)&&q.readingTextId===preview.question.readingTextId&&q.sharedPassage?.text===preview.question.sharedPassage?.text&&q.text===preview.question.text&&q.taskTemplateIds?.includes(preview.question.taskTemplateIds![0])&&q.questionType===preview.question.questionType&&(q.questionVariationId||'standard')===(preview.question.questionVariationId||'standard'));
  return stored?{...preview,question:stored}:preview;
 });
}
