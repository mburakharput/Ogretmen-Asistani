import assert from "node:assert/strict";
import test from "node:test";
import {neuralSpeechSsml} from "./neural-speech-ssml";

const baseline={text:"Ziyâ Paşa Adana'ya gitti. Fidanları dikti.",gender:"female" as const,speed:1,pauseMs:400,pitch:0};

test("neural SSML includes controllable Turkish voice and sentence pause",()=>{
 const ssml=neuralSpeechSsml(baseline);
 assert.match(ssml,/tr-TR-EmelNeural/u);
 assert.match(ssml,/<break time="400ms"\/>/u);
 assert.match(ssml,/<prosody rate="\+0%" pitch="\+0%">/u);
});

test("speech-only pronunciation edits do not rewrite exam text",()=>{
 const source=baseline.text;
 const ssml=neuralSpeechSsml({...baseline,pronunciationRules:"Ziyâ = Ziyââ"});
 assert.match(ssml,/Ziyââ Paşa/u);
 assert.equal(source,baseline.text);
});

test("XML-sensitive input is escaped and cannot inject tags",()=>{
 const ssml=neuralSpeechSsml({...baseline,text:"<break time=\"999ms\"/> & bir cümle."});
 assert.ok(!ssml.includes('<break time="999ms"/>'));
 assert.match(ssml,/&lt;break/u);
 assert.match(ssml,/&amp;/u);
});

test("speaker and prosody range are validated",()=>{
 assert.match(neuralSpeechSsml({...baseline,gender:"male",speed:0.9,pitch:-3}),/tr-TR-AhmetNeural/u);
 assert.throws(()=>neuralSpeechSsml({...baseline,pitch:50}),/geçersiz/u);
 assert.throws(()=>neuralSpeechSsml({...baseline,pauseMs:2000}),/geçersiz/u);
 assert.throws(()=>neuralSpeechSsml({...baseline,text:""}),/geçersiz/u);
});

test("malformed spoken-only substitution is rejected",()=>{
 assert.throws(()=>neuralSpeechSsml({...baseline,pronunciationRules:"Ziyâ:"}),/Okunuş/u);
});
