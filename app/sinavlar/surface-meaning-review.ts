import data from './surface-meaning-reviews.json';
import {readingBlueprintVersion} from './reviewed-reading-catalog';
import type {ReadingText} from './reading-bank';
import type {ReviewedSkillResult} from './reading-generation-pipeline';
import type {QuestionVariationId} from './question-variations';
import type {Question} from './model';

export const isSurfaceMeaningTask=(taskId:string)=>taskId.startsWith('reviewed-reading:T.O.5.6:');
export function surfaceMeaningReview(text:ReadingText){
 const saved=data.texts.find(t=>t.textId===text.id);
 const current=!!saved&&saved.sourceText===text.text&&saved.grade===text.grade&&JSON.stringify(saved.sourceImage)===JSON.stringify(text.image||null)&&data.blueprintVersion===readingBlueprintVersion;
 return {entry:current?saved:null,stale:!!saved&&!current};
}
export function surfaceMeaningDrafts(passage:ReadingText,taskId:string){
 const record=surfaceMeaningReview(passage).entry?.records.find(r=>r.taskId===taskId);
 return record?.status==='ready-draft'?record.drafts:[];
}
const normalized=(value:string)=>value.replace(/\s+/g,' ').trim();
export function unpreparedSurfaceMeaningDrafts(passage:ReadingText,taskId:string,existing:Pick<Question,'text'|'sharedPassage'>[]){
 return surfaceMeaningDrafts(passage,taskId).filter(draft=>!existing.some(q=>q.sharedPassage?.text===passage.text&&normalized(q.text)===normalized(draft.question)));
}
export function surfaceMeaningQuestion(passage:ReadingText,taskId:string,questionType='short-open',variation:QuestionVariationId='standard',candidateId?:string):ReviewedSkillResult{
 const skillId='reviewed-reading-skill:T.O.5.6/'+taskId.split(':').at(-2);
 const reject=(reason:string):ReviewedSkillResult=>({skillId,supported:false,reason,questionType,prompt:'',answer:'',criteria:[],evidence:''});
 if(!isSurfaceMeaningTask(taskId))return reject('Bu kurgu yüzey anlam incelemesine ait değil.');
 const {entry,stale}=surfaceMeaningReview(passage);
 if(!entry)return reject(stale?'Metin, görsel, sınıf veya kurgu sürümü değişti; T.O.5.6 kaydı yeniden incelenmeli.':'Bu metin için T.O.5.6 incelemesi henüz yapılmadı.');
 const record=entry.records.find(r=>r.taskId===taskId),draft=candidateId?record?.drafts.find(d=>d.id===candidateId):record?.drafts[0];
 if(candidateId&&record?.status==='ready-draft'&&!draft)return reject('Seçilen soru adayı bu metin ve kurguya ait değil.');
 if(record?.status!=='ready-draft'||!draft)return reject(record?.reason||'Bu kurgu için kayıtlı soru yok.');
 if(questionType!=='short-open'||variation!=='standard')return reject('Bu incelenmiş soru yalnız kısa açık uçlu cevap ve temel soru biçimi için hazır.');
 if(!draft.evidence.every(quote=>passage.text.includes(quote)))return reject('Kayıtlı dayanaklar metinde bulunamadı; yeniden inceleme gerekli.');
 return {skillId,supported:true,reason:'',questionType,prompt:draft.question,answer:draft.answer,criteria:draft.criteria.map(c=>c.criterion),evidence:draft.evidence.join('\n'),modelUsed:'controlled-surface-meaning',generationReview:{version:data.version,status:'structural-checks-passed',checks:{textGrounding:true},reason:'Kaynak sürümü ve kayıtlı dayanaklar doğrulandı. Soru, cevap ve ölçütler editoryal kayıttan alındı; model kullanılmadı. Öğretmen kontrolü bekler.',evidence:[...draft.evidence]}};
}
