import assert from "node:assert/strict";
import test from "node:test";
import {POST} from "./route";
const request=(purpose="text")=>new Request("http://localhost:3000/api/metin-goruntusu",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({image:"data:image/jpeg;base64,YQ==",purpose})});
test("unavailable local image service produces an actionable error",async()=>{
 const original=globalThis.fetch;globalThis.fetch=async()=>{throw new TypeError("fetch failed");};
 try{const response=await POST(request("schedule"));const body=await response.json();assert.equal(response.status,400);assert.match(body.error,/Ollama uygulamasını aç/);assert.ok(!body.error.includes("fetch failed"));}finally{globalThis.fetch=original;}
});
test("schedule OCR preserves timetable layout while ordinary text requests keep transcription behavior",async()=>{
 const original=globalThis.fetch;const prompts:string[]=[];
 globalThis.fetch=async(_url,options)=>{const body=JSON.parse(String(options?.body));prompts.push(body.messages[0].content);return Response.json({message:{content:JSON.stringify({text:"Pazartesi\n1. ders 5/A Türkçe"})}});};
 try{assert.equal((await POST(request("schedule"))).status,200);assert.equal((await POST(request())).status,200);assert.match(prompts[0],/weekday and lesson period/);assert.match(prompts[1],/printed Turkish text/);}finally{globalThis.fetch=original;}
});
