import assert from "node:assert/strict";
import test from "node:test";
import {localOllamaEnabled,validLocalRequestOrigin,normalizeLocalModelOutput,OLLAMA_MODEL,localQuestionInstructions} from "./local-ollama";

test("local inference requires packaged Windows launcher and exact loopback host",()=>{
 assert.equal(localOllamaEnabled("127.0.0.1:38117","1"),true);
 assert.equal(localOllamaEnabled("127.0.0.1:38117",undefined),false);
 assert.equal(localOllamaEnabled("evil.example","1"),false);
 assert.equal(localOllamaEnabled("localhost:38117","1"),false);
 assert.equal(localOllamaEnabled("127.0.0.1:3000","1"),false);
 assert.equal(localOllamaEnabled("127.0.0.1:49231","1","127.0.0.1:49231"),true);
 assert.equal(localOllamaEnabled("127.0.0.1:49231","1","127.0.0.1:38117"),false);
 assert.equal(localOllamaEnabled("127.0.0.1:49231","1","evil.example:49231"),false);
 assert.equal(localOllamaEnabled("127.0.0.1:49231","1","127.0.0.1:65536"),false);
});

test("cross-origin and DNS-rebinding requests are rejected",()=>{
 const url="http://127.0.0.1:38117/api/dinleme-soru-yerel";
 assert.equal(validLocalRequestOrigin(url,"127.0.0.1:38117","http://127.0.0.1:38117","same-origin"),true);
 assert.equal(validLocalRequestOrigin(url,"127.0.0.1:38117","http://127.0.0.1:38117",null),true);
 assert.equal(validLocalRequestOrigin(url,"127.0.0.1:38117","https://attacker.example","cross-site"),false);
 assert.equal(validLocalRequestOrigin(url,"attacker.example","http://127.0.0.1:38117","same-origin"),false);
 assert.equal(validLocalRequestOrigin(url,"127.0.0.1:38117",null,null),false);
 assert.equal(validLocalRequestOrigin("https://127.0.0.1:38117/x","127.0.0.1:38117","https://127.0.0.1:38117","same-origin"),false);
 assert.equal(validLocalRequestOrigin("http://127.0.0.1:49231/x","127.0.0.1:49231","http://127.0.0.1:49231","same-origin","127.0.0.1:49231"),true);
 assert.equal(validLocalRequestOrigin("http://127.0.0.1:49231/x","127.0.0.1:49231","http://127.0.0.1:38117","same-origin","127.0.0.1:49231"),false);
 // Next.js may produce a localhost Request.url while browser security headers
 // correctly identify the trusted desktop origin.
 assert.equal(validLocalRequestOrigin("http://localhost:49231/x","127.0.0.1:49231","http://127.0.0.1:49231","same-origin","127.0.0.1:49231"),true);
 assert.equal(validLocalRequestOrigin("http://localhost:49231/x","127.0.0.1:49231","http://127.0.0.1:49231","none","127.0.0.1:49231"),true);
 assert.equal(validLocalRequestOrigin("http://localhost:49231/x","127.0.0.1:49231",null,"same-origin","127.0.0.1:49231"),false);
 assert.equal(validLocalRequestOrigin("http://localhost:49231/x","127.0.0.1:49231","http://evil.example","cross-site","127.0.0.1:49231"),false);
 assert.equal(validLocalRequestOrigin("http://localhost:49230/x","127.0.0.1:49231","http://127.0.0.1:49231","same-origin","127.0.0.1:49231"),false);
 assert.equal(validLocalRequestOrigin("http://evil.example:49231/x","127.0.0.1:49231","http://127.0.0.1:49231","same-origin","127.0.0.1:49231"),false);
});

