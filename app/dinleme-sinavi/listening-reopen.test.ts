import assert from "node:assert/strict";
import test from "node:test";
import {createListeningExam} from "./listening-archive";
import {listeningDraftFromExam} from "./listening-reopen";
import {parseListeningDraft} from "./listening-draft";

const passage="Çocuklar Adana'da ağaç dikti.";
const raw=JSON.stringify({title:"5. Sınıf Dinleme Sınavı",grade:5,text:passage,gender:"male",speed:1.1,voiceURI:"",questions:[
 {id:"1",type:"Kısa cevaplı",question:"Çocuklar nerede ağaç dikti?",answer:"Adana'da.",evidence:passage},
 {id:"q2",type:"Kısa cevaplı",question:"Ne dikildi?",answer:"Ağaç.",evidence:"Çocuklar Adana'da ağaç dikti."},
 {id:"q3",type:"Kısa cevaplı",question:"Kimler ağaç dikti?",answer:"Çocuklar.",evidence:"Çocuklar Adana'da ağaç dikti."},
 {id:"q4",type:"Kısa cevaplı",question:"Nerede oldu?",answer:"Adana.",evidence:"Çocuklar Adana'da ağaç dikti."},
 {id:"words",type:"Sözcük anlamı",question:"Anlamları verilen sözcükleri yazınız.",answer:"",evidence:"",format:"definition",words:[{meaning:"Ağaçlarla kaplı alan.",word:"orman"},{meaning:"Üzerinde yazı yazılan eşya.",word:"masa"},{meaning:"Sayfaları olan eser.",word:"kitap"},{meaning:"Eğitim gören kişi.",word:"öğrenci"}]}
]});
const meta={classId:"5-A",classGrade:5,classBranch:"Türkçe",year:"2026-2027",date:"2026-11-01",term:"1",number:"1"};

test("archived listening exam reopens as independent editable draft",()=>{
 const exam=createListeningExam(raw,meta);
 const draft=listeningDraftFromExam(exam);
 assert.equal(draft.text,passage);
 assert.equal(draft.speed,1.1);
 assert.equal(draft.gender,"male");
 assert.equal(draft.questions[0].question,exam.questions[0].text);
 assert.deepEqual(draft.questions[4].words?.map(w=>w.word),["orman","masa","kitap","öğrenci"]);
 assert.deepEqual(parseListeningDraft(JSON.stringify(draft)),draft);
 draft.questions[0].question="Yeni soru?";
 assert.notEqual(draft.questions[0].question,exam.questions[0].text);
});

test("ordinary exam without narration cannot reopen",()=>{
 const exam=createListeningExam(raw,meta);
 delete exam.listening;
 assert.throws(()=>listeningDraftFromExam(exam),/dinleme metni/);
});

test("merged crossword reopens with all separate clues and exact answers",()=>{
 const exam=createListeningExam(raw,meta);
 exam.questions[4].layout={
  kind:"puzzle-crossword",prompt:"Bulmacayı çözünüz.",entries:["Ağaçlarla kaplı alan","Bir mobilya","Bir eser","Okulda öğrenen kişi"],imageLayout:"auto",
  puzzle:[{clue:"Ağaçlarla kaplı alan",answer:"orman",revealed:[]},{clue:"Bir mobilya",answer:"masa",revealed:[]},{clue:"Bir eser",answer:"kitap",revealed:[]},{clue:"Okulda öğrenen kişi",answer:"öğrenci",revealed:[]}]
 };
 const draft=listeningDraftFromExam(exam);
 assert.equal(draft.questions.length,5);
 assert.deepEqual(draft.questions[4].words?.map(w=>w.word),["orman","masa","kitap","öğrenci"]);
 assert.deepEqual(draft.questions[4].words?.map(w=>w.meaning),["Ağaçlarla kaplı alan","Bir mobilya","Bir eser","Okulda öğrenen kişi"]);
 assert.equal(draft.questions[4].format,"crossword");
});
