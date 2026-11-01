import assert from "node:assert/strict";
import test from "node:test";
import {listeningTransferQuestions} from "./listening-transfer";

const base = {title:"Dinleme",grade:5,text:"Adana'da ağaçlandırma yapıldı.",questions:[{id:"q1",type:"Kısa cevaplı",question:"Nerede ağaçlandırma yapıldı?",answer:"Adana'da.",evidence:"Adana'da ağaçlandırma yapıldı."}]};
test("listening transfer produces unapproved existing question model",()=>{
  const items=listeningTransferQuestions(JSON.stringify(base));
  assert.equal(items.length,1);
  assert.equal(items[0].approved,false);
  assert.equal(items[0].points,100);
  assert.equal(items[0].sharedPassage,undefined);
  assert.equal(items[0].readingTextId,undefined);
});
test("definition question uses existing definition layout",()=>{
  const questions=[{id:"w1",type:"Sözcük anlamı",question:"Anlamı verilen sözcüğü yazınız.",answer:"ağaçlandırma",evidence:base.text,format:"definition",clue:"Bir yeri ağaçlarla kaplama işi."}];
  const result=listeningTransferQuestions(JSON.stringify({...base,questions}));
  assert.equal(result[0].layout?.kind,"definition-words");
});
test("word-box puzzle uses existing puzzle layout",()=>{
  const questions=[{id:"w1",type:"Sözcük anlamı",question:"İpucuna göre bulmacayı çözünüz.",answer:"orman",evidence:base.text,format:"crossword",clue:"Ağaçlarla kaplı geniş alan."}];
  const result=listeningTransferQuestions(JSON.stringify({...base,questions}));
  assert.equal(result[0].layout?.kind,"puzzle-rows");
});
test("missing clue is rejected",()=>{
  const questions=[{id:"w1",type:"Sözcük anlamı",question:"Sözcüğü bulunuz.",answer:"orman",evidence:base.text,format:"definition"}];
  assert.throws(()=>listeningTransferQuestions(JSON.stringify({...base,questions})),/ipucu/);
});

test("two intersecting word clues share one native crossword and retain point total",()=>{
  const questions=[
    {id:"w1",type:"Sözcük anlamı",question:"Birinci sözcük",answer:"orman",evidence:base.text,format:"crossword",clue:"Ağaçlarla kaplı alan."},
    {id:"w2",type:"Sözcük anlamı",question:"İkinci sözcük",answer:"masa",evidence:base.text,format:"crossword",clue:"Üzerinde yazı yazılan eşya."}
  ];
  const result=listeningTransferQuestions(JSON.stringify({...base,questions}));
  assert.equal(result.length,1);
  assert.equal(result[0].layout?.kind,"puzzle-crossword");
  assert.equal(result[0].layout?.puzzle?.length,2);
  assert.equal(result.reduce((sum,q)=>sum+q.points,0),100);
});
test("non-intersecting word clues cannot become a crossword",()=>{
  const questions=[
    {id:"w1",type:"Sözcük anlamı",question:"Birinci sözcük",answer:"orman",evidence:base.text,format:"crossword",clue:"Ağaçlarla kaplı alan."},
    {id:"w2",type:"Sözcük anlamı",question:"İkinci sözcük",answer:"kütük",evidence:base.text,format:"crossword",clue:"Kesilmiş ağaç parçası."}
  ];
  assert.throws(()=>listeningTransferQuestions(JSON.stringify({...base,questions})),/kesişen/);
});
