import assert from "node:assert/strict";
import test from "node:test";
import {parseListeningDraft} from "./listening-draft";

const valid = {title:"Dinleme Sınavı",grade:5,text:"Adana'da ağaçlar dikildi.",speed:1,voiceURI:"",questions:[{id:"q-1",type:"Kısa cevaplı",question:"Nereye ağaç dikildi?",answer:"Adana'ya.",evidence:"Adana'da ağaçlar dikildi."}]};

test("reopens a well-formed downloaded draft", () => {
  assert.deepEqual(parseListeningDraft(JSON.stringify(valid)),valid);
});
test("rejects invalid JSON and malformed questions", () => {
  assert.throws(() => parseListeningDraft("{"), /JSON/);
  assert.throws(() => parseListeningDraft(JSON.stringify({...valid,questions:[{id:"x"}]})), /geçersiz/);
});
test("rejects wrong grade, rate and duplicate ids", () => {
  assert.throws(() => parseListeningDraft(JSON.stringify({...valid,grade:4})));
  assert.throws(() => parseListeningDraft(JSON.stringify({...valid,speed:5})));
  assert.throws(() => parseListeningDraft(JSON.stringify({...valid,questions:[valid.questions[0],valid.questions[0]]})), /yinelenen/);
});


test("bold preference persists and old drafts are still accepted",()=>{
 const marked={...valid,questions:[{...valid.questions[0],questionBold:true}]};
 assert.equal(parseListeningDraft(JSON.stringify(marked)).questions[0].questionBold,true);
 assert.equal(parseListeningDraft(JSON.stringify(valid)).questions[0].questionBold,undefined);
 assert.throws(()=>parseListeningDraft(JSON.stringify({...valid,questions:[{...valid.questions[0],questionBold:"yes"}]})),/geçersiz/);
});
