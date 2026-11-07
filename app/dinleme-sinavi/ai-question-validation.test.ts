import assert from "node:assert/strict";
import test from "node:test";
import {sourceHasWord,validateAiListeningQuestions} from "./ai-question-validation";

test("Turkish source words must match full lexical items",()=>{
 assert.equal(sourceHasWord("Adana'da fidan dikildi.","fidan"),true);
 assert.equal(sourceHasWord("Kitaplıkta duruyor.","kitap"),false);
 assert.equal(sourceHasWord("Çocukların sesi duyuldu.","çocuk"),false);
 assert.equal(sourceHasWord("Çocuk geldi.","çocuk"),true);
 assert.equal(sourceHasWord("İzmir'de yürüdü.","İzmir"),true);
});

const source="Ziyâ Paşa Adana'ya gitti. Fidan ve ağaç dikti. Sabah bahçeye çıktı.";
const short=(i:number)=>({type:"Kısa cevaplı",question:`Soru ${i}?`,answer:"Adana",evidence:"Ziyâ Paşa Adana'ya gitti."});
const word=()=>({type:"Sözcük anlamı",question:"Anlamları verilen sözcükleri bulun.",answer:"",evidence:"Fidan ve ağaç dikti.",words:[
 {word:"Fidan",meaning:"Genç ağaç"},{word:"ağaç",meaning:"Odunsu bitki"},{word:"Sabah",meaning:"Günün erken vakti"},{word:"bahçeye",meaning:"Evin dışındaki yeşil alana"}
]});

test("accepts a complete, teacher-reviewable 5-question proposal",()=>{
 const result=validateAiListeningQuestions(source,[short(1),short(2),short(3),short(4),word()]);
 assert.equal(result?.length,5);
 assert.equal(result?.[4].words?.length,4);
});

test("rejects fabricated source evidence or non-source vocabulary",()=>{
 const fake=word();fake.words[0].word="kalem";
 assert.equal(validateAiListeningQuestions(source,[short(1),short(2),short(3),short(4),fake]),null);
 const noEvidence=short(1);noEvidence.evidence="Olmayan bir cümle.";
 assert.equal(validateAiListeningQuestions(source,[noEvidence,short(2),short(3),short(4),word()]),null);
});

test("rejects incomplete questions, duplicate vocabulary and wrong count",()=>{
 const duplicate=word();duplicate.words[1].word="Fidan";
 assert.equal(validateAiListeningQuestions(source,[short(1),short(2),short(3),short(4),duplicate]),null);
 assert.equal(validateAiListeningQuestions(source,[short(1),short(2),short(3),word()]),null);
 const missing=short(3);missing.answer="";
 assert.equal(validateAiListeningQuestions(source,[short(1),short(2),missing,short(4),word()]),null);
});
