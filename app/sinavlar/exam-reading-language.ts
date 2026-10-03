export function examReadingLanguage(text:string,position?:"above"|"below"|"side"):string {
 if(!position)return text;
 // In the current print layout, "below" places the text below the group instruction,
 // but it still precedes the individual questions.
 const location=position==="side"?"Yandaki":"Yukarıdaki";
 if(/^(?:yukarıdaki|aşağıdaki|yandaki)\s+met(?:ne|nin|inde|indeki|inden|ni|in)\b/iu.test(text))return text.replace(/^(?:yukarıdaki|aşağıdaki|yandaki)/iu,location);
 if(/^metne\s+göre\b/iu.test(text))return text.replace(/^metne\s+göre/iu,`${location} metne göre`);
 if(/^metindeki\b/iu.test(text))return text.replace(/^metindeki/iu,`${location} metindeki`);
 if(/^metinden\b/iu.test(text))return text.replace(/^metinden/iu,`${location} metinden`);
 if(/^(?:metnin|metne|okuduğunuz\s+metnin)\b/iu.test(text))return `${location} metne göre, ${text[0].toLocaleLowerCase("tr-TR")}${text.slice(1)}`;
 return `${location} metne göre, ${text[0]?.toLocaleLowerCase("tr-TR")||""}${text.slice(1)}`;
}
