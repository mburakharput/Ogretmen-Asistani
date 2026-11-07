import type {ListeningQuestion} from "./listening-questions";

const turkishLower=(value:string)=>value.toLocaleLowerCase("tr-TR");
const escapeRegExp=(value:string)=>value.replace(/[.*+?^${}()|[\]\\]/gu,"\\$&");

/** Match a whole Turkish word, not an arbitrary substring of a longer word. */
export function sourceHasWord(source:string,word:string):boolean {
 const candidate=word.trim();
 if(!candidate||candidate.length>100||!/[\p{L}]/u.test(candidate))return false;
 const rx=new RegExp(`(?<![\\p{L}\\p{N}])${escapeRegExp(turkishLower(candidate))}(?![\\p{L}\\p{N}])`,"u");
 return rx.test(turkishLower(source));
}

type RawQuestion={
 type?:unknown;question?:unknown;answer?:unknown;evidence?:unknown;words?:unknown;
};
export function validateAiListeningQuestions(source:string,raw:unknown):ListeningQuestion[]|null {
 if(!Array.isArray(raw)||raw.length!==5)return null;
 const result:ListeningQuestion[]=[];
 for(const [i,item] of raw.entries()){
  if(!item||typeof item!=="object")return null;
  const q=item as RawQuestion;
  if((q.type!=="Kısa cevaplı"&&q.type!=="Sözcük anlamı")||
     typeof q.question!=="string"||!q.question.trim()||q.question.length>1500||
     typeof q.answer!=="string"||
     typeof q.evidence!=="string"||!q.evidence.trim()||q.evidence.length>1500||
     !source.includes(q.evidence))return null;
  if(q.type==="Kısa cevaplı"){
   if(!q.answer.trim()||q.answer.length>1500)return null;
   result.push({id:`ai-${i+1}`,type:"Kısa cevaplı",question:q.question,answer:q.answer,evidence:q.evidence});
  }else{
   if(!Array.isArray(q.words)||![4,5].includes(q.words.length))return null;
   const words:{word:string;meaning:string}[]=[];
   for(const entry of q.words){
    if(!entry||typeof entry!=="object")return null;
    const w=entry as Record<string,unknown>;
    if(typeof w.word!=="string"||typeof w.meaning!=="string"||
       !w.word.trim()||!w.meaning.trim()||w.meaning.length>500||
       !sourceHasWord(source,w.word))return null;
    words.push({word:w.word.trim(),meaning:w.meaning.trim()});
   }
   if(new Set(words.map(w=>turkishLower(w.word))).size!==words.length)return null;
   result.push({id:`ai-${i+1}`,type:"Sözcük anlamı",question:q.question,answer:q.answer,evidence:q.evidence,format:"definition",words});
  }
 }
 if(result.filter(q=>q.type==="Kısa cevaplı").length!==4||
    result.filter(q=>q.type==="Sözcük anlamı").length!==1)return null;
 return result;
}
