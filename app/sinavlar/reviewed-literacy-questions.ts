import {validPunctuationTarget,type PunctuationTarget} from './punctuation-target';
import data from './reviewed-literacy-question-data.json';
import summaries from './reviewed-reading-summary-data.json';
import writingSummaries from './reviewed-writing-summary-data.json';
import writingVocabulary from './reviewed-writing-vocabulary-data.json';
import writingConventions from './reviewed-writing-conventions-data.json';
import keywords from './reviewed-reading-keyword-data.json';
import flow from './reviewed-reading-flow-data.json';
import wordGroups from './reviewed-word-group-data.json';
import poetry from './reviewed-poetry-structure-data.json';
import {crossword,puzzleError} from './question-puzzle';
import type {QuestionLayout} from './question-layout';
import {approvedBlueprint,approvedBlueprintVersion,approvedGenreSupported} from './approved-literacy-catalog';
import type {ReadingText} from './reading-bank';
import type {ReviewedSkillResult} from './reading-generation-pipeline';

type Candidate={punctuationTarget?:PunctuationTarget;id:string;repeatGroup:string;assessmentGroup?:string;question:string;answer:string;criteria:string[];evidence:Array<{quote:string;start:number;end:number}>;layout?:QuestionLayout;maxPoints?:number;wordTargets?:Array<{word:string;surface:string;meaning:string}>};
type RecordEntry={taskId:string;status:string;reason:string;candidates:Candidate[];responseFormat?:string;assessmentGroup?:string};
type Dataset={version:string;catalogueVersion:string;entries:Array<{textId:string;sourceText:string;sourceGenre?:string;sourceVocabulary?:string[];records:RecordEntry[]}>};
const datasets:Dataset[]=[data,summaries,writingSummaries,writingVocabulary,writingConventions,keywords,flow,wordGroups as unknown as Dataset,poetry];
const tasks=new Set(datasets.flatMap(d=>d.entries.flatMap(e=>e.records.map(r=>r.taskId))));
export const isReviewedLiteracyQuestionTask=(id:string)=>tasks.has(id);
export function reviewedLiteracyQuestionFormats(id:string){
 const record=datasets.flatMap(d=>d.entries).flatMap(e=>e.records).find(r=>r.taskId===id);
 return record?[record.responseFormat||'short-open']:[];
}

