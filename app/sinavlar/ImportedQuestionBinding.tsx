"use client";
import {resolveSkillsForOutcome,resolveTaskTemplatesForSkill} from "./grade5-question-skill-resolution";
import {questionTypeCatalog} from "./outcome-skill-catalog";
import type {Question} from "./model";
export default function ImportedQuestionBinding({question,onChange}:{question:Question;onChange:(patch:Partial<Question>)=>void}){
 if(question.grade!==5||question.subject!=="Türkçe"||!question.outcome)return null;
 const skills=resolveSkillsForOutcome(question.outcome).selectedSkills;
 const skill=skills.find(s=>question.skillIds?.includes(s.id));
 const tasks=skill?resolveTaskTemplatesForSkill(skill.id):[];
 const task=tasks.find(t=>question.taskTemplateIds?.includes(t.template.id));
 const types=questionTypeCatalog.filter(t=>task?.template.responseFormatIds.includes(t.id));
 const field="w-full rounded-lg border bg-white p-2";
 return <div className="rounded-xl border border-blue-200 bg-blue-50 p-3 space-y-3"><h4 className="font-semibold">Güncel altyapıyla eşleştir</h4><p className="text-xs">Etiket seçmek soruyu yenilemez. Yönerge, materyal, cevap ve puanlama seçilen kurguya gerçekten uymalıdır.</p><label className="block text-sm">Alt bileşen / alt beceri<select className={field} value={skill?.id||""} onChange={e=>onChange({skillIds:e.target.value?[e.target.value]:[],taskTemplateIds:undefined,name:undefined,questionType:undefined,expectedAnswerFormat:undefined})}><option value="">İnceleyip seç</option>{skills.map(s=><option key={s.id} value={s.id}>{s.measurableBehavior}</option>)}</select></label><label className="block text-sm">Kurgu<select className={field} value={task?.template.id||""} disabled={!skill} onChange={e=>{const picked=tasks.find(t=>t.template.id===e.target.value);onChange({taskTemplateIds:picked?[picked.template.id]:undefined,name:picked?.template.description,questionType:undefined,expectedAnswerFormat:undefined});}}><option value="">İnceleyip seç</option>{tasks.map(t=><option key={t.template.id} value={t.template.id}>{t.template.description}</option>)}</select></label>{task&&<><p className="text-sm">{task.layer==="pilot"?task.template.instructionTemplate:task.template.exampleInstruction}</p><p className="text-xs">Gerekli materyal: {task.layer==="pilot"?task.template.material.specification:task.template.material.requirement}</p><label className="block text-sm">Soru / cevap türü<select className={field} value={question.questionType||""} onChange={e=>{const type=types.find(t=>t.id===e.target.value);onChange({questionType:type?.id,expectedAnswerFormat:type?.expectedAnswerFormat});}}><option value="">Seç</option>{types.map(t=><option key={t.id} value={t.id}>{t.name}</option>)}</select></label><p className="text-xs">{question.expectedAnswerFormat}</p></>}</div>;
}
