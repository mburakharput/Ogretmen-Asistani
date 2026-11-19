import assert from "node:assert/strict";
import test from "node:test";
import {applyPronunciationRules,parsePronunciationRules,speechChunks} from "./speech-playback";
test("pronunciation changes affect speech text only",()=>{
 const original="Ziyâ Paşa eser verdi. Ziyâ çalıştı.";
 const spoken=applyPronunciationRules(original,parsePronunciationRules("Ziyâ = Ziya"));
 assert.equal(spoken,"Ziya Paşa eser verdi. Ziya çalıştı.");
 assert.equal(original,"Ziyâ Paşa eser verdi. Ziyâ çalıştı.");
});
test("does not replace inside another word",()=>{
 assert.equal(applyPronunciationRules("Ankara Ankaralı",parsePronunciationRules("Ankara=Ankaraa")),"Ankaraa Ankaralı");
});
test("segments narration into restartable sentences",()=>{
 assert.deepEqual(speechChunks("Birinci cümle. İkinci cümle!"),["Birinci cümle.","İkinci cümle!"]);
});
test("rejects malformed pronunciation rules",()=>{
 assert.throws(()=>parsePronunciationRules("yanlış biçim"));
});