// Content review is tied to the complete source and catalog, never just a title
// or a heuristic keyword match. Unknown sources remain pending.
export function reviewedLiteracyQuestionReview(text:ReadingText,taskId:string){
 const dataset=datasets.find(d=>d.entries.some(e=>e.textId===text.id&&e.records.some(r=>r.taskId===taskId)));
 const entry=dataset?.entries.find(e=>e.textId===text.id);
 const record=entry?.records.find(r=>r.taskId===taskId);
 const absent={record:null as RecordEntry|null,version:dataset?.version||'',status:'pending' as 'pending'|'failed'|'ready'|'unsupported',reason:'Bu metin ve kurgu için içerik incelemesi henüz yapılmadı.'};
 if(!entry||!record)return absent;
 try{
  const blueprint=approvedBlueprint(taskId);
  if(text.grade!==5||entry.sourceText!==text.text||dataset?.catalogueVersion!==approvedBlueprintVersion)throw Error('Metin, sınıf veya kurgu sürümü değişmiş; sorular yeniden incelenmeli.');
  if(!blueprint||!blueprint.ordinaryPaperQuestionEligible||blueprint.materialMode!=='single-text')throw Error('Bu kurgu seçilen kaynakla tek metne bağlı soru olarak kullanılamaz.');
  if(entry.sourceGenre&&entry.sourceGenre!==text.genre)throw Error('Metnin türü değişmiş; kapsam yeniden incelenmeli.');
  if(entry.sourceVocabulary&&JSON.stringify(entry.sourceVocabulary)!==JSON.stringify(text.preparationNotes?.vocabulary))throw Error('Metnin söz varlığı listesi değişmiş; gruplar yeniden incelenmeli.');
  const format=record.responseFormat||'short-open';
  if(!['short-open','bullet-list','paragraph'].includes(format)||!blueprint.responseFormatIds.includes(format))throw Error('Kayıtlı cevap biçimi kurgu kapsamına uygun değil.');
  if(record.status==='unsupported'){
   if(record.candidates.length||!record.reason.trim())throw Error('Uygun hedef bulunmadığı kaydı eksik veya çelişkili.');
   return {...absent,status:'unsupported' as const,reason:record.reason};
  }
  if(record.status!=='ready')throw Error('Bu kayıt hazır soru olarak onaylanmış bir içerik incelemesine bağlı değil.');
  if(!approvedGenreSupported(taskId,text.genre))throw Error('Bu kurgu seçilen metnin türüne uygun değil.');
  const ids=new Set<string>();
  for(const candidate of record.candidates){
   if(ids.has(candidate.id)||!candidate.id||!candidate.repeatGroup||!candidate.question.trim()||!candidate.answer.trim()||!candidate.criteria.length||candidate.criteria.some(c=>!c.trim())||!candidate.evidence.length)throw Error('Soru kaydının hedef, cevap veya ölçütleri eksik.');
   ids.add(candidate.id);
   if(candidate.punctuationTarget&&(!taskId.endsWith('T.Y.5.16/K01')||candidate.punctuationTarget.sourceText!==text.text||candidate.punctuationTarget.textId!==text.id||!validPunctuationTarget(candidate.punctuationTarget)))throw Error('Noktalama bölümü kaynakla uyuşmuyor.');
   if(candidate.assessmentGroup!==undefined&&(typeof candidate.assessmentGroup!=='string'||!candidate.assessmentGroup.trim()))throw Error('Sorunun ortak değerlendirme grubu geçersiz.');
   if(taskId.endsWith('T.O.5.20/b/K04')){
    const words=candidate.wordTargets,layout=candidate.layout;
    if(!words||words.length<4||words.length>10||new Set(words.map(w=>w.word)).size!==words.length||words.some(w=>!w.word.trim()||!w.meaning.trim()||!text.text.includes(w.surface)||!entry.sourceVocabulary?.includes(w.word)))throw Error('Sözcük sorusunda en az dört ayrı, kaynakta doğrulanmış sözcük gerekir.');
    if(!layout||!['word-meanings','definition-words','puzzle-rows','puzzle-columns','puzzle-crossword'].includes(layout.kind)||!layout.prompt.trim()||candidate.maxPoints!==words.length*2||candidate.criteria.length!==words.length)throw Error('Sözcük grubunun görünümü veya puanlaması eksik.');
    if(layout.kind.startsWith('puzzle-')){
     if(!layout.puzzle||layout.puzzle.length!==words.length||layout.puzzle.some((p,i)=>p.answer!==words[i].word||p.clue!==words[i].meaning||p.revealed.length)||puzzleError(layout.puzzle)||(layout.kind==='puzzle-crossword'&&!crossword(layout.puzzle)))throw Error('Bulmaca ipuçları veya yerleşimi doğrulanamadı.');
    }else if(layout.entries.length!==words.length||layout.entries.some((v,i)=>v!==(layout.kind==='word-meanings'?words[i].word:words[i].meaning)))throw Error('Sözcük grubunun satırları hedeflerle uyuşmuyor.');
   }else if(candidate.layout||candidate.wordTargets)throw Error('Bu kurgu için sözcük grubu görünümü tanımlı değil.');
   for(const span of candidate.evidence){
    if(!Number.isInteger(span.start)||!Number.isInteger(span.end)||span.start<0||span.end<=span.start||span.end>text.text.length||text.text.slice(span.start,span.end)!==span.quote)throw Error('Sorunun kaynak dayanağı değişmiş.');
   }
  }
  if(!record.candidates.length)throw Error('Hazır kayıtta soru adayı bulunmuyor.');
  return {record,version:dataset!.version,status:'ready' as const,reason:record.reason};
 }catch(error){return {...absent,status:'failed' as const,reason:error instanceof Error?error.message:'İnceleme kaydı açılamadı.'};}
}
export function reviewedLiteracyQuestionCandidates(text:ReadingText,taskId:string){
 return reviewedLiteracyQuestionReview(text,taskId).record?.candidates.map(c=>({...c,id:`${text.id}:${taskId}:${c.id}`}))||[];
}
export function reviewedLiteracyQuestion(text:ReadingText,taskId:string,type='',variation='standard',id?:string):ReviewedSkillResult{
 const review=reviewedLiteracyQuestionReview(text,taskId);
 const candidate=reviewedLiteracyQuestionCandidates(text,taskId).find((c,i)=>id?c.id===id:i===0);
 const blueprint=approvedBlueprint(taskId);
 const format=review.record?.responseFormat||'short-open',questionType=type||format;
 const base={skillId:blueprint?.skillId||'',questionType,prompt:'',answer:'',criteria:[],evidence:''};
 if(!candidate||questionType!==format||variation!=='standard')return {...base,supported:false,reason:review.record?'Seçilen soru veya cevap biçimi bu kayıt için uygun değil.':review.reason};
 const evidence=candidate.evidence.map(e=>e.quote);
 return {...base,supported:true,reason:'',prompt:candidate.question,answer:candidate.answer,criteria:candidate.criteria,layout:candidate.layout,maxPoints:candidate.maxPoints,evidence:evidence.join(' · '),modelUsed:'controlled-reviewed-literacy',punctuationTarget:candidate.punctuationTarget,reviewedTarget:candidate.punctuationTarget?undefined:{repeatGroup:`${text.id}:${candidate.assessmentGroup||review.record?.assessmentGroup||`${taskId}:${candidate.repeatGroup}`}`,sourceText:text.text},generationReview:{version:review.version,status:'structural-checks-passed',checks:{textGrounding:true},reason:'Kaynak sürümü ve dayanaklar doğrulandı. İçerik incelemesi öğretmen onayı yerine geçmez.',evidence}};
}
