import type {ReadingText} from './reading-bank';
import type {ListeningItem} from './listening-exam-model';
import {recordedReadingSelection} from './recorded-reading-drafts';
import {approvedBlueprint} from './approved-literacy-catalog';
import {reviewedLiteracyQuestionCandidates} from './reviewed-literacy-questions';

export const listeningLanguage=(text:string)=>text.replace(/okuduğunuz metin/giu,'dinlediğiniz metin').replace(/metne göre/giu,'Dinlediğiniz metne göre').replace(/metindeki/giu,'dinlediğiniz metindeki').replace(/metinden/giu,'dinlediğiniz metinden');
export function listeningSuggestions(text:ReadingText,year:string){
 const content:ListeningItem[]=[],seen=new Set<string>();
 for(const suffix of ['T.O.5.6/b/K01','T.O.5.6/b/K02','T.O.5.6/b/K03','T.O.5.6/b/K04','T.O.5.6/b/K05','T.O.5.6/a/K01','T.O.5.6/a/K03']){
  const taskId=`reviewed-reading:approved-2026-10-17:${suffix}`,b=approvedBlueprint(taskId);if(!b)continue;
  const {drafts}=recordedReadingSelection({passage:text,year,taskId,taskName:b.title,skillId:b.skillId,questionType:'short-open',variationId:'standard'});
  for(const {question:q}of drafts){
   if(q.images?.length||q.layout||q.directTarget&&q.directTarget.direction!=='standard'||/görsel|resim|fotoğraf|yandaki/iu.test(q.text))continue;
   const answer=q.answer.trim().toLocaleLowerCase('tr');if(seen.has(answer))continue;seen.add(answer);
   content.push({id:q.id,prompt:listeningLanguage(q.text),answer:q.answer,criteria:q.rubric.split('\n').map(c=>c.replace(/:\s*\d+\s*puan\s*$/u,'')),format:'content'});
  }
 }
 const groups=new Set<string>(),vocabulary:ListeningItem[]=[];
 for(const c of reviewedLiteracyQuestionCandidates(text,'reviewed-reading:approved-2026-10-17:T.O.5.20/b/K04')){
  if(!c.wordTargets||c.wordTargets.length<4)continue;
  const signature=c.wordTargets.map(w=>w.word).join('|');if(groups.has(signature))continue;groups.add(signature);
  vocabulary.push({id:`words-${vocabulary.length+1}`,prompt:'',answer:'',criteria:[],format:'definition-words',words:c.wordTargets.map(w=>({word:w.word,meaning:w.meaning}))});
 }
 return {content,vocabulary};
}
export function initialListeningItems(text:ReadingText,year:string):ListeningItem[]{
 const suggestions=listeningSuggestions(text,year);
 return Array.from({length:5},(_,i)=>i===4&&suggestions.vocabulary[0]?structuredClone(suggestions.vocabulary[0]):suggestions.content[i]?structuredClone(suggestions.content[i]):{id:`manual-${i+1}`,prompt:'',answer:'',criteria:['Doğru ve metne uygun yanıt vermesi.'],format:'content'});
}
