// Locative for school locations. Already suffixed locations remain unchanged.
export function locationIn(value:string){
 const text=value.trim();if(!text)return '';
 if(/['’][dt][ae]$/iu.test(text)||/(?:sınıfta|derslikte|koridorda|bahçede|odada|okulda|kantinde|salonda|laboratuvarda|sınıfında|dersliğinde|odasında|bahçesinde|salonunda|koridorunda|laboratuvarında|müdürlüğünde|binasında|katında|girişinde)$/iu.test(text))return text;
 const lastVowel=[...text.toLocaleLowerCase('tr-TR')].reverse().find(c=>'aeıioöuü'.includes(c));
 const vowel=lastVowel&&'aıou'.includes(lastVowel)?'a':'e';
 const possessive=/(?:sınıfı|dersliği|odası|bahçesi|salonu|koridoru|laboratuvarı|müdürlüğü|binası|katı|girişi|ortaokulu|okulu)$/iu.test(text);
 if(possessive)return text+'nd'+vowel;
 const consonant=/[fstkçşhp]$/iu.test(text)?'t':'d';
 const classCode=/^\d+[\/-][a-zçğıöşü]$/iu.test(text);
 return text+(classCode?"'":'')+consonant+vowel;
}
