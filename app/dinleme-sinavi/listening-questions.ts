export type ListeningQuestion = {
  id: string;
  type: "Kısa cevaplı" | "Sözcük anlamı";
  question: string;
  /** Optional whole question-stem emphasis. Older drafts remain normal weight. */
  questionBold?: boolean;
  answer: string;
  evidence: string;
  format?: "meaning" | "definition" | "crossword";
  clue?: string;
  words?: {meaning:string;word:string}[];
};

export function estimateListeningSeconds(text: string, speed = 1): number {
  if (!Number.isFinite(speed) || speed <= 0) return 0;
  const words = text.trim().split(/\s+/u).filter(Boolean).length;
  return Math.round((words / (135 * speed)) * 60);
}

export function candidateSentences(text: string): string[] {
  return (text.match(/[^.!?\n]+[.!?]?/gu) || [])
    .map(sentence => sentence.trim())
    .filter(sentence => sentence.split(/\s+/u).length >= 6);
}

export function draftListeningQuestions(text: string): ListeningQuestion[] {
  if (!text.trim()) return [];
  const sentences = candidateSentences(text);
  const short = sentences.slice(0, 4).map((sentence, index) => ({
    id: `short-${index + 1}`,
    type: "Kısa cevaplı" as const,
    // Do not pretend to know what the sentence is about. The teacher supplies the final question.
    question: "",
    answer: sentence,
    evidence: sentence
  }));
  const stopwords = new Set(["olarak", "sonra", "onların", "çünkü", "bütün", "birlikte", "kadar", "ancak", "vardır", "yapılan", "olduğu", "metinde", "insanlar", "zaman", "şekilde", "birçok"]);
  const seen = new Set<string>();
  const wordItems: ListeningQuestion[] = [];
  for (const word of text.match(/[\p{L}]{6,}/gu) || []) {
    const normalized = word.toLocaleLowerCase("tr-TR");
    if (seen.has(normalized) || stopwords.has(normalized)) continue;
    seen.add(normalized);
    const sentence = sentences.find(item => item.toLocaleLowerCase("tr-TR").includes(normalized)) || "";
    if (!sentence) continue;
    wordItems.push({
      id: `word-${wordItems.length + 1}`,
      type: "Sözcük anlamı",
      question: `Dinlediğiniz metinde geçen “${word}” sözcüğünün anlamını yazınız.`,
      answer: "",
      evidence: sentence
    });
    if (wordItems.length === 5) break;
  }
  return [...short, {id:"words",type:"Sözcük anlamı",question:"Anlamları verilen sözcükleri metinden bularak yazınız.",answer:"",evidence:"",format:"definition",words:Array.from({length:Math.max(4,wordItems.length)},(_,i)=>({meaning:"",word:wordItems[i]?.question.split("“")[1]?.split("”")[0] || ""}))}];
}

export function questionsReadyForPrint(questions: ListeningQuestion[]): boolean {
  return questions.length === 5 && (questions.filter(q => q.type === "Sözcük anlamı").length === 0 || (questions.filter(q => q.type === "Kısa cevaplı").length === 4 && questions.filter(q => q.type === "Sözcük anlamı").length === 1)) && questions.every(question =>
    question.question.trim().length > 0 && (question.type==="Sözcük anlamı" ? !!question.words && [4,5].includes(question.words.length) && question.words.every(w=>w.meaning.trim()&&w.word.trim()) : question.answer.trim().length>0)
  );
}
