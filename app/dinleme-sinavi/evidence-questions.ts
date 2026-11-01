import type { ListeningQuestion } from "./listening-questions";

export type ProposedListeningQuestion = ListeningQuestion & { confidence: "pattern" | "review" };

function sentences(text:string) {
  return (text.match(/[^.!?\n]+[.!?]?/gu) || []).map(x=>x.trim()).filter(Boolean);
}
function cleanAnswer(value:string) { return value.trim().replace(/[.!?]$/u,"").trim(); }

/**
 * Explicit sentence patterns only: no invented answers or AI claims.
 * Unsupported sentences are omitted instead of generating a generic fake question.
 */
export function proposeEvidenceQuestions(text:string): ProposedListeningQuestion[] {
  const results: ProposedListeningQuestion[]=[];
  const used=new Set<string>();
  for(const sentence of sentences(text)) {
    if(results.length>=3)break;
    let question="";
    let answer="";
    const loc=sentence.match(/^(.{3,90}?)\s+(Adana'da|Ankara'da|İstanbul'da|okulda|köyde|şehirde|bahçede)\s+(.{5,120})[.!?]?$/iu);
    const when=sentence.match(/^(.{3,90}?)\s+(\d{4}\s+yılında|sabahleyin|akşamleyin|ertesi gün|bir gün)\s+(.{5,120})[.!?]?$/iu);
    if(loc){question="Olay nerede gerçekleşmiştir?";answer=loc[2];}
    else if(when){question="Olay ne zaman gerçekleşmiştir?";answer=when[2];}
    else {
      const why=sentence.match(/^(.+?)\s+çünkü\s+(.{6,160})[.!?]?$/iu);
      if(why){question="Metinde anlatılan durumun nedeni nedir?";answer=cleanAnswer(why[2]);}
    }
    if(question&&!used.has(question)){
      used.add(question);results.push({id:`evidence-${results.length+1}`,type:"Kısa cevaplı",question,answer:cleanAnswer(answer),evidence:sentence,confidence:"pattern"});
    }
  }
  return results;
}
