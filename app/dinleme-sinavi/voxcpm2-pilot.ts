/** Optional local voice engine: teacher text never leaves the desktop loopback server. */
export const PILOT_VOICES={
 belgesel_hanim:"Belgesel Hanım — sakin kadın anlatıcı",
 cekici_spiker:"Çekici Spiker — etkileyici kadın anlatıcı",
 tok_anlatici:"Tok Anlatıcı — derin erkek anlatıcı"
} as const;
export type PilotVoice=keyof typeof PILOT_VOICES;
export const VOX_MAX_TEXT=12000;
export function validateVoxInput(value:unknown):{text:string;voice:PilotVoice;pauseMs:number;format:"wav"|"mp3"}{
 if(!value||typeof value!=="object")throw Error("Geçersiz ses üretim isteği.");
 const x=value as Record<string,unknown>;
 if(typeof x.text!=="string"||x.text.trim().length<20||x.text.length>VOX_MAX_TEXT)throw Error("Metin 20–12000 karakter olmalıdır.");
 if(typeof x.voice!=="string"||!Object.prototype.hasOwnProperty.call(PILOT_VOICES,x.voice))throw Error("Hazır ses seçimi geçersiz.");
 if(typeof x.pauseMs!=="number"||!Number.isInteger(x.pauseMs)||x.pauseMs<0||x.pauseMs>5000)throw Error("Duraklama 0–5000 ms arasında olmalıdır.");
 if(x.format!=="wav"&&x.format!=="mp3")throw Error("Dosya türü WAV veya MP3 olmalıdır.");
 return {text:x.text,voice:x.voice as PilotVoice,pauseMs:x.pauseMs,format:x.format};
}
/** VoxCPM2 reads one sentence per line, a line-ending ||seconds controls the pause. */
export function prepareVoxLines(text:string,pauseMs:number):string{
 // Explicit multiline input is respected; otherwise split only on clear sentence endings.
 const pieces=text.replace(/\r\n?/g,"\n").split(/\n+/).flatMap(line=>line.match(/[^.!?]+(?:[.!?]+|$)/gu)||[])
  .map(s=>s.trim()).filter(Boolean);
 if(!pieces.length||pieces.length>250)throw Error("Metinde desteklenmeyen sayıda cümle bulunuyor.");
 // Digits and quotation marks are not supported by the current VoxCPM2 Turkish tokenizer.
 if(/[0-9"“”‘’]/u.test(text))throw Error("VoxCPM2 için sayıları yazıyla yazın ve tırnakları kaldırın.");
 if(pieces.some(s=>s.length>1000||/\|\|/u.test(s)))throw Error("Çok uzun cümle veya geçersiz durak işareti bulundu.");
 const pause=(pauseMs/1000).toFixed(2);
 return pieces.map((s,i)=>i===pieces.length-1?s:`${s} || ${pause}`).join("\n");
}
