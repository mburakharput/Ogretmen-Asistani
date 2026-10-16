import data from './reviewed-reading-blueprints.json';
import { officialGradeFiveOutcomes } from './meb-2026-official-catalog';
import type { PilotSkill, PilotTaskDraft } from './grade5-question-variety-pilot';
import type {ReadingText} from './reading-bank';
export const readingBlueprintVersion = data.version;
export const readingBlueprints = data.records;
export function readingBlueprint(id: string) { return readingBlueprints.find(r => r.id === id); }
export function blueprintSupportsGenre(id:string,genre:ReadingText['genre']) {
  const r=readingBlueprint(id);if(!r)return false;
  const number=Number(r.outcomeCode.split('.').at(-1));
  if(number===13)return genre==='story';
  if(number===17)return genre==='poem';
  if([14,18].includes(number))return genre==='information';
  if(number===16)return genre===(r.index<=3?'story':'information');
  if(number===21){if(r.index===1)return genre==='story';if([2,3,4].includes(r.index))return genre==='information';return genre!=='poem';}
  if(number===8)return genre==='story';
  if(number===9){if(r.index===2)return genre!=='information';if([3,4].includes(r.index))return genre==='story';}
  if(number===10){if(r.index===1)return genre==='story';return genre!=='poem';}
  if(number===12){if(r.componentId.endsWith('/a')&&r.index===3)return genre==='information';if(r.index===1)return genre==='story';return genre!=='poem';}
  if(number===11)return genre!=='poem';
  return true;
}
const formatInstructions:Record<string,string>={
 'short-open':'Kısa cevap; gerekirse kısa alt sorular. Sabit cümle/kelime sayısı yoktur.',
 'bullet-list':'İlgili bilgileri kısa maddelerle belirtme. Madde sayısı gerçek hedefe göre belirlenir.',
 'table-entry':'Hedef bilgileri uygun tablo sütunlarına yerleştirme. Sütun başlıklarını soruda açık ver; kanıt/gerekçe sütunları zorunlu değildir.',
 'evidence-justified':'Metne dayalı yargıyı veya ilişkiyi kısa dayanakla açıklama. Hedefin istemediği ek gerekçe yükü ekleme.',
 'text-rewrite':'Seçilen bakış açısıyla kendi sözleriyle kısa yeniden anlatım; yeni olay veya yaratıcı ürün istenmez.',
 'paragraph':'Önemli bilgileri uygun akışta kendi cümleleriyle kısa özetleme; sabit uzunluk veya yeni görüş şartı yoktur.',
};
export function blueprintResponseFormats(id:string):string[]{
 const r=readingBlueprint(id);if(!r)return [];
 const n=Number(r.outcomeCode.split('.').at(-1)),letter=r.componentId.split('/')[1];
 const ids=['short-open'];
 if(n===12&&['b','c'].includes(letter))ids.push('text-rewrite');
 if(n===21&&letter==='c')ids.push('paragraph');
 if([10,11].includes(n)||n===13&&letter==='a'&&[1,2,4,5].includes(r.index)||n===14&&letter==='a'||n===15&&letter==='a'||n===20&&letter==='a'||n===21&&['a','b'].includes(letter)||[18,19].includes(n)&&r.index===5)ids.push('bullet-list','table-entry');
 if(n===9&&letter==='b'||n===12&&r.index===4||n===15&&letter==='b'||n===18&&letter==='b'||n===19&&letter==='b')ids.push('evidence-justified');
 return ids;
}
export function blueprintFormatInstruction(id:string,format:string){return blueprintResponseFormats(id).includes(format)?formatInstructions[format]:undefined;}
export const reviewedReadingSkills: PilotSkill[] = officialGradeFiveOutcomes.filter(o => o.code.startsWith('T.O.5.') && o.code !== 'T.O.5.2').flatMap(o => o.processComponents.map(c => ({
  id: `reviewed-reading-skill:${c.id}`, outcomeCode: o.code, sourceProcessComponentIds: [c.id], assessmentAnchor: 'process-component' as const,
  measurableBehavior: c.text, assessedScope: c.text, legacySkillIds: [], priorVarietySkillIds: [],
  taskIds: readingBlueprints.filter(r => r.componentId === c.id).map(r => r.id),
})));
export const reviewedReadingTasks: PilotTaskDraft[] = readingBlueprints.map(r => {
  const behavior = reviewedReadingSkills.find(s => s.sourceProcessComponentIds.includes(r.componentId))!.measurableBehavior;
  const eligible = r.materialMode === 'single-text' && r.status !== 'conditional';
  return {
    id:r.id,outcomeCode:r.outcomeCode,pilotSkillId:`reviewed-reading-skill:${r.componentId}`,sourceProcessComponentIds:[r.componentId],
    templateStatus:'generator-template',templateSlots:['{metin}','{metindekiDayanak}'],description:r.title,
    material:{kind:eligible?'reviewed-single-text':'reviewed-additional-material',specification:r.guidance},
    mentalOperation:behavior,instructionTemplate:r.guidance,expectedStudentBehavior:behavior,evaluationEvidence:['Gerçek metindeki ilgili dayanak ve hedef davranışı gösteren cevap'],
    scoringCriteria:[{criterion:behavior,weight:100}],suitableExamTypes:['written'],evaluationEnvironment:eligible?'written-task':'process-observation',
    scoringApproach:'answer-key-and-evidence',responseFormatIds:blueprintResponseFormats(r.id),
    responseVariants:blueprintResponseFormats(r.id).map(responseFormatId=>({responseFormatId,instruction:formatInstructions[responseFormatId],expectedAnswer:behavior,scoringApproach:'answer-key-and-evidence' as const,scoringCriteria:[{criterion:behavior,weight:100}],answerArea:{kind:responseFormatId==='table-entry'?'structured-table':'short-text',fields:[{id:'answer',label:'Cevap',required:true}],interaction:'text-entry' as const}})),
    requiresMultipleApplications:r.outcomeCode==='T.O.5.22',ordinaryPaperQuestionEligible:eligible,
  };
});

export function reviewedReadingCoverage(questions: Array<{approved:boolean; taskTemplateIds?:string[]; text:string; sharedPassage?:{text:string}; pedagogicalReview?:{status:string}}>) {
  return reviewedReadingSkills.map(skill => {
    const records = readingBlueprints.filter(r => skill.taskIds.includes(r.id));
    const candidates = questions.filter(q => q.taskTemplateIds?.some(id => skill.taskIds.includes(id)) && q.pedagogicalReview?.status !== 'needs-revision');
    const distinct = (pool: typeof candidates) => new Set(pool.map(q => JSON.stringify([q.sharedPassage?.text?.trim(),q.text.trim()]))).size;
    return {componentId:skill.sourceProcessComponentIds[0],behavior:skill.measurableBehavior,blueprints:records.length,
      available:records.filter(r=>r.materialMode==='single-text'&&r.status!=='conditional').length,
      approved:distinct(candidates.filter(q=>q.approved)),drafts:distinct(candidates.filter(q=>!q.approved)),
      approvedBlueprints:new Set(candidates.filter(q=>q.approved).flatMap(q=>q.taskTemplateIds||[]).filter(id=>skill.taskIds.includes(id))).size};
  });
}
