import type {Question} from "../sinavlar/model";
import {questionErrors} from "../sinavlar/model";
import {parseListeningDraft} from "./listening-draft";
import {crossword,puzzleError} from "../sinavlar/question-puzzle";

export const LISTENING_TRANSFER_KEY="ogretmen-asistani:listening-transfer:v1";

export function listeningTransferQuestions(raw:string):Question[] {
 const value=JSON.parse(raw) as Record<string,unknown>;
 const parsed=parseListeningDraft(JSON.stringify({...value,speed:value.speed??1,voiceURI:value.voiceURI??""}));
 if(!parsed.text.trim()) throw new Error("Dinleme metni eksik.");
 const vocab=parsed.questions.filter(q=>q.type==="Sözcük anlamı");
 const short=parsed.questions.filter(q=>q.type==="Kısa cevaplı");
 if(vocab.length!==1 || ![4,5].includes(vocab[0].words?.length??0)) throw new Error("Sözcük anlamları tek soruda 4 veya 5 sözcük olmalı.");
 if(!short.length || short.some(q=>!q.question.trim()||!q.answer.trim()))throw new Error("Kısa cevaplı soruları ve yanıtları tamamlayın.");
 const words=vocab[0].words!;
 if(words.some(w=>!w.meaning.trim()||!w.word.trim()))throw new Error("Dört veya beş sözcüğün anlamını ve cevabını tamamlayın.");
 if(new Set(words.map(w=>w.word.trim().toLocaleLowerCase("tr-TR"))).size!==words.length)throw new Error("Sözcükler birbirinden farklı olmalı.");
 const puzzle=words.map(w=>({clue:w.meaning.trim(),answer:w.word.trim(),revealed:[]}));
 if(vocab[0].format==="crossword" && (puzzleError(puzzle)||!crossword(puzzle)))throw new Error("Seçilen 4–5 sözcük kesişen bulmaca oluşturmuyor. Sözcükleri değiştirin veya anlamdan sözcük bulma biçimini kullanın.");
 const source="Dinleme sınavı: "+parsed.title;
 const total=short.length+1;
 const items=[...short,vocab[0]].map((q,index)=>{
  const isWord=q.type==="Sözcük anlamı";
  const result:Question={
   id:crypto.randomUUID(),subject:"Türkçe",grade:parsed.grade,program:"2026–2027",outcome:"Dinleme/izleme",
   text:isWord?"Anlamları verilen sözcükleri dinlediğiniz metinden bularak yazınız.":q.question.trim(),
   answer:isWord?words.map((w,i)=>`${i+1}. ${w.word.trim()}`).join("\n"):q.answer.trim(),
   rubric:"Metne uygun ve doğru cevap değerlendirilir.",
   points:Math.floor(100/total)+(index<100%total?1:0),
   source,approved:false,
   ...(isWord?{layout:q.format==="crossword"?{kind:"puzzle-crossword" as const,prompt:"Anlamlardan yararlanarak kesişen bulmacayı çözünüz.",entries:words.map(w=>w.meaning.trim()),imageLayout:"auto" as const,puzzle}:{kind:"definition-words" as const,prompt:"Anlamları verilen sözcükleri yazınız.",entries:words.map(w=>w.meaning.trim()),imageLayout:"auto" as const}}:{})
  };
  const errors=questionErrors(result);
  if(errors.length)throw new Error(errors.join(" "));
  return result;
 });
 return items;
}
