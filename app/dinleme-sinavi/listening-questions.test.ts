import assert from "node:assert/strict";
import test from "node:test";
import {candidateSentences,draftListeningQuestions,estimateListeningSeconds,questionsReadyForPrint} from "./listening-questions";

const passage = "Ziyâ Paşa Adana'da bataklıkların kurutulmasını sağladı. Daha sonra kentte ağaçlandırma çalışmaları başlatıldı. Bu çalışmalar insanların yaşamını kolaylaştırdı.";

test("empty text has no duration or questions", () => {
  assert.equal(estimateListeningSeconds(""), 0);
  assert.deepEqual(draftListeningQuestions(""), []);
  assert.equal(questionsReadyForPrint([]), false);
});

test("duration scales inversely with playback rate", () => {
  const text = Array(135).fill("sözcük").join(" ");
  assert.equal(estimateListeningSeconds(text, 1), 60);
  assert.equal(estimateListeningSeconds(text, 1.25), 48);
});

test("draft questions keep source evidence and require teacher answers", () => {
  const generated = draftListeningQuestions(passage);
  assert.ok(candidateSentences(passage).length > 0);
  assert.ok(generated.length > 0);
  assert.ok(generated.every(item => passage.includes(item.evidence)));
  assert.equal(questionsReadyForPrint(generated), false);
  assert.ok(generated.every(item => item.type === "Kısa cevaplı" || item.type === "Sözcük anlamı"));
});

test("print is allowed only when all questions and answers are complete", () => {
  const [draft] = draftListeningQuestions(passage);
  assert.ok(draft);
  assert.equal(questionsReadyForPrint([{...draft,question:"Ne yapıldı?",answer:"Bataklıklar kurutuldu."}]),false);
  assert.equal(questionsReadyForPrint([{...draft,question:"Ne yapıldı?",answer:" "}]),false);
});

test("requires exactly one grouped vocabulary question",()=>{
 const word={id:"w",type:"Sözcük anlamı" as const,question:"Sözcükleri yazınız.",answer:"",evidence:"",format:"definition" as const,words:Array.from({length:4},(_,i)=>({word:`sözcük${i}`,meaning:`anlam${i}`}))};
 assert.equal(questionsReadyForPrint([word]),false);
 assert.equal(questionsReadyForPrint([word,{...word,id:"w2"}]),false);
});


test("four short answers and one 4-5-word task are required before transfer",()=>{
 const short=Array.from({length:4},(_,i)=>({id:`s${i}`,type:"Kısa cevaplı" as const,question:`Soru ${i+1}?`,answer:`Cevap ${i+1}`,evidence:""}));
 const word={id:"v",type:"Sözcük anlamı" as const,question:"Anlamları verilen sözcükleri yazınız.",answer:"",evidence:"",format:"definition" as const,words:Array.from({length:4},(_,i)=>({word:`sözcük${i}`,meaning:`anlam${i}`}))};
 assert.equal(questionsReadyForPrint([...short,word]),true);
 assert.equal(questionsReadyForPrint([...short.slice(0,2),word]),false);
 assert.equal(questionsReadyForPrint([...short,word,{...word,id:"v2"}]),false);
 assert.equal(questionsReadyForPrint([...short,{...word,words:word.words.slice(0,3)}]),false);
});

test("vocabulary task may be first or in any other position",()=>{
 const short=Array.from({length:4},(_,i)=>({id:`s${i}`,type:"Kısa cevaplı" as const,question:`Soru ${i+1}`,answer:`Yanıt ${i+1}`,evidence:""}));
 const word={id:"v",type:"Sözcük anlamı" as const,question:"Sözcükleri bulun.",answer:"",evidence:"",format:"definition" as const,words:Array.from({length:4},(_,i)=>({meaning:`Anlam ${i+1}`,word:`Kelime${i+1}`}))};
 for(let i=0;i<5;i++){const items:(typeof short[number]|typeof word)[]=[...short];items.splice(i,0,word);assert.equal(questionsReadyForPrint(items),true);}
});

test("five short-answer questions are valid without vocabulary",()=>{
 const short=Array.from({length:5},(_,i)=>({id:`s${i}`,type:"Kısa cevaplı" as const,question:`Soru ${i+1}?`,answer:`Yanıt ${i+1}`,evidence:""}));
 assert.equal(questionsReadyForPrint(short),true);
});
