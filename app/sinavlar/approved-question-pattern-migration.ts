import audit from './approved-question-pattern-migration.json';
import patterns from './approved-question-patterns.json';
import {approvedBlueprint} from './approved-literacy-catalog';
import type {Question} from './model';
const normalize=(text:string)=>text.replace(/\s+/g,' ').trim();
export function approvedPatternsForTask(taskId:string){return patterns.records.filter(r=>r.taskId===taskId);}
export function adaptToApprovedPattern(q:Question,adaptedAt:string):Question|null {
 if(q.grade!==5||q.subject!=='Türkçe'||q.adaptation)return null;
 const source=audit.records.find(r=>r.original.outcome===q.outcome&&normalize(r.original.text)===normalize(q.text)&&normalize(r.original.passage)===normalize(q.sharedPassage?.text??'')&&normalize(r.original.answer)===normalize(q.answer)&&normalize(r.original.rubric)===normalize(q.rubric));
 if(!source)return null;
 const p=patterns.records.find(r=>r.sourceIndex===source.sourceIndex);
 if(!p)return null;
 const blueprint=approvedBlueprint(p.taskId);if(!blueprint)return null;
 const cents=Math.round(q.points*100),part=Math.floor(cents/p.criteria.length);
 const rubric=p.criteria.map((criterion,i)=>`${criterion}: ${(part+(i<cents%p.criteria.length?1:0))/100} puan.`).join('\n')+'\nAnlamca uygun alternatifler kabul edilir; aynı kanıt iki kez puanlanmaz.';
 const process=p.decision!=='adapted-draft';
 return {...q,outcome:p.targetOutcome,name:blueprint.title,text:p.text,answer:p.answer,rubric,skillIds:[p.skillId],taskTemplateIds:[p.taskId],
  sharedPassage:p.passage?{...(q.sharedPassage??{id:'approved-pattern-source:'+source.sourceIndex,title:'Soru materyali'}),text:p.passage}:undefined,
  questionType:blueprint.responseFormatIds[0],approved:false,layout:undefined,
  source:q.source+' · Öğretmen onaylı kurguya uyarlanmış soru taslağı (17.10.2026)',
  adaptation:{version:'approved-pattern-migration-2026-10-17',adaptedAt,previousQuestion:structuredClone(q)},
  pedagogicalReview:{status:process?'needs-revision':'reviewed',reason:p.reason+(process?' Gerçek süreç veya materyal tamamlanmadan kullanılamaz.':' Soru için öğretmen onayı ayrıca gerekir.'),reviewedAt:adaptedAt}};
}
