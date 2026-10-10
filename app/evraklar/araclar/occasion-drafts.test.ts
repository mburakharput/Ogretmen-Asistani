import {test} from "node:test";
import assert from "node:assert/strict";
import {newToolDocument} from "./tool-model";
import {occasionDraft} from "./occasion-drafts";
import {categoryOf,occasionProfiles} from "./occasion-profiles";
import {officialDays} from "../../data/social-activities";
import {toolHtml} from "./tool-html";
const profile={schoolName:"Örnek Ortaokulu",teacherName:"Öğretmen",academicYear:"2026–2027"};
const program=(id:number,details={})=>{const day=officialDays.find(d=>d.id===id)!;return occasionDraft({...newToolDocument("kutlama",profile,String(id),day.title),date:"2026-11-10"},day.title,details);};
test("each observance receives a topic-specific draft, not one shared text",()=>{
 const texts=officialDays.map(d=>program(d.id).fields.speech);
 assert.equal(new Set(texts).size,officialDays.length);
 for(const d of officialDays)assert.ok(program(d.id).rows.length>=5,d.title);
});
test("national days get a ceremony section and other days do not",()=>{
 assert.ok(program(15).rows.some(r=>r[1].includes("İstiklal Marşı")));
 assert.ok(!program(47).rows.some(r=>r[1].includes("İstiklal Marşı")));
 assert.match(program(19,{time:"09:00"}).rows.find(r=>r[1].includes("Saygı"))![0],/^09\.05/);
});
test("school, year, date and chosen assignees fill the program",()=>{
 const d=program(25,{time:"10:00",place:"Konferans salonu",presenter1:"Ada",presenter2:"Can",speaker:"Mina",poemReader:"Efe"});
 const html=toolHtml(d);
 assert.match(html,/Örnek Ortaokulu/);assert.match(html,/2026–2027/);assert.match(html,/10 Kasım 2026/);
 assert.match(html,/Ada:/);assert.match(html,/Can:/);assert.ok(d.rows.some(r=>r[2]==="Mina")&&d.rows.some(r=>r[2]==="Efe"));
 assert.match(d.rows[0][0],/^10\.00/);
});
test("catalog categories cover every day and profiles never copy long third-party text",()=>{
 for(const d of officialDays)assert.ok(categoryOf(d.id));
 for(const p of Object.values(occasionProfiles))assert.ok(p.poem.split("\n").length<=4);
});
