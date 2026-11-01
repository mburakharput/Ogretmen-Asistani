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
  title:exam.title,grade:exam.scenario.grade,text,speed,gender,voiceURI:"",
  questions:exam.questions.flatMap((q,i)=>{
   if(q.layout?.kind==="puzzle-crossword" && q.layout.puzzle?.length){
     return q.layout.puzzle.map((entry,j)=>({
       id:`archive-${i+1}-${j+1}`,
       type:"Sözcük anlamı" as const,
       question:"Aşağıdaki ipucundan hareketle sözcüğü bulmacaya yerleştiriniz.",
       answer:entry.answer,
       evidence:"",
       format:"crossword" as const,
       clue:entry.clue
     }));
   }
   return [{
     id:`archive-${i+1}`,
     type:q.layout?.kind==="word-meanings"||q.layout?.kind==="definition-words"||q.layout?.kind.startsWith("puzzle-")?"Sözcük anlamı" as const:"Kısa cevaplı" as const,
     question:q.text,answer:q.answer,evidence:"",
     ...(q.layout?.kind==="definition-words"?{format:"definition" as const,clue:q.layout.entries[0]||""}:{}),
     ...(q.layout?.kind.startsWith("puzzle-")?{format:"crossword" as const,clue:q.layout.puzzle?.[0]?.clue||""}:{})
   }];
  })
 };
}
