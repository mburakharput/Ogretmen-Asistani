import type {Exam} from "../sinavlar/model";
import type {ListeningDraft} from "./listening-draft";

export const LISTENING_REOPEN_KEY="ogretmen-asistani:listening-reopen:v1";

/** Opening an archived exam always creates a separate editable draft; it never edits the archive. */
export function listeningDraftFromExam(exam:Exam):ListeningDraft {
 if(!exam.listening || !exam.listening.text.trim())throw new Error("Bu sınavda kaydedilmiş dinleme metni bulunamadı.");
 const {text,speed,gender}=exam.listening;
 if(!Number.isFinite(speed)||speed<.75||speed>1.25 || !["female","male"].includes(gender))throw new Error("Ses tercihleri geçersiz.");
 if(exam.questions.length>100)throw new Error("Çok fazla soru.");
 return {
  title:exam.title,textTitle:exam.listening.textTitle || "",grade:exam.scenario.grade,text,speed,gender,voiceURI:"",
  questions:exam.questions.map((q,i)=>{
   if(q.layout?.kind==="definition-words" || q.layout?.kind==="puzzle-crossword"){
     const entries=q.layout.kind==="puzzle-crossword"?
       (q.layout.puzzle||[]).map(item=>({meaning:item.clue,word:item.answer})):
       q.layout.entries.map((meaning,index)=>({meaning,word:q.answer.split("\n")[index]?.replace(/^\d+\.\s*/,"")||""}));
     return {id:`archive-${i+1}`,type:"Sözcük anlamı" as const,
       question:q.text,answer:"",evidence:"",format:q.layout.kind==="puzzle-crossword"?"crossword" as const:"definition" as const,
       words:entries};
   }
   return {id:`archive-${i+1}`,type:"Kısa cevaplı" as const,question:q.text,answer:q.answer,evidence:""};
  })

 };
}
