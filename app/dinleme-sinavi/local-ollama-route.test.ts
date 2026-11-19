import assert from "node:assert/strict";
import test from "node:test";
import {GET,POST} from "../api/dinleme-soru-yerel/route";

const localUrl="http://127.0.0.1:38117/api/dinleme-soru-yerel";
const localOrigin="http://127.0.0.1:38117";
const text="Ziyâ Paşa Adana'da sıtmayla mücadele edilmesini istiyordu. Bu amaçla ağaç dikilmesini sağladı. Bahçedeki fidanlar büyüdü. Öğrenciler bu olayı öğrendi.";
const evidence="Ziyâ Paşa Adana'da sıtmayla mücadele edilmesini istiyordu.";
const action="Bu amaçla ağaç dikilmesini sağladı.";
const questions=[
 {type:"Kısa cevaplı",question:"Adana'da sıtmayla mücadele edilmesini kim istiyordu?",answer:"Ziyâ Paşa",evidence,words:[]},
 {type:"Kısa cevaplı",question:"Ziyâ Paşa ne yapılmasını sağladı?",answer:"Ağaç dikilmesini",evidence:action,words:[]},
 {type:"Kısa cevaplı",question:"Bu olay hangi şehirde yaşandı?",answer:"Adana",evidence,words:[]},
 {type:"Kısa cevaplı",question:"Bahçedeki fidanlara ne oldu?",answer:"Büyüdüler",evidence:"Bahçedeki fidanlar büyüdü.",words:[]},
 {type:"Sözcük anlamı",question:"Anlamları verilen sözcükleri dinlediğiniz metinden bularak yazınız.",answer:"",evidence:"Bahçedeki fidanlar büyüdü.",words:[
  {word:"Adana",meaning:"Bir şehir"},{word:"fidanlar",meaning:"Genç ağaçlar"},{word:"ağaç",meaning:"Odunsu bitki"},{word:"Öğrenciler",meaning:"Okulda eğitim gören kişiler"}
 ]}
];
const post=(origin=localOrigin)=>new Request(localUrl,{
 method:"POST",headers:{"host":"127.0.0.1:38117","origin":origin,"sec-fetch-site":"same-origin","content-type":"application/json"},
 body:JSON.stringify({text,grade:5})
});
const get=()=>new Request(localUrl,{headers:{host:"127.0.0.1:38117"}});

test("local Qwen REST API accepts valid schema and rejects untrusted website",async()=>{
 const previous=process.env.TEACHER_DESKTOP_LOCAL_AI,originalFetch=globalThis.fetch;
 process.env.TEACHER_DESKTOP_LOCAL_AI="1";
 let called=0;
 globalThis.fetch=async (_input,init)=>{
  called++;
  assert.equal(init?.method,"POST");
  const request=JSON.parse(String(init?.body));
  assert.equal(request.model,"qwen3:4b");
  assert.equal(request.think,false);
  assert.equal(request.stream,false);
  assert.equal(request.format.properties.questions.minItems,5);
  return Response.json({message:{content:JSON.stringify({questions})}});
 };
 try{
  const accepted=await POST(post());
  assert.equal(accepted.status,200);
  const result=await accepted.json();
  assert.equal(result.questions.length,5);
  assert.equal(called,1);
  const blocked=await POST(post("https://attacker.example"));
  assert.equal(blocked.status,403);
  assert.equal(called,1);
 }finally{
  globalThis.fetch=originalFetch;
  if(previous===undefined)delete process.env.TEACHER_DESKTOP_LOCAL_AI;
  else process.env.TEACHER_DESKTOP_LOCAL_AI=previous;
 }
});

test("model availability differentiates stopped server and missing model",async()=>{
 const previous=process.env.TEACHER_DESKTOP_LOCAL_AI,originalFetch=globalThis.fetch;
 process.env.TEACHER_DESKTOP_LOCAL_AI="1";
 try{
  globalThis.fetch=async()=>Response.json({models:[{name:"qwen3:4b"}]});
  let result=await (await GET(get())).json();
  assert.equal(result.desktop,true);
  assert.equal(result.available,true);
  globalThis.fetch=async()=>Response.json({models:[]});
  result=await (await GET(get())).json();
  assert.equal(result.available,false);
  assert.match(result.reason,/qwen3:4b/u);
  globalThis.fetch=async()=>{throw new Error("ECONNREFUSED");};
  result=await (await GET(get())).json();
  assert.equal(result.available,false);
  assert.match(result.reason,/Ollama çalışmıyor/u);
 }finally{
  globalThis.fetch=originalFetch;
  if(previous===undefined)delete process.env.TEACHER_DESKTOP_LOCAL_AI;
  else process.env.TEACHER_DESKTOP_LOCAL_AI=previous;
 }
});

