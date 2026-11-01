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
 {id:"vocab",type:"Sözcük anlamı",question:"Anlamları verilen sözcükleri yazınız.",answer:"",evidence:"",format:"definition",words}
]};
test("four definitions form one question with a native answer layout",()=>{
 const result=listeningTransferQuestions(JSON.stringify(base));
 assert.equal(result.length,2);
 assert.equal(result.filter(q=>q.layout?.kind==="definition-words").length,1);
 assert.equal(result[1].layout?.entries.length,4);
 assert.equal(result.reduce((sum,q)=>sum+q.points,0),100);
 assert.equal(result[0].approved,false);
 assert.equal(result[0].readingTextId,undefined);
});
test("four or five definitions can become one crossing crossword",()=>{
 const result=listeningTransferQuestions(JSON.stringify({...base,questions:[base.questions[0],{...base.questions[1],format:"crossword"}]}));
 assert.equal(result.length,2);
 assert.equal(result[1].layout?.kind,"puzzle-crossword");
 assert.equal(result[1].layout?.puzzle?.length,4);
});
test("less than four words and split vocabulary questions are rejected",()=>{
 const onlyThree={...base.questions[1],words:words.slice(0,3)};
 assert.throws(()=>listeningTransferQuestions(JSON.stringify({...base,questions:[base.questions[0],onlyThree]})),/4 veya 5|Taslak/);
 assert.throws(()=>listeningTransferQuestions(JSON.stringify({...base,questions:[base.questions[0],base.questions[1],base.questions[1]]})),/4 veya 5|Taslak|yinelenen/);
});

test("five meanings remain a single printed vocabulary question",()=>{
 const five=[...words,{meaning:"Yazı yazmaya yarayan araç.",word:"kalem"}];
 const questions=[base.questions[0],{...base.questions[1],words:five}];
 const result=listeningTransferQuestions(JSON.stringify({...base,questions}));
 assert.equal(result.length,2);
 assert.equal(result[1].layout?.kind,"definition-words");
 assert.equal(result[1].layout?.entries.length,5);
 assert.equal(result[1].answer.split("\n").length,5);
 assert.equal(result.reduce((sum,q)=>sum+q.points,0),100);
});
