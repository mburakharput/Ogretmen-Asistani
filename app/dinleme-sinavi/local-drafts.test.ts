import assert from "node:assert/strict";
import test from "node:test";
import {readListeningDrafts,upsertListeningDraft} from "./local-drafts";
const draft={title:"Dinleme",textTitle:"Ziya Paşa",grade:5,text:"Dinleme metni",speed:1,voiceURI:"",questions:[{id:"1",type:"Kısa cevaplı" as const,question:"Nerede?",answer:"Adana",evidence:""}]};
test("drafts survive JSON roundtrip with questions",()=>{
 const item={id:"a",name:"Sınav taslağım",updatedAt:"2026-11-01T12:00:00.000Z",draft};
 assert.deepEqual(readListeningDrafts(JSON.stringify(upsertListeningDraft([],item)))[0].draft,draft);
});
test("saving an existing draft updates rather than duplicates",()=>{
 const item={id:"a",name:"Önceki",updatedAt:"2026-11-01T12:00:00.000Z",draft};
 const next=upsertListeningDraft([item],{...item,name:"Güncel"});
 assert.equal(next.length,1);assert.equal(next[0].name,"Güncel");
});
test("corrupted storage does not crash the editor",()=>{
 assert.deepEqual(readListeningDrafts("bad json"),[]);
 assert.deepEqual(readListeningDrafts(null),[]);
});