const text="Ziyâ Paşa Adana'da sıtmayla mücadele edilmesini istiyordu. Bu amaçla ağaç dikilmesini sağladı. Bahçedeki fidanlar büyüdü. Öğrenciler bu olayı öğrendi.";
const evidence="Ziyâ Paşa Adana'da sıtmayla mücadele edilmesini istiyordu.";
const action="Bu amaçla ağaç dikilmesini sağladı.";
const valid={
 questions:[
  {type:"Kısa cevaplı",question:"Adana'da sıtmayla mücadele edilmesini kim istiyordu?",answer:"Ziyâ Paşa",evidence,words:[]},
  {type:"Kısa cevaplı",question:"Ziyâ Paşa ne yapılmasını sağladı?",answer:"Ağaç dikilmesini",evidence:action,words:[]},
  {type:"Kısa cevaplı",question:"Ziyâ Paşa hangi şehirdeydi?",answer:"Adana",evidence,words:[]},
  {type:"Kısa cevaplı",question:"Bahçedeki fidanlara ne oldu?",answer:"Büyüdüler",evidence:"Bahçedeki fidanlar büyüdü.",words:[]},
  {type:"Sözcük anlamı",question:"Anlamları verilen sözcükleri dinlediğiniz metinden bularak yazınız.",answer:"",evidence:"Bahçedeki fidanlar büyüdü.",words:[
   {word:"Adana",meaning:"Bir şehir"},{word:"fidanlar",meaning:"Genç ağaçlar"},{word:"ağaç",meaning:"Odunsu bitki"},{word:"öğrenciler",meaning:"Okulda eğitim görenler"}
  ]}
 ]
};

test("Qwen3 output is parsed into 4 source-backed questions plus one vocabulary question",()=>{
 assert.equal(OLLAMA_MODEL,"qwen3:4b");
 assert.match(localQuestionInstructions,/SADECE TÜRKÇE/u);
 const output=normalizeLocalModelOutput(text,{message:{content:JSON.stringify(valid)}});
 assert.equal(output?.length,5);
 assert.equal(output?.[4].words?.length,4);
});

test("incorrect source evidence and unsupported words fail closed",()=>{
 const mutated=structuredClone(valid);
 mutated.questions[1].evidence="Ziyâ Paşa hastaları iyileştirdi.";
 assert.equal(normalizeLocalModelOutput(text,{message:{content:JSON.stringify(mutated)}}),null);
 const wrongWord=structuredClone(valid);
 wrongWord.questions[4].words[0].word="kitap";
 assert.equal(normalizeLocalModelOutput(text,{message:{content:JSON.stringify(wrongWord)}}),null);
});

test("thinking text, malformed and incomplete output cannot become exam questions",()=>{
 assert.equal(normalizeLocalModelOutput(text,{message:{content:'<think>private</think>'+JSON.stringify(valid)}}),null);
 assert.equal(normalizeLocalModelOutput(text,{message:{content:"not json"}}),null);
 assert.equal(normalizeLocalModelOutput(text,{message:{content:JSON.stringify({questions:valid.questions.slice(0,4)})}}),null);
});

test("Turkish orthography fixes do not mutate evidence or answers",()=>{
 const sample=structuredClone(valid);
 sample.questions[0].question="Bir kaç kişi ağaç dikti?";
 const result=normalizeLocalModelOutput(text,{message:{content:JSON.stringify(sample)}});
 assert.equal(result?.[0].question,"Birkaç kişi ağaç dikti?");
 assert.equal(result?.[0].answer,"Ziyâ Paşa");
 assert.equal(result?.[0].evidence,evidence);
});

test("vocabulary evidence is anchored to an exact original sentence instead of AI transcription",()=>{
 const changed=structuredClone(valid);
 changed.questions[4].evidence="Fidanlar adanada büyümüş.";
 const result=normalizeLocalModelOutput(text,{message:{content:JSON.stringify(changed)}});
 assert.equal(result?.length,5);
 assert.equal(result?.[4].evidence,"Ziyâ Paşa Adana'da sıtmayla mücadele edilmesini istiyordu.");
 assert.equal(result?.[4].words?.length,4);
});

test("vocabulary evidence anchoring never forgives non-source words or invented short-answer evidence",()=>{
 const wrongWord=structuredClone(valid);
 wrongWord.questions[4].evidence="Kaynaksız ifade.";
 wrongWord.questions[4].words[0].word="aslaolmayansözcük";
 assert.equal(normalizeLocalModelOutput(text,{message:{content:JSON.stringify(wrongWord)}}),null);
 const wrongFact=structuredClone(valid);
 wrongFact.questions[2].evidence="Olay burada gerçekleşmedi.";
 assert.equal(normalizeLocalModelOutput(text,{message:{content:JSON.stringify(wrongFact)}}),null);
});
