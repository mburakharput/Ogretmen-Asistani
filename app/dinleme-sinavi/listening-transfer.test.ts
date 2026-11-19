import assert from "node:assert/strict";
import test from "node:test";
import {listeningTransferQuestions} from "./listening-transfer";

const text="Çocuklar Adana'da ağaç dikti. Ormanda masalar kuruldu, öğrenciler kitaplarını getirdi.";
const words=[
 {meaning:"Ağaçlarla kaplı geniş alan.",word:"orman"},
 {meaning:"Üzerinde yazı yazılan eşya.",word:"masa"},
 {meaning:"Okumak için kullanılan yapraklı eser.",word:"kitap"},
 {meaning:"Eğitim gören kişi.",word:"öğrenci"}
];
const base={title:"Dinleme",grade:5,text,questions:[
 {id:"short",type:"Kısa cevaplı",question:"Nerede ağaç dikildi?",answer:"Adana'da.",evidence:text},
 {id:"short2",type:"Kısa cevaplı",question:"Çocuklar ne dikti?",answer:"Ağaç.",evidence:text},
 {id:"short3",type:"Kısa cevaplı",question:"Öğrenciler ne getirdi?",answer:"Kitap.",evidence:text},
 {id:"short4",type:"Kısa cevaplı",question:"Ağaçlar nerede?",answer:"Adana.",evidence:text},
 {id:"vocab",type:"Sözcük anlamı",question:"Anlamları verilen sözcükleri yazınız.",answer:"",evidence:"",format:"definition",words}
]};
test("four definitions form one question with a native answer layout",()=>{
 const result=listeningTransferQuestions(JSON.stringify(base));
 assert.equal(result.length,5);
 assert.equal(result.filter(q=>q.layout?.kind==="definition-words").length,1);
 assert.equal(result[4].layout?.entries.length,4);
 assert.equal(result.reduce((sum,q)=>sum+q.points,0),100);
 assert.equal(result[0].approved,false);
 assert.equal(result[0].readingTextId,undefined);
});
test("four or five definitions can become one crossing crossword",()=>{
 const result=listeningTransferQuestions(JSON.stringify({...base,questions:[...base.questions.slice(0,4),{...base.questions[4],format:"crossword"}]}));
 assert.equal(result.length,5);
 assert.equal(result[4].layout?.kind,"puzzle-crossword");
 assert.equal(result[4].layout?.puzzle?.length,4);
});
test("less than four words and split vocabulary questions are rejected",()=>{
 const onlyThree={...base.questions[4],words:words.slice(0,3)};
 assert.throws(()=>listeningTransferQuestions(JSON.stringify({...base,questions:[...base.questions.slice(0,4),onlyThree]})),/4 veya 5|Taslak/);
 assert.throws(()=>listeningTransferQuestions(JSON.stringify({...base,questions:[...base.questions.slice(0,4),base.questions[4],base.questions[4]]})),/4 veya 5|Taslak|yinelenen/);
});

test("five meanings remain a single printed vocabulary question",()=>{
 const five=[...words,{meaning:"Yazı yazmaya yarayan araç.",word:"kalem"}];
 const questions=[...base.questions.slice(0,4),{...base.questions[4],words:five}];
 const result=listeningTransferQuestions(JSON.stringify({...base,questions}));
 assert.equal(result.length,5);
 assert.equal(result[4].layout?.kind,"definition-words");
 assert.equal(result[4].layout?.entries.length,5);
 assert.equal(result[4].answer.split("\n").length,5);
 assert.equal(result.reduce((sum,q)=>sum+q.points,0),100);
});

test("five short answers transfer without a vocabulary question",()=>{
 const questions=Array.from({length:5},(_,i)=>({id:`s${i}`,type:"Kısa cevaplı",question:`Dinleme sorusu ${i+1}?`,answer:`Yanıt ${i+1}`,evidence:text}));
 const result=listeningTransferQuestions(JSON.stringify({...base,questions}));
 assert.equal(result.length,5);
 assert.ok(result.every(q=>!q.layout));
 assert.equal(result.reduce((sum,q)=>sum+q.points,0),100);
});

test("custom vocabulary instruction remains unchanged in both printable question and layout",()=>{
 const prompt="Anlamları verilen sözcükleri dinlediğiniz metinden bularak yazınız.";
 for(const format of ["definition","crossword"] as const){
  const questions=[...base.questions.slice(0,4),{...base.questions[4],question:prompt,format}];
  const result=listeningTransferQuestions(JSON.stringify({...base,questions}));
  assert.equal(result[4].text,prompt);
  assert.equal(result[4].layout?.prompt,prompt);
 }
});


test("teacher-selected bold question stem reaches the printed exam without changing points",()=>{
 const questions=base.questions.map((q,i)=>({...q,...(i===0?{questionBold:true}:{})}));
 const out=listeningTransferQuestions(JSON.stringify({...base,questions}));
 assert.equal(out[0].questionBold,true);
 assert.equal(out[1].questionBold,undefined);
 assert.equal(out[0].points,20);
 assert.equal(out[0].text,base.questions[0].question);
});
