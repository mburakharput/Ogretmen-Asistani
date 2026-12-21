/** A different source/question invalidates approval and stale model suggestions. */
export function questionStemSessionKey(input: {
  question: string; answer: string; evidence: string; text: string; grade: number
}): string {
  return JSON.stringify([input.question,input.answer,input.evidence,input.text,input.grade]);
}
