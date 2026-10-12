import {test} from "node:test";
import assert from "node:assert/strict";
import {newToolDocument} from "./tool-model";
import {occasionDraft,occasionDefaultDate} from "./occasion-drafts";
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

test("fixed observance dates follow the academic year and role fields survive saving",()=>{
 assert.equal(occasionDefaultDate("15","2026–2027"),"2026-10-29");
 const d=program(15,{presenter1:"Ada",presenter2:"Can",speaker:"Mina",poemReader:"Efe",coordinator:"Öğretmen",time:"09:00",place:"Bahçe"});
 const saved=JSON.parse(JSON.stringify(d));
 for(const [key,value] of Object.entries({presenter1:"Ada",presenter2:"Can",speaker:"Mina",poemReader:"Efe",coordinator:"Öğretmen",time:"09:00",place:"Bahçe"}))assert.equal(saved.fields[key],value);
});
test("10 November speaking starts after the 09.05 ceremony rather than overlapping it",()=>{
 const d=program(19,{time:"09:00"});
 assert.match(d.rows.find(r=>r[1].includes("konuşması"))![0],/^09\.08/);
});

test("all programs have detailed topic-specific spoken text and omit preparation notes and class header",()=>{
 const texts=new Set<string>();
 for(const day of officialDays){
  const d=program(day.id,{presenter1:"Ada",presenter2:"Can",speaker:"Mina",poemReader:"Efe",coordinator:"Öğretmen"});
  assert.ok(d.rows.length>=8,day.title);
  const spoken=d.rows.map(r=>r[3]).join(" ");
  assert.ok(spoken.length>2000,day.title);
  assert.match(spoken,/Ada:/);assert.match(spoken,/Can:/);
  texts.add(d.fields.speech);
  const html=toolHtml({...d,fields:{...d.fields,materials:"TEKNİK HAZIRLIK NOTU",evaluation:"PROGRAM SONU KONTROL NOTU"}});
  assert.doesNotMatch(html,/TEKNİK HAZIRLIK NOTU|PROGRAM SONU KONTROL NOTU|Materyal|kaynak önerisi/);
  assert.match(html,/Sunucu metni/);
  assert.doesNotMatch(html.match(/<p class="meta">.*?<\/p>/)?.[0]||"",/5\/A|5-A/);
 }
 assert.equal(texts.size,officialDays.length);
});