test("web deployment refuses local model access without Windows flag",async()=>{
 const previous=process.env.TEACHER_DESKTOP_LOCAL_AI,originalFetch=globalThis.fetch;
 delete process.env.TEACHER_DESKTOP_LOCAL_AI;
 globalThis.fetch=async()=>{throw new Error("No remote fetch expected");};
 try{
  const status=await (await GET(get())).json();
  assert.equal(status.desktop,false);
  assert.equal(status.available,false);
  assert.equal((await POST(post())).status,403);
 }finally{
  globalThis.fetch=originalFetch;
  if(previous!==undefined)process.env.TEACHER_DESKTOP_LOCAL_AI=previous;
 }
});

test("invalid model evidence is rejected before any question is accepted",async()=>{
 const previous=process.env.TEACHER_DESKTOP_LOCAL_AI,originalFetch=globalThis.fetch;
 process.env.TEACHER_DESKTOP_LOCAL_AI="1";
 const invalid=structuredClone(questions);
 invalid[0].evidence="Metinde olmayan bir bilgi.";
 globalThis.fetch=async()=>Response.json({message:{content:JSON.stringify({questions:invalid})}});
 try{
  const response=await POST(post());
  assert.equal(response.status,422);
  const result=await response.json();
  assert.match(result.error,/doğrulanmış|eşleşmiyor/u);
 }finally{
  globalThis.fetch=originalFetch;
  if(previous===undefined)delete process.env.TEACHER_DESKTOP_LOCAL_AI;
  else process.env.TEACHER_DESKTOP_LOCAL_AI=previous;
 }
});


test("Electron dynamic localhost port is accepted only when it is launcher-bound",async()=>{
 const previousFlag=process.env.TEACHER_DESKTOP_LOCAL_AI;
 const previousHost=process.env.TEACHER_DESKTOP_LOCAL_AI_HOST;
 const originalFetch=globalThis.fetch;
 process.env.TEACHER_DESKTOP_LOCAL_AI="1";
 process.env.TEACHER_DESKTOP_LOCAL_AI_HOST="127.0.0.1:49231";
 let requests=0;
 globalThis.fetch=async()=>{requests++;return Response.json({models:[{name:"qwen3:4b"}]});};
 try{
  const accepted=new Request("http://127.0.0.1:49231/api/dinleme-soru-yerel",{headers:{host:"127.0.0.1:49231"}});
  assert.equal((await (await GET(accepted)).json()).available,true);
  const wrongPort=new Request("http://127.0.0.1:38117/api/dinleme-soru-yerel",{headers:{host:"127.0.0.1:38117"}});
  assert.equal((await (await GET(wrongPort)).json()).desktop,false);
  // A normalized internal localhost URL is legitimate only when the
  // request still carries the exact desktop Host and browser Origin.
  const normalized=new Request("http://localhost:49231/api/dinleme-soru-yerel",{
   method:"POST",headers:{host:"127.0.0.1:49231",origin:"http://127.0.0.1:49231","sec-fetch-site":"same-origin","content-type":"application/json"},
   body:JSON.stringify({text,grade:5})
  });
  globalThis.fetch=async()=>Response.json({message:{content:JSON.stringify({questions})}});
  assert.equal((await POST(normalized)).status,200);
  globalThis.fetch=async()=>{requests++;return Response.json({models:[{name:"qwen3:4b"}]});};
  const rejected=new Request("http://127.0.0.1:49231/api/dinleme-soru-yerel",{
   method:"POST",headers:{host:"127.0.0.1:49231",origin:"https://attacker.example","sec-fetch-site":"cross-site","content-type":"application/json"},
   body:JSON.stringify({text,grade:5})
  });
  assert.equal((await POST(rejected)).status,403);
  assert.equal(requests,1);
 }finally{
  globalThis.fetch=originalFetch;
  if(previousFlag===undefined)delete process.env.TEACHER_DESKTOP_LOCAL_AI;
  else process.env.TEACHER_DESKTOP_LOCAL_AI=previousFlag;
  if(previousHost===undefined)delete process.env.TEACHER_DESKTOP_LOCAL_AI_HOST;
  else process.env.TEACHER_DESKTOP_LOCAL_AI_HOST=previousHost;
 }
});


test("first invalid model result gets one safe retry, never returns unverified questions",async()=>{
 const previous=process.env.TEACHER_DESKTOP_LOCAL_AI,originalFetch=globalThis.fetch;
 process.env.TEACHER_DESKTOP_LOCAL_AI="1";
 const invalid=structuredClone(questions);
 invalid[0].evidence="Metinde olmayan bir kanıt.";
 let calls=0;
 globalThis.fetch=async (_input,init)=>{
  calls++;
  const req=JSON.parse(String(init?.body));
  if(calls===2){
   assert.match(req.messages[2].content,/birebir/u);
   assert.equal(req.options.temperature,0);
  }
  return Response.json({message:{content:JSON.stringify({questions:calls===1?invalid:questions})}});
 };
 try{
  const response=await POST(post());
  assert.equal(response.status,200);
  assert.equal((await response.json()).questions.length,5);
  assert.equal(calls,2);
 }finally{
  globalThis.fetch=originalFetch;
  if(previous===undefined)delete process.env.TEACHER_DESKTOP_LOCAL_AI;
  else process.env.TEACHER_DESKTOP_LOCAL_AI=previous;
 }
});
