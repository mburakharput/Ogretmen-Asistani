import {applyPronunciationRules,parsePronunciationRules,speechChunks} from "./speech-playback";

export type NeuralSpeechOptions = {
 text: string;
 gender: "female" | "male";
 speed: number;
 pauseMs: number;
 pitch: number;
 pronunciationRules?: string;
};
const escapeXml=(value:string)=>value.replace(/&/gu,"&amp;").replace(/</gu,"&lt;").replace(/>/gu,"&gt;").replace(/"/gu,"&quot;").replace(/'/gu,"&apos;");

/** The written source remains unchanged. All substitutions occur only in the spoken copy. */
export function neuralSpeechSsml(options:NeuralSpeechOptions):string {
 const {text,gender,speed,pauseMs,pitch,pronunciationRules=""}=options;
 if(typeof text!=="string"||!text.trim()||text.length>8000 || (gender!=="female"&&gender!=="male") ||
    !Number.isFinite(speed)||speed<.75||speed>1.25 ||
    !Number.isInteger(pauseMs)||pauseMs<0||pauseMs>1000 ||
    !Number.isInteger(pitch)||pitch< -10||pitch>10 ||
    typeof pronunciationRules!=="string"||pronunciationRules.length>3000) throw new Error("Seslendirme ayarları geçersiz.");
 const spoken=applyPronunciationRules(text,parsePronunciationRules(pronunciationRules));
 if(spoken.length>12000)throw new Error("Okunuş düzeltmeleri ses metnini fazla uzattı.");
 const chunks=speechChunks(spoken);
 if(!chunks.length)throw new Error("Okunacak metin bulunamadı.");
 const voice=gender==="male"?"tr-TR-AhmetNeural":"tr-TR-EmelNeural";
 const rate=Math.round((speed-1)*100),pitchValue=pitch>=0?`+${pitch}%`:`${pitch}%`;
 const content=chunks.map((part,i)=>escapeXml(part)+(i<chunks.length-1&&pauseMs>0?`<break time="${pauseMs}ms"/>`:"")).join("");
 return `<speak version="1.0" xmlns="http://www.w3.org/2001/10/synthesis" xml:lang="tr-TR"><voice name="${voice}"><prosody rate="${rate>=0?"+":""}${rate}%" pitch="${pitchValue}">${content}</prosody></voice></speak>`;
}
