import {test} from "node:test";
import assert from "node:assert/strict";
import {parseListeningPaperOptions,selectEligibleClasses,LISTENING_PAPER_OPTIONS_KEY,validExamDate} from "./paper-workspace";
test("çoklu sınıf seçimi kâğıt tercihlerinde korunur",()=>{
 const original={classId:"5-a",classIds:["5-a","5-b"],template:"plain",personal:true,qr:true,oneSide:false,examDate:"2026-11-20",term:"2",examNumber:"3"};
 assert.deepEqual(parseListeningPaperOptions(JSON.stringify(original)),original);
 assert.match(LISTENING_PAPER_OPTIONS_KEY,/paper-options/);
});
test("eski tek sınıflı taslaklar açılır",()=>{
 const v={classId:"5-a",template:"letterhead",personal:false,qr:false,oneSide:true};
 const parsed=parseListeningPaperOptions(JSON.stringify(v));
 assert.deepEqual(parsed&&{...parsed,examDate:undefined},{...v,classIds:["5-a"],examDate:undefined,term:"1",examNumber:"1"});
 assert.ok(parsed&&validExamDate(parsed.examDate));
});
test("geçersiz, tekrarlanan veya boş seçimler reddedilir",()=>{
 assert.equal(parseListeningPaperOptions(null),null);
 assert.equal(parseListeningPaperOptions("{"),null);
 const base={classId:"5-a",template:"plain",personal:false,qr:false,oneSide:true};
 for(const classIds of [[],["5-b"],["5-a","5-a"],["5-a",42]])assert.equal(parseListeningPaperOptions(JSON.stringify({...base,classIds})),null);
 assert.equal(parseListeningPaperOptions(JSON.stringify({...base,template:"other"})),null);
});
test("seçim listesi yalnız uygun sınıfları korur",()=>{
 assert.deepEqual(selectEligibleClasses(["5-b","9-x","5-a"],[{id:"5-a"},{id:"5-b"}]),["5-a","5-b"]);
});

test("sınav tarihi takvimde gerçekten bulunan gün olmalıdır",()=>{
 assert.equal(validExamDate("2026-02-29"),false);
 assert.equal(validExamDate("2028-02-29"),true);
 for(const examDate of ["2026-13-01","2026-11-31","01.11.2026",""]){
  assert.equal(validExamDate(examDate),false);
  const v={classId:"5-a",classIds:["5-a"],template:"plain",personal:false,qr:false,oneSide:true,examDate,term:"1",examNumber:"1"};
  assert.equal(parseListeningPaperOptions(JSON.stringify(v)),null);
 }
});
test("dönem ve sınav numarası geçerli seçimlerle sınırlıdır",()=>{
 const v={classId:"5-a",classIds:["5-a"],template:"plain",personal:false,qr:false,oneSide:true,examDate:"2026-11-20",term:"1",examNumber:"2"};
 assert.deepEqual(parseListeningPaperOptions(JSON.stringify(v)),v);
 assert.equal(parseListeningPaperOptions(JSON.stringify({...v,term:"4"})),null);
 assert.equal(parseListeningPaperOptions(JSON.stringify({...v,examNumber:"5"})),null);
});
