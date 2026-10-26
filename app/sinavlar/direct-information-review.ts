import pilot from './direct-information-pilot.json';
import reviewed from './direct-information-reviews.json';
import {directCandidate,validateDirectAnalysis,type Analysis,type Direction} from './direct-information-targets';
import {readingBlueprintVersion,readingBlueprint} from './reviewed-reading-catalog';
import type {ReadingText} from './reading-bank';
import type {ReviewedSkillResult} from './reading-generation-pipeline';

export const isDirectInformationTask=(id:string)=>!!readingBlueprint(id)&&readingBlueprint(id)?.componentId==='T.O.5.6/b';
// Only individually reviewed source snapshots belong here. New texts stay unreviewed.
const analyses:Analysis[]=[pilot as Analysis,...reviewed.analyses as Analysis[]];
export function directInformationReview(text:ReadingText){
 const saved=analyses.find(a=>a.textId===text.id);
 if(!saved)return {analysis:null,reason:'Bu metnin doğrudan bilgi hedefleri henüz incelenmedi.',failed:false};
 try{
  if(text.grade!==5)throw Error('Sınıf düzeyi değişmiş; hedefler yeniden incelenmeli.');
  const analysis=validateDirectAnalysis(saved,text,readingBlueprintVersion);
  return {analysis,reason:'Metnin bütün paragrafları ve altı doğrudan bilgi alanı incelendi. Sorular öğretmen kontrolü bekler.',failed:false};
 }catch(error){return {analysis:null,reason:error instanceof Error?error.message:'Hedef incelemesi açılamadı.',failed:true};}
}
export function directInformationCandidates(text:ReadingText,taskId:string){
 const {analysis}=directInformationReview(text);
 return analysis?analysis.targets.flatMap(t=>(t.kind==='definition'?['explanation-to-concept','concept-to-explanation'] as Direction[]:['standard'] as Direction[]).map(d=>directCandidate(analysis,t.id,d))).filter(c=>c.taskId===taskId):[];
}
export function directInformationQuestion(text:ReadingText,taskId:string,type='short-open',variation='standard',id?:string):ReviewedSkillResult{
 const review=directInformationReview(text),candidate=directInformationCandidates(text,taskId).find((c,i)=>id?c.id===id:i===0);
 const base={skillId:'reviewed-reading-skill:T.O.5.6/b',questionType:type,prompt:'',answer:'',criteria:[],evidence:''};
 if(!candidate||type!=='short-open'||variation!=='standard')return {...base,supported:false,reason:review.analysis?'Seçilen hedef veya soru biçimi uygun değil.':review.reason};
 return {...base,supported:true,reason:'',prompt:candidate.question,answer:candidate.answer,criteria:candidate.criteria,evidence:candidate.evidence,modelUsed:'controlled-direct-information',directTarget:{targetId:candidate.targetId,direction:candidate.direction,repeatGroup:candidate.repeatGroup,sourceText:text.text,evidence:candidate.evidence,start:candidate.start,end:candidate.end},generationReview:{version:readingBlueprintVersion,status:'structural-checks-passed',checks:{textGrounding:true},reason:'Kaynak ve hedef dayanakları doğrulandı. Model kullanılmadı; öğretmen onayı bekler.',evidence:[candidate.evidence]}};
}
