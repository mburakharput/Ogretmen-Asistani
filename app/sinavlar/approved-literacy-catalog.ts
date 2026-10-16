import data from './approved-literacy-blueprints.json';
import {officialGradeFiveOutcomes} from './meb-2026-official-catalog';
import type {PilotSkill, PilotTaskDraft} from './grade5-question-variety-pilot';
import type {ReadingText} from './reading-bank';

export const approvedBlueprintVersion=data.version;
export const approvedBlueprints=data.records;
export const isApprovedLiteracyOutcome=(code:string)=>/^T\.[OY]\.5\.\d+$/.test(code);
export function approvedBlueprint(id:string){return approvedBlueprints.find(r=>r.id===id);}
export function isApprovedLiteracyTask(id:string){return !!approvedBlueprint(id);}
export function approvedGenreSupported(id:string,genre:ReadingText['genre']){return approvedBlueprint(id)?.genres.includes(genre)??false;}
export const approvedFormatInstructions:Record<string,string>={
 'short-open':'Kısa ve anlamca yeterli cevap; zorunlu uzunluk veya gereksiz gerekçe yoktur.',
 'bullet-list':'İlgili bilgileri maddelerle belirtme; sayı kaynakta gerçek dayanaklara göre belirlenir.',
 'table-entry':'Hedef davranışı gösteren tablo; öğrencinin seçmesi gereken ölçütü veya üretmesi gereken grup adını hazır verme.',
 'text-rewrite':'Kaynak bağlamını koruyarak seçilen bakış açısıyla dönüştürme/yeniden ifade; genişletme veya daraltma hedefi seçilen kurguya göre belirlenir.',
 'paragraph':'Seçilen yazma/özetleme davranışına uygun bütünlüklü yazılı ürün; sabit uzunluk yoktur.',
};
export const approvedLiteracySkills:PilotSkill[]=officialGradeFiveOutcomes.filter(o=>isApprovedLiteracyOutcome(o.code)).flatMap(o=>{
 const anchors=o.processComponents.length?o.processComponents.map(c=>({id:c.id,text:c.text})): [{id:'outcome:'+o.code,text:o.title}];
 return anchors.map(c=>{
  const rows=approvedBlueprints.filter(r=>r.componentId===c.id);
  return {id:rows[0].skillId,outcomeCode:o.code,sourceProcessComponentIds:o.processComponents.length?[c.id]:[],assessmentAnchor:o.processComponents.length?'process-component' as const:'learning-outcome' as const,
   measurableBehavior:c.text,assessedScope:c.text,legacySkillIds:[],priorVarietySkillIds:[],taskIds:rows.map(r=>r.id)};
 });
});
export const approvedLiteracyTasks:PilotTaskDraft[]=approvedBlueprints.map(r=>{
 const criteria=r.criteria.map((criterion,i)=>({criterion,weight:Math.floor(100/r.criteria.length)+(i<100%r.criteria.length?1:0)}));
 const process=r.materialMode==='process';
 return {id:r.id,outcomeCode:r.outcomeCode,pilotSkillId:r.skillId,sourceProcessComponentIds:r.componentId.startsWith('outcome:')?[]:[r.componentId],
  templateStatus:'generator-template',templateSlots:['{metin}','{metindekiDayanak}'],description:r.title,
  material:{kind:r.materialMode==='single-text'?'reviewed-single-text':'approved-additional-material',specification:r.guidance},
  mentalOperation:r.operation,instructionTemplate:r.exampleQuestion??'Uygun materyal bekleniyor; bu kayıt için soru üretilmez.',expectedStudentBehavior:r.operation,
  evaluationEvidence:r.criteria,scoringCriteria:criteria,suitableExamTypes:['written'],evaluationEnvironment:r.outcomeCode==='T.O.5.2'?'reading-aloud-station':process?'process-observation':'written-task',
  scoringApproach:process?'process-observation-checklist':'answer-key-and-evidence',responseFormatIds:r.responseFormatIds,
  responseVariants:r.responseFormatIds.map(responseFormatId=>({responseFormatId,instruction:approvedFormatInstructions[responseFormatId],expectedAnswer:r.exampleAnswer??'Materyal ve somut cevap anahtarı henüz hazırlanmadı.',scoringApproach:process?'process-observation-checklist' as const:'answer-key-and-evidence' as const,scoringCriteria:criteria,answerArea:{kind:responseFormatId==='table-entry'?'structured-table':'short-text',fields:[{id:'answer',label:'Cevap',required:true}],interaction:'text-entry' as const}})),
  requiresMultipleApplications:r.requiresMultipleApplications,ordinaryPaperQuestionEligible:r.ordinaryPaperQuestionEligible};
});
