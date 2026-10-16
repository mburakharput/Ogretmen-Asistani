import data from './reading-process-question-data.json';
import {readingBlueprintVersion} from './reviewed-reading-catalog';
import type {ReadingText} from './reading-bank';
import type {Question} from './model';
import type {ReviewedSkillResult} from './reading-generation-pipeline';
import type {QuestionVariationId} from './question-variations';
import type {QuestionLayout} from './question-layout';
export const isProcessReadingTask=(id:string)=>/^reviewed-reading:T\.O\.5\.(?:1|3|4|5|20):/.test(id);
export const hasProcessReadingPacket=(taskId:string)=>data.blueprintVersion===readingBlueprintVersion&&data.texts.some(t=>t.records.some(r=>r.taskId===taskId&&r.drafts.length));
export function processReadingReview(text:ReadingText){
 const saved=data.texts.find(r=>r.textId===text.id);
 const current=!!saved&&saved.sourceText===text.text&&saved.grade===text.grade&&JSON.stringify(saved.sourceImage)===JSON.stringify(text.image||null)&&data.blueprintVersion===readingBlueprintVersion;
 const vocabularyStale=!!saved&&JSON.stringify(saved.sourceVocabulary)!==JSON.stringify(text.preparationNotes?.vocabulary);
 const entry=current&&saved?(vocabularyStale?{...saved,records:saved.records.map(r=>r.component==='T.O.5.20/b'?{...r,status:'needs-material',reason:'Söz varlığı listesi değişmiş; sözcük grupları yeniden incelenmeli.',drafts:[]}:r)}:saved):null;
 return {entry,stale:!!saved&&!current,vocabularyStale};
}
export function processReadingDrafts(text:ReadingText,taskId:string){return processReadingReview(text).entry?.records.find(r=>r.taskId===taskId)?.drafts||[];}
const norm=(s:string)=>s.replace(/\s+/g,' ').trim();
const reviewVersion=(taskId:string)=>taskId.startsWith('reviewed-reading:T.O.5.20:')?data.vocabularyGroupVersion:taskId.startsWith('reviewed-reading:T.O.5.4:')?data.predictionVersion:taskId.startsWith('reviewed-reading:T.O.5.5:')?data.vocabularyVersion:data.version;
type Packet=typeof data.texts[number]['cases'][number];
const contextText=(packet:Packet)=>[packet.context,...packet.materials].filter(Boolean).map(s=>s+'\n\n').join('');
export function processReadingQuestion(passage:ReadingText,taskId:string,type='short-open',variation:QuestionVariationId='standard',candidateId?:string):ReviewedSkillResult{
 const skillId='reviewed-reading-skill:'+taskId.split(':')[1]+'/'+taskId.split(':')[2];
 const reject=(reason:string):ReviewedSkillResult=>({skillId,supported:false,reason,questionType:type,prompt:'',answer:'',criteria:[],evidence:''});
 const review=processReadingReview(passage),row=review.entry?.records.find(r=>r.taskId===taskId);
 if(!row)return reject(review.stale?'Metin veya kurgu sürümü değişmiş; görev paketi yeniden incelenmeli.':'Bu metin için hazır görev paketi yok.');
 if(!row.drafts.length)return reject(row.reason);
 if(type!=='short-open'||variation!=='standard')return reject('Bu görev paketi kısa açık uçlu cevap ve temel soru biçimi için hazır.');
 const draft=candidateId?row.drafts.find(d=>d.id===candidateId):row.drafts[0];
 if(!draft)return reject('Soru adayı bu metin ve kurguya ait değil.');
 const packet=review.entry!.cases.find(p=>p.id===draft.caseId);
 if(!packet||!draft.evidence.every(quote=>passage.text.includes(quote)||(taskId.startsWith('reviewed-reading:T.O.5.4:')&&review.entry!.title.includes(quote)&&(packet.visibleText.includes(quote)||packet.materials.some(m=>m.includes(quote))))))return reject('Görev materyali veya kaynak dayanağı doğrulanamadı.');
 return {skillId,supported:true,reason:'',questionType:type,maxPoints:draft.maxPoints,layout:'layout' in draft?draft.layout as QuestionLayout:undefined,prompt:contextText(packet)+draft.question,answer:draft.answer,criteria:draft.criteria.map(c=>c.criterion),evidence:draft.evidence.join('\n'),modelUsed:'controlled-reading-process',readingTaskPacket:{candidateId:draft.id,version:reviewVersion(taskId),sourceText:passage.text},readingStimulus:{id:packet.visibleText===passage.text?passage.id:passage.id+':'+packet.id,text:packet.visibleText},generationReview:{version:reviewVersion(taskId),status:'structural-checks-passed',checks:{textGrounding:true},reason:'Kayıtlı soru ve gerekiyorsa kısa görev koşulu birlikte açıldı. Model kullanılmadı; öğretmen kontrolü bekler.'+(draft.note?' '+draft.note:''),evidence:[...draft.evidence]}};
}
export function unpreparedProcessReadingDrafts(passage:ReadingText,taskId:string,existing:Pick<Question,'text'|'sharedPassage'>[]){
 return processReadingDrafts(passage,taskId).filter(d=>{const item=processReadingQuestion(passage,taskId,'short-open','standard',d.id);return item.supported&&!existing.some(q=>q.sharedPassage?.text===item.readingStimulus?.text&&norm(q.text)===norm(item.prompt));});
}
// Extra-material blueprints become eligible only with their actual packet.
// Removing the context/material or substituting another source closes this gate.
export function validProcessReadingPacket(q:Question){
 const meta=q.readingTaskPacket;
 if(!meta||typeof q.text!=='string'||typeof q.taskTemplateIds?.[0]!=='string'||meta.version!==reviewVersion(q.taskTemplateIds[0])||data.blueprintVersion!==readingBlueprintVersion||q.questionType!=='short-open'||(q.questionVariationId||'standard')!=='standard'||q.taskTemplateIds?.length!==1)return false;
 const entry=data.texts.find(r=>r.textId===q.readingTextId&&r.grade===q.grade&&r.sourceText===meta.sourceText);
 const taskId=q.taskTemplateIds[0];if(taskId.split(':')[1]!==q.outcome)return false;
 const draft=entry?.records.find(r=>r.taskId===taskId)?.drafts.find(d=>d.id===meta.candidateId);
 const packet=entry?.cases.find(p=>p.id===draft?.caseId);
 const layout=draft&&'layout' in draft?draft.layout as QuestionLayout:undefined;
 if(layout&&(!q.layout||q.layout.kind!==layout.kind||JSON.stringify(q.layout.entries)!==JSON.stringify(layout.entries)||JSON.stringify(q.layout.puzzle?.map(p=>[p.clue,p.answer]))!==JSON.stringify(layout.puzzle?.map(p=>[p.clue,p.answer]))))return false;
 return !!packet&&q.sharedPassage?.text===packet.visibleText&&q.sharedPassage.id===(packet.visibleText===entry!.sourceText?entry!.textId:entry!.textId+':'+packet.id)&&q.text.startsWith(contextText(packet))&&!!q.text.slice(contextText(packet).length).trim();
}
