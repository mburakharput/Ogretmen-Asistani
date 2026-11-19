export type VoiceGender = "female" | "male";
export function voiceGenderFromName(name: string): VoiceGender | null {
  if (/\b(female|woman|kadın|selin|emel|filiz|aylin)\b/iu.test(name)) return "female";
  if (/\b(male|man|erkek|ahmet|murat|cem|tolga)\b/iu.test(name)) return "male";
  return null;
}
export function pickVoice<T extends {name:string;voiceURI:string}>(voices:T[],gender:VoiceGender,existing=""):T|null {
  const eligible=voices.filter(v=>voiceGenderFromName(v.name)===gender);
  return eligible.find(v=>v.voiceURI===existing) || eligible[0] || null;
}
