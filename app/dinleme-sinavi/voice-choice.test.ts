import assert from "node:assert/strict";
import test from "node:test";
import {pickVoice,voiceGenderFromName} from "./voice-choice";

const voices=[{name:"Microsoft Emel - Turkish",voiceURI:"f"},{name:"Microsoft Ahmet - Turkish",voiceURI:"m"},{name:"Turkish Voice Unknown",voiceURI:"u"}];
test("male and female voices are selectable separately",()=>{
 assert.equal(pickVoice(voices,"female")?.voiceURI,"f");
 assert.equal(pickVoice(voices,"male")?.voiceURI,"m");
});
test("unknown voices are not assigned a made-up gender",()=>{
 assert.equal(voiceGenderFromName(voices[2].name),null);
 assert.equal(pickVoice([voices[2]],"male"),null);
});
