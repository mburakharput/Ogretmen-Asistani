import data from './reviewed-visual-question-data.json';
import supplemental from './supplemental-illustration-sources.json';
import {readingIllustration} from './reading-illustrations';
import {approvedBlueprint,approvedBlueprintVersion} from './approved-literacy-catalog';
import type {ReadingText} from './reading-bank';
import type {Question} from './model';
import type {ReviewedSkillResult} from './reading-generation-pipeline';

export const visualQuestionTasks=['a/K01','b/K01','b/K02'].map(id=>'reviewed-reading:approved-2026-10-17:T.O.5.7/'+id);
export const isVisualQuestionTask=(id:string)=>visualQuestionTasks.includes(id);
export const hasVisualQuestions=(id:string)=>isVisualQuestionTask(id)&&data.entries.some(e=>e.records.some(r=>r.taskId===id&&r.status==='ready'&&r.candidates.length));
type VisualRecord=typeof data.entries[number]['records'][number];
export function visualQuestionReview(text:ReadingText,taskId:string){
 const entry=data.entries.find(e=>(e.textId===text.id||supplemental.some(s=>s.id===e.textId))&&e.sourceText===text.text)
   ||data.entries.find(e=>e.textId===text.id);
 const record=entry?.records.find(r=>r.taskId===taskId);
 const empty={entry:null as typeof data.entries[number]|null,record:null as VisualRecord|null,status:'pending' as 'pending'|'failed'|'unsupported'|'ready',reason:'Bu metnin görseli için içerik incelemesi henüz yapılmadı.'};
 if(!entry||!record)return empty;
 const image=text.image||readingIllustration(text)?.image;
 if(text.grade!==5||entry.sourceText!==text.text||data.catalogueVersion!==approvedBlueprintVersion||!approvedBlueprint(taskId)||!image||image.id!==entry.sourceImage.id||image.src!==entry.sourceImage.src||image.width!==entry.sourceImage.width||image.height!==entry.sourceImage.height)
  return {...empty,status:'failed' as const,reason:'Metin veya görsel değişmiş; görsel soruları yeniden incelenmeli.'};
 if(record.status==='unsupported')return {...empty,entry,status:'unsupported' as const,reason:record.reason};
 if(record.status!=='ready'||!record.candidates.length||record.candidates.some(c=>!c.id||!c.question.trim()||!c.answer.trim()||!c.criteria.length||c.observations.length<2))return {...empty,status:'failed' as const,reason:'Görselin soru, cevap veya gözlem kaydı eksik.'};
 return {entry,record,status:'ready' as const,reason:record.reason};
}
export function visualQuestionCandidates(text:ReadingText,taskId:string){
 return visualQuestionReview(text,taskId).record?.candidates.map(c=>({...c,id:`${text.id}:${taskId}:${c.id}`}))||[];
}
export function visualQuestion(text:ReadingText,taskId:string,type='short-open',variation='standard',candidateId?:string):ReviewedSkillResult{
 const review=visualQuestionReview(text,taskId),blueprint=approvedBlueprint(taskId);
 const base={skillId:blueprint?.skillId||'',questionType:type,prompt:'',answer:'',criteria:[],evidence:''};
 const candidate=visualQuestionCandidates(text,taskId).find((c,i)=>candidateId?c.id===candidateId:i===0);
 if(!candidate||!review.entry||type!=='short-open'||variation!=='standard')return {...base,supported:false,reason:candidate?'Bu görsel kaydı yalnız kısa açık uçlu cevap biçiminde kullanılabilir.':review.reason};
 return {...base,supported:true,reason:'',prompt:candidate.question,answer:candidate.answer,criteria:candidate.criteria,maxPoints:10,evidence:'Görselde incelenen ayrıntılar: '+candidate.observations.join('; '),
  images:[{...review.entry.sourceImage,name:'Soruya ait görsel'}],
  visualTarget:{textId:review.entry.textId,taskId,candidateId:candidate.id,repeatGroup:`${review.entry.sourceImage.id}:${candidate.repeatGroup}`,sourceText:text.text,imageId:review.entry.sourceImage.id,imageSrc:review.entry.sourceImage.src},
  modelUsed:'controlled-reviewed-visual',generationReview:{version:data.version,status:'structural-checks-passed',checks:{textGrounding:true},reason:'Görsel sürümü ve kayıtlı gözlemler kontrol edildi. Görsel metinsiz sunulur; soru taslağı öğretmen onayı bekler.',evidence:candidate.observations}};
}

// Conditional visual blueprints become paper tasks only with the reviewed
// visual packet. Unreviewed records retain their original material requirement.
export function validVisualQuestion(q:Pick<Question,'visualTarget'|'images'|'sharedPassage'|'taskTemplateIds'>){
 const t=q.visualTarget;if(!t||q.sharedPassage||q.images?.length!==1||!q.taskTemplateIds?.includes(t.taskId))return false;
 const entry=data.entries.find(e=>e.textId===t.textId&&e.sourceText===t.sourceText);
 const record=entry?.records.find(r=>r.taskId===t.taskId&&r.status==='ready');
 const candidate=record?.candidates.find(c=>t.candidateId.endsWith(':'+c.id));
 const image=q.images[0];
 return !!entry&&!!candidate&&t.imageId===entry.sourceImage.id&&t.imageSrc===entry.sourceImage.src&&image.id===t.imageId&&image.src===t.imageSrc&&image.width===entry.sourceImage.width&&image.height===entry.sourceImage.height&&t.repeatGroup===`${entry.sourceImage.id}:${candidate.repeatGroup}`;
}
