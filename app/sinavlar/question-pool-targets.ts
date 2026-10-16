import {hasProcessReadingPacket} from "./reading-process-questions";
import {officialGradeFiveOutcomes} from './meb-2026-official-catalog';
import {resolveSkillsForOutcome,resolveTaskTemplatesForSkill} from './grade5-question-skill-resolution';
import {responseFormats} from './grade5-question-variety-catalog';
import {questionTypeCatalog} from './outcome-skill-catalog';
import {questionErrors,type Question} from './model';
export const minimumQuestionsPerScope=10;
export function detailedQuestionCoverage(questions:Question[],year?:string){
 return officialGradeFiveOutcomes.map(outcome=>{
  const scopes=resolveSkillsForOutcome(outcome.code).selectedSkills.flatMap(skill=>resolveTaskTemplatesForSkill(skill.id).flatMap(task=>{
   const componentIds=task.layer==='pilot'?task.template.sourceProcessComponentIds:task.template.processComponentIds;
   const components=componentIds.length?componentIds:outcome.processComponents.length===0?['outcome:'+outcome.code]:[];
   return components.flatMap(componentId=>responseFormats.filter(f=>task.template.responseFormatIds.includes(f.id)).flatMap(format=>{
    const definition=questionTypeCatalog.find(t=>t.id===format.id);if(!definition)return [];
    const matches=questions.filter(q=>q.grade===5&&q.subject==='Türkçe'&&(!year||q.program.replace(/[–—]/g,'-')===year.replace(/[–—]/g,'-'))&&q.outcome===outcome.code&&q.skillIds?.includes(skill.id)&&q.taskTemplateIds?.includes(task.template.id)&&q.questionType===format.id&&q.expectedAnswerFormat===definition.expectedAnswerFormat&&q.pedagogicalReview?.status!=='needs-revision'&&!questionErrors(q).length);
    const componentMatches=matches.filter(q=>{const explicit=(q as Question&{processComponentIds?:string[]}).processComponentIds;return explicit?explicit.includes(componentId):components.length===1;});
    const fingerprint=(q:Question)=>JSON.stringify([q.text.trim().replace(/\s+/g,' ').toLocaleLowerCase('tr-TR'),q.sharedPassage?.text.trim().replace(/\s+/g,' ').toLocaleLowerCase('tr-TR')||'',q.images?.map(i=>i.src)||[]]);
    const distinct=new Set(componentMatches.map(fingerprint));
    const approved=new Set(componentMatches.filter(q=>q.approved).map(fingerprint)).size;
    return [{id:[outcome.code,componentId,skill.id,task.template.id,format.id].join('|'),componentId,component:outcome.processComponents.find(c=>c.id===componentId)?.text||'Çıktı bütünü',skillId:skill.id,skill:skill.measurableBehavior,taskId:task.template.id,task:task.template.description,questionType:format.id,type:definition.name,answerType:definition.expectedAnswerFormat,paper:(task.template.ordinaryPaperQuestionEligible||(format.id==="short-open"&&hasProcessReadingPacket(task.template.id)))&&definition.assessmentMode!=="performance",count:distinct.size,approved,unclassified:matches.length-componentMatches.length,missing:Math.max(0,minimumQuestionsPerScope-approved)}];
   }));
  }));
  return {outcome,scopes,missing:scopes.reduce((n,s)=>n+s.missing,0),ready:scopes.filter(s=>!s.missing).length};
 });
}
