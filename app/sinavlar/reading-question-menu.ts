import {isReviewedLiteracyQuestionTask,reviewedLiteracyQuestionReview} from './reviewed-literacy-questions';
import {isVisualQuestionTask,visualQuestionReview} from './reviewed-visual-questions';
import {isDirectInformationTask,directInformationReview,directInformationCandidates} from './direct-information-review';
import type {ReadingText} from './reading-bank';
import {textSkills,generationTypes,unavailableReason} from './text-skill-generation';
import {resolveTaskTemplatesForSkill} from './grade5-question-skill-resolution';
import {officialGradeFiveOutcomes} from './meb-2026-official-catalog';
import {readingQuestionOptions} from './reading-question-options';
import {surfaceMeaningReview,isSurfaceMeaningTask} from './surface-meaning-review';
import {textBlueprintReview} from './reading-text-blueprint-review';
import {readingStrategyReview} from './reading-strategy-review';
import {blueprintSupportsGenre} from './reviewed-reading-catalog';
import {knownCharacterEffectItems} from './automatic-character-effect';
import {characterEffectTaskId} from './character-effect-questions';
import {isProcessReadingTask,processReadingReview} from './reading-process-questions';

export type ReadingMenuStatus='ready'|'unsupported'|'needs-material'|'pending'|'failed';
// Display the whole catalog. This does not grant permission to generate a task.
export function readingQuestionMenu(passage:ReadingText){
 const available=readingQuestionOptions(passage);
 const surface=surfaceMeaningReview(passage),first=textBlueprintReview(passage),strategy=readingStrategyReview(passage);
 const process=processReadingReview(passage);
 return textSkills(passage.grade).flatMap(skill=>resolveTaskTemplatesForSkill(skill.id).flatMap(task=>{
  const ids=task.layer==='pilot'?task.template.sourceProcessComponentIds:task.template.processComponentIds;
  const outcome=officialGradeFiveOutcomes.find(o=>o.code===skill.outcomeCode);
  const components=ids.length?ids:outcome&&!outcome.processComponents.length?[outcome.code]:[skill.outcomeCode];
  const eligible=available.find(o=>o.skill.id===skill.id&&o.task.template.id===task.template.id);
  const formats=eligible?.formats||generationTypes(skill.id,task.template.id).filter(f=>f.id!=='visual-annotation');
  const base={skill,task,components,formats};
  const row=(status:ReadingMenuStatus,reason:string,candidateCount=0,canPrepare=false)=>({...base,status,reason,candidateCount,canPrepare});
  if(isVisualQuestionTask(task.template.id)){
   const review=visualQuestionReview(passage,task.template.id);
   return [row(review.status,review.reason,review.record?.candidates.length||0,!!review.record)];
  }
  if(isReviewedLiteracyQuestionTask(task.template.id)){
   const review=reviewedLiteracyQuestionReview(passage,task.template.id);
   return [row(review.status,review.reason,review.record?.candidates.length||0,!!review.record)];
  }
  if(isDirectInformationTask(task.template.id)){
   const review=directInformationReview(passage),targets=directInformationCandidates(passage,task.template.id);
   const count=new Set(targets.map(t=>t.targetId)).size;
   return [count?row('ready',review.reason,count,true):row(!review.analysis?(review.failed?'failed':'pending'):review.analysis.status==='needs-material'?'needs-material':review.analysis.status==='analysis-failed'?'failed':'unsupported',!review.analysis?review.reason:'İncelemede bu kurguya uygun açık hedef bulunmadı.')];
  }
  if(isProcessReadingTask(task.template.id)){
   const r=process.entry?.records.find(r=>r.taskId===task.template.id);
   if(!r)return [row('pending',process.stale?'Metin veya kurgu değişmiş; görev paketleri yeniden incelenmeli.':'Bu metin için incelenmiş görev paketi yok.')];
   return [r.drafts.length?row('ready',r.reason,r.drafts.length,true):row(r.status==='pending'?'pending':r.status==='needs-material'?'needs-material':'unsupported',r.reason)];
  }
  if(isSurfaceMeaningTask(task.template.id)){
   const record=surface.entry?.records.find(r=>r.taskId===task.template.id);
   if(!record)return [row('pending',surface.stale?'Metin, görsel, sınıf veya kurgu sürümü değişmiş; yeniden inceleme gerekiyor.':'Bu metin için bu kurgu henüz incelenmedi. Hazır soru olup olmadığı bilinmiyor.')];
   if(record.status==='ready-draft'&&record.drafts.length&&eligible)return [row('ready',record.reason,record.drafts.length,true)];
   return [row(record.status==='needs-material'?'needs-material':'unsupported',record.reason)];
  }
  if(task.template.id===characterEffectTaskId){
   const items=knownCharacterEffectItems(passage.id,passage.text,'behavior-and-effect');
   return [items?.length&&eligible?row('ready','Bu kaynak sürümüne bağlı kayıtlı davranış–etki soruları var; öğretmen kontrolü bekler.',items.length,true):row('pending','Bu metin sürümü için incelenmiş davranış–etki kaydı yok. Hazır kayıt eklenene kadar soru hazırlanmaz.')];
  }
  const firstRecord=first.entry?.records.find(r=>r.taskId===task.template.id);
  if(firstRecord)return [row('needs-material','Bu metin tek başına yeterli değil. Gereken: '+firstRecord.missingRequirements.join('; ')+'.')];
  const strategyRecord=strategy.entry?.records.find(r=>r.taskId===task.template.id);
  if(strategyRecord)return [row(strategyRecord.status==='unsupported'?'unsupported':'needs-material',strategyRecord.reason)];
  if(task.template.id.startsWith('reviewed-reading:')&&!blueprintSupportsGenre(task.template.id,passage.genre))return [row('unsupported','Bu kurgu seçilen metnin türüne uygun değil.')];
  const reason=unavailableReason(skill.id,passage,task.template.id);
  if(reason)return [row('needs-material',reason)];
  if(!eligible){
   const extra=task.template.id.startsWith('reviewed-reading:')?task.template.material.kind!=='reviewed-single-text':!['metin-veya-görsel-kaynak','bilinmeyen-sözcüklü-kısa-paragraf','bilinmeyen-sözcüklü-üç-cümlelik-bölüm'].includes(task.template.material.kind);
   return [row(extra?'needs-material':'pending',extra?'Bu kurgu için ek materyal, öğrenci ürünü veya süreç kanıtı gerekiyor. Tek metinden hazır soru olarak sunulmaz.':'Bu metin için gerekli aday eşleştirmesi veya söz varlığı incelemesi henüz tamamlanmadı.')];
  }
  return [row('pending','Bu metin–kurgu için incelenmiş hazır soru kaydı yok. Kayıt eklenene kadar soru hazırlanmaz.')];
 }));
}
export type ReadingQuestionMenuOption=ReturnType<typeof readingQuestionMenu>[number];
export function readingMenuOutcomeLabel(options:ReadingQuestionMenuOption[]){
 const ready=options.filter(o=>o.status==='ready'&&o.canPrepare).reduce((sum,o)=>sum+o.candidateCount,0);
 if(ready)return `${ready} hazır soru${options.some(o=>o.status==='pending')?' · İnceleme sürüyor':''}`;
 if(options.some(o=>o.status==='failed'))return 'İnceleme tamamlanamadı';
 if(options.some(o=>o.status==='pending'))return 'İnceleme bekliyor';
 if(options.some(o=>o.status==='needs-material'))return 'Ek materyal gerekli';
 return 'İncelendi · Bu metne uygun değil';
}
export function readingMenuComponentState(options:ReadingQuestionMenuOption[]){
 const ready=options.filter(o=>o.status==='ready').length;
 const pending=options.some(o=>o.status==='pending'||o.status==='failed');
 return {ready,total:options.length,tone:ready?'green' as const:pending?'neutral' as const:'red' as const,label:ready?`${ready}/${options.length} kurguda hazır soru`:pending?'İnceleme bekliyor':'Şu anda soru hazırlanamaz'};
}
