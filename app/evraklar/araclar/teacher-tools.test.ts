import {test} from "node:test";
import assert from "node:assert/strict";
import {newToolDocument,rubricTotal,validToolArchive,validToolDocument} from "./tool-model";
import {teacherTools} from "./tool-catalog";
import {toolHtml} from "./tool-html";
import {preparedGuidance} from "./draft-guidance";
import {newDocument,validDocument} from "../document-model";
import {expandDocument} from "../expanded-sections";
import {preferenceKeyAllowed,preparationPayloadAllowed} from "../../api/hesap-ayar/key-policy";
import {bepStepError,toggleSuggestion} from "./bep-options";
import {toolSteps} from "./tool-workflow";
const profile={schoolName:"Örnek Ortaokulu",teacherName:"Öğretmen",academicYear:"2026–2027"};
test("all starter tools are valid account drafts",()=>{
 for(const kind of Object.keys(teacherTools))assert.equal(validToolDocument(newToolDocument(kind,profile)),true,kind);
});
test("rubrics preserve missing evaluations and scale positive weights",()=>{
 const rows=[["Anlam","30"],["Dil","10"]];
 assert.equal(rubricTotal(rows,[15,5]),50);
 assert.equal(rubricTotal(rows,[0,0]),0);
 for(const scores of [[null,5],[15],[31,5],[NaN,0]])assert.equal(rubricTotal(rows,scores),null);
 assert.equal(rubricTotal([["Yanlış","-1"],["Dil","10"]],[0,5]),null);
 assert.equal(rubricTotal([["Anlam","0"]],[0]),null);
});
test("malformed records and inherited tool names are rejected without throwing",()=>{
 for(const kind of ["constructor","__proto__","unknown"])assert.equal(validToolDocument({...newToolDocument("gunluk",profile),kind}),false);
 assert.equal(validToolDocument({...newToolDocument("gunluk",profile),students:[null]}),false);
 assert.equal(validDocument({...newDocument("sok",profile),sections:[null]}),false);
 assert.equal(preferenceKeyAllowed("teacher-tool-v1:constructor"),false);
});
test("rubric archive refuses misaligned or excessive scores and duplicate students",()=>{
 const d=newToolDocument("katilim",profile),s={id:"s1",no:"42",name:"Öğrenci",scores:[20,20,20,20,20],note:""};d.students=[s];
 assert.equal(validToolArchive({version:1,documents:[d]}),true);
 assert.equal(validToolDocument({...d,students:[{...s,scores:[20,20]}]}),false);
 assert.equal(validToolDocument({...d,students:[{...s,scores:[21,20,20,20,20]}]}),false);
 assert.equal(validToolDocument({...d,students:[s,s]}),false);
});
test("UTF-8 archive size and context isolation apply on the server",()=>{
 const d=newToolDocument("pano",profile,"29-ekim");
 assert.equal(preparationPayloadAllowed("teacher-tool-v1:pano:29-ekim",{version:1,documents:[d]}),true);
 assert.equal(preparationPayloadAllowed("teacher-tool-v1:pano:10-kasim",{version:1,documents:[d]}),false);
 d.fields.purpose="ş".repeat(8000);
 const documents=Array.from({length:12},(_,i)=>({...d,id:String(i)}));
 assert.equal(validToolArchive({version:1,documents}),false);
});
test("expanding a saved document preserves all teacher text and is idempotent",()=>{
 const d=newDocument("zumre",profile);d.sections=[{title:"Özel gündem",text:"Gerçek toplantı notum"}];
 const expanded=expandDocument(d);
 assert.deepEqual(expanded.sections[0],d.sections[0]);assert.equal(d.sections.length,1);
 assert.deepEqual(expandDocument(expanded),expanded);assert.equal(validDocument(expanded),true);
});
test("preparation guidance fills blanks without inventing or replacing observations",()=>{
 const d=newToolDocument("maarif-aylik",profile);d.fields.assessment="Öğretmenin gerçek bulgusu";
 const next=preparedGuidance(d);assert.equal(next.fields.assessment,d.fields.assessment);
 assert.equal(next.fields.support,"");assert.equal(d.fields.support,"");assert.deepEqual(preparedGuidance(next),next);
});
test("exports escape text and use the selected monthly grade",()=>{
 const d=newToolDocument("maarif-aylik",profile);d.fields.grade="8";d.fields.themes='<script>alert("x")</script>';
 const html=toolHtml(d);assert.ok(!html.includes("<script>"));assert.match(html,/&lt;script&gt;/);assert.match(html,/8\. sınıf/);assert.ok(!html.includes("5/A"));
});
test("optional suggestions toggle without deleting teacher observations",()=>{
 const text="Öğretmenin kendi gözlemi";
 const added=toggleSuggestion(text,"Seçilen gözlem");
 assert.equal(toggleSuggestion(added,"Seçilen gözlem"),text);
});
test("BEP progression checks report selections, dates and complete goals",()=>{
 const d=newToolDocument("bep",profile);d.date="2026-09-14";d.fields.end="2027-06-18";
 assert.equal(bepStepError(d,0),"");assert.ok(bepStepError(d,1));
 d.fields.diagnoses="Rapordaki tanı";assert.equal(bepStepError(d,1),"");
 d.fields.grade="5";d.fields.subjects="Türkçe";assert.equal(bepStepError(d,2),"");
 assert.ok(bepStepError(d,6));
 d.rows=[["Türkçe · T.O.5.1 · Amaç","Kısa amaç","4/5","Model olma","4 hafta / öğretmen","Öğrenci ürünü"]];
 assert.equal(bepStepError(d,6),"");d.fields.grade="6";assert.ok(bepStepError(d,6));
 d.fields.end="2027-02-30";assert.ok(bepStepError(d,0));
});
test("document workflows omit irrelevant empty steps",()=>{
 assert.deepEqual(toolSteps("dilekce").map(s=>s.id),[0,1,3]);
 assert.deepEqual(toolSteps("veli-izin").map(s=>s.id),[0,1,3]);
 assert.deepEqual(toolSteps("ogretmen-dosyasi").map(s=>s.id),[0,2,3]);
 assert.deepEqual(toolSteps("performans").map(s=>s.id),[0,1,2,3]);
});
test("BEP export includes the chosen report, subjects and behavior supports",()=>{
 const d=newToolDocument("bep",profile);d.fields.grade="7";d.fields.diagnoses="Rapordaki ifade";d.fields.subjects="Türkçe\nMatematik";d.fields.behavior="Görsel akış kullanılacak";
 const html=toolHtml(d);for(const value of ["7. sınıf","Rapordaki ifade","Matematik","Görsel akış kullanılacak"])assert.ok(html.includes(value));
 assert.match(html,/A4 landscape/);
});

test("monthly reports never print old preparation prompts but preserve real teacher text",()=>{
 const d=newToolDocument("maarif-aylik",profile);
 d.fields.outcomes="Çıktı kodu ve adı → seçilen süreç bileşeni → hedeflenen öğrenci davranışı. Yıllık planla eşleşmesini kontrol edin.";
 d.fields.family="12 Ekim tarihinde iki veliyle öğrencilerin okuma düzeni üzerine görüştüm.";
 const html=toolHtml(d);
 assert.doesNotMatch(html,/eşleşmesini kontrol edin|hedeflenen öğrenci davranışı/);
 assert.match(html,/12 Ekim tarihinde iki veliyle/);
 assert.equal(preparedGuidance(d).fields.skills,"");
});
