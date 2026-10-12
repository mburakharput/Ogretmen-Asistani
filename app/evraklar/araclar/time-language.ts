import {locationIn} from './location-language';
const units=['sıfır','bir','iki','üç','dört','beş','altı','yedi','sekiz','dokuz'];
const tens=['','on','yirmi','otuz','kırk','elli'];
function suffixFor(number:number){const word=number%10?units[number%10]:number===0?units[0]:tens[Math.floor(number/10)];const lastVowel=[...word].reverse().find(c=>'aeıioöuü'.includes(c))||'i';return (/[fstkçşhp]$/u.test(word)?'t':'d')+('aıou'.includes(lastVowel)?'a':'e');}
export function timeAt(value:string){
 const text=value.trim();if(!text)return '';
 const match=/^(?:saat\s*)?([01]?\d|2[0-3])[.:]([0-5]\d)(?:['’][dt][ae])?$/iu.exec(text);
 if(match){const hour=Number(match[1]),minute=Number(match[2]);return `saat ${String(hour).padStart(2,'0')}.${String(minute).padStart(2,'0')}'${suffixFor(minute||hour)}`;}
 const range=/^([01]?\d|2[0-3])[.:]([0-5]\d)\s*[-–]\s*([01]?\d|2[0-3])[.:]([0-5]\d)$/u.exec(text);
 if(range)return `${range[1].padStart(2,'0')}.${range[2]}–${range[3].padStart(2,'0')}.${range[4]} saatleri arasında`;
 if(/(?:sırasında|esnasında|saatinde|arasında|günü|teneffüste|başlangıcında|sonunda|bitiminde|saatlerinde)$/iu.test(text))return text;
 const ordinal=/^(\d+)\.?\s*(?:ders|ders saati)$/iu.exec(text);
 if(ordinal)return `${ordinal[1]}. ders${/saati$/iu.test(text)?' saatinde':' sırasında'}`;
 const key=text.toLocaleLowerCase('tr-TR');
 const known:Record<string,string>={'teneffüs':'teneffüste','ders':'ders sırasında','ders saati':'ders saatinde','öğle arası':'öğle arasında','sabah':'sabah saatlerinde','öğleden sonra':'öğleden sonra','ders başlangıcı':'ders başlangıcında','ders bitimi':'ders bitiminde','ders sonu':'ders sonunda'};
 if(known[key])return known[key];
 if(/^(pazartesi|salı|çarşamba|perşembe|cuma|cumartesi|pazar)$/u.test(key))return key+' günü';
 return locationIn(text);
}
export function during(value:string){
 const text=value.trim();if(!text)return '';
 if(/(?:sırasında|esnasında|saatinde|arasında|günü|teneffüste|başlangıcında|sonunda|bitiminde|saatlerinde)$/iu.test(text)||/^(?:saat\s*)?\d{1,2}[.:]\d{2}/iu.test(text)||/^(?:\d+\.?\s*ders(?: saati)?|teneffüs|ders|ders saati|öğle arası|sabah|öğleden sonra|ders başlangıcı|ders bitimi|ders sonu)$/iu.test(text))return timeAt(text);
 return text+' sırasında';
}
