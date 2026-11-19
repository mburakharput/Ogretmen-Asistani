import {test} from "node:test";
import assert from "node:assert/strict";
import {LISTENING_WORKSPACE_KEY,parseListeningWorkspace} from "./listening-workspace";

const draft={title:"Dinleme Sınavı",textTitle:"Ziyâ Paşa",grade:5,text:"Kaynak dinleme metni. Sıtma azaldı.",speed:1,gender:"female" as const,voiceURI:"tr-TR",questions:[
 {id:"q1",type:"Kısa cevaplı",question:"Hastalık nasıl değişti?",answer:"Azaldı.",evidence:"Sıtma azaldı."}
]};
const saved={draft,step:2 as const,pauseMs:400,pitch:2,pronunciationRules:"Ziyâ = Ziya",draftId:"d1",draftName:"5/A Dinleme"};
test("sihirbazın metin, sorular, cevaplar, ses ayarları ve aşaması geri yüklenir",()=>{
 assert.match(LISTENING_WORKSPACE_KEY,/listening-workspace/);
 assert.deepEqual(parseListeningWorkspace(JSON.stringify(saved)),saved);
});
test("ilk aşamaya dönüldüğünde sorular silinmeden kayıtta kalır",()=>{
 const state=parseListeningWorkspace(JSON.stringify({...saved,step:1}));
 assert.equal(state?.step,1);
 assert.equal(state?.draft.questions[0].answer,"Azaldı.");
 assert.equal(state?.draft.text,"Kaynak dinleme metni. Sıtma azaldı.");
});
test("bozuk veya tehlikeli/eksik oturum kayıtları kabul edilmez",()=>{
 assert.equal(parseListeningWorkspace(null),null);
 assert.equal(parseListeningWorkspace("{"),null);
 assert.equal(parseListeningWorkspace(JSON.stringify({...saved,step:3})),null);
 assert.equal(parseListeningWorkspace(JSON.stringify({...saved,pauseMs:10000})),null);
 assert.equal(parseListeningWorkspace(JSON.stringify({...saved,draft:{...draft,questions:[{id:"x"}]}})),null);
});
