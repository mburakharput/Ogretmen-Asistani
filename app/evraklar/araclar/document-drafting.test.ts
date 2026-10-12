import {test} from "node:test";
import assert from "node:assert/strict";
import {newToolDocument,validToolArchive} from "./tool-model";
import {petitionTemplates,minuteTemplates} from "./ready-texts";
import {appendPerson,documentTemplate,missingDocumentDetails,refreshDocumentText,selectDocumentTemplate} from "./document-drafting";
const profile={schoolName:"Örnek Ortaokulu",teacherName:"Örnek Öğretmen",academicYear:"2026–2027"};
test("every minute type has its own fields and selected type survives archive reopen",()=>{
 for(const template of minuteTemplates){
  const doc=selectDocumentTemplate(newToolDocument("tutanak",profile),template);
  assert.ok(template.fields.length);assert.equal(documentTemplate(JSON.parse(JSON.stringify(doc)))?.id,template.id);
  assert.ok(validToolArchive({version:1,documents:[doc]},"tutanak"));
 }
 assert.notDeepEqual(minuteTemplates.find(t=>t.id==="teslim")?.fields,minuteTemplates.find(t=>t.id==="davranis")?.fields);
});
test("changing details updates automatic text but preserves a teacher edit",()=>{
 const doc=selectDocumentTemplate(newToolDocument("dilekce",profile),petitionTemplates[0]);
 const next=refreshDocumentText({...doc,fields:{...doc.fields,detail0:"12–13 Ekim",detail1:"Ailevi mazeret"}});
 assert.match(next.fields.body,/12–13 Ekim/);assert.match(next.fields.body,/Örnek Ortaokulu/);
 const manual={...next,fields:{...next.fields,body:"Öğretmenin özgün metni",detail0:"15 Ekim"}};
 assert.equal(refreshDocumentText(manual).fields.body,"Öğretmenin özgün metni");
 assert.match(refreshDocumentText(manual,true).fields.body,/15 Ekim/);
});
test("type change clears old incident, request details and students without changing the old document",()=>{
 const doc=selectDocumentTemplate(newToolDocument("tutanak",profile),minuteTemplates[0]);
 const previous={...doc,fields:{...doc.fields,facts:"Önceki olay",detail0:"7/A",detail8:"Eski ek"},students:[{id:"s",no:"1",name:"Öğrenci",scores:[],note:""}]};
 const changed=selectDocumentTemplate(previous,minuteTemplates.find(t=>t.id==="teslim")!);
 assert.equal(changed.fields.facts,"");assert.equal(changed.fields.detail8,undefined);assert.equal(changed.students.length,0);
 assert.equal(previous.fields.facts,"Önceki olay");assert.doesNotMatch(changed.fields.body,/Önceki olay/);
});
test("minute suggestions do not assert delivery or notifications and missing facts block completion",()=>{
 const doc=selectDocumentTemplate(newToolDocument("tutanak",profile),minuteTemplates.find(t=>t.id==="teslim")!);
 assert.ok(missingDocumentDetails(doc).includes("Olay / tespit yeri"));
 assert.equal(doc.fields.detail0,"");assert.equal(doc.fields.actions,"");
 const complete=refreshDocumentText({...doc,fields:{...doc.fields,detail0:"12 kitap",place:"Öğretmenler odası",facts:"12 kitap sayıldı."}});
 assert.equal(missingDocumentDetails(complete).length,0);
 assert.doesNotMatch(complete.fields.body,/Tarafların açıklamaları/);
});
test("person addition is unique and reaches the generated text without contact details",()=>{
 let doc=selectDocumentTemplate(newToolDocument("dilekce",profile),petitionTemplates.find(t=>t.id==="gezi")!);
 const involved=appendPerson(appendPerson("","Ayşe · 5/A · okul no 1"),"Ayşe · 5/A · okul no 1");
 assert.equal(involved.split("\n").length,1);
 doc=refreshDocumentText({...doc,fields:{...doc.fields,involved}});
 assert.match(doc.fields.body,/Ayşe · 5\/A/);
});
