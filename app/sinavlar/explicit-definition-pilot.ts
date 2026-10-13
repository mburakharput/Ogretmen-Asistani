import type {ReadingText} from "./reading-bank";
import {variationLayout,type QuestionVariationId} from "./question-variations";

// Deliberately narrow: a concept appearing in a passage is not proof of a definition.
export function explicitDefinitions(text:string) {
  const candidates:{clue:string;answer:string;evidence:string}[]=[];
  const patterns=[
    /([^.!?\n]+?)\s+[“"]([\p{L}][\p{L}\s-]{1,45})[”"]\s+denir[.!]/gu,
    /[“"]([\p{L}][\p{L}\s-]{1,45})[”"]\s+terimi,\s*([^.!?\n]+?)\s+anlamına gelir[.!]/gu,
    /[“"]([\p{L}][\p{L}\s-]{1,45})[”"],\s*([^.!?\n]+?)\s+olarak tanımlanır[.!]/gu,
    /(?:^|(?<=[.!?])\s+|\n)([\p{L}][\p{L}\s-]{1,45})\s+terimi,\s*([^.!?\n]+?)\s+anlamına gelir[.!]/gu,
    /(?:^|(?<=[.!?])\s+|\n)([\p{L}][\p{L}\s-]{1,45}),\s*([^.!?\n]+?)\s+olarak tanımlanır[.!]/gu,
  ];
  patterns.forEach((pattern,index)=>{
    for(const match of text.matchAll(pattern)){
      const clue=match[index===0?1:2].trim(),answer=match[index===0?2:1].trim();
      if(clue.length<15||clue.includes('?')||clue.toLocaleLowerCase('tr-TR').includes(answer.toLocaleLowerCase('tr-TR')))continue;
      candidates.push({clue,answer,evidence:match[0].trim()});
    }
  });
  const terms=new Map<string,string>();
  for(const pair of candidates){
    const key=pair.answer.toLocaleLowerCase('tr-TR'),known=terms.get(key);
    if(known&&known!==pair.clue)return {pairs:[],reason:'Aynı kavram için farklı tanımlar var; hedef tanım belirsiz.'};
    terms.set(key,pair.clue);
  }
  return {pairs:candidates.filter((pair,index)=>candidates.findIndex(other=>other.answer.toLocaleLowerCase('tr-TR')===pair.answer.toLocaleLowerCase('tr-TR'))===index),reason:candidates.length?'':'Bu kontrollü üretimde doğrulanabilen açık tanım–kavram ifadesi bulunamadı. Kavramın yalnız anılması yeterli değildir.'};
}

export function explicitDefinitionQuestion(passage:ReadingText,variation:QuestionVariationId) {
  const found=explicitDefinitions(passage.text);
  const reject=(reason:string)=>({supported:false as const,reason,prompt:'',answer:'',criteria:[],evidence:''});
  if(!found.pairs.length)return reject(found.reason);
  const multiple=variation==='linked-items'||variation.startsWith('puzzle-');
  if(multiple&&found.pairs.length<2)return reject('Bu varyasyon için en az iki ayrı açık tanım–kavram çifti gerekir.');
  const pairs=found.pairs.slice(0,multiple?Math.min(4,found.pairs.length):1);
  let prompt=variation==='source-location'?`Metindeki “${pairs[0].clue}” tanımının karşılığı olan kavramı ve tanım cümlesini yazınız.`:multiple?'Metindeki açık tanımlardan yararlanarak aşağıdaki kavramları bulunuz.':`Metinde “${pairs[0].clue}” ifadesiyle tanımlanan kavramı yazınız.`;
  if(variation==='linked-items')prompt=pairs.map((pair,i)=>`${i+1}. Metinde “${pair.clue}” ifadesiyle tanımlanan kavramı yazınız.`).join('\n');
  if(variation==='definition-words')prompt='Aşağıdaki açık tanımın metindeki kavramını yazınız.';
  if(variation.startsWith('puzzle-'))prompt='Metindeki açık tanımlardan yararlanarak bulmacayı doldurunuz.';
  if(prompt.length>600)return reject('Tanımlar bu varyasyonda kısa soru sınırını aşıyor; daha kısa bir metin bölümü seçiniz.');
  const answer=pairs.map((pair,i)=>multiple?`${i+1}. ${pair.answer}`:pair.answer).join('\n')+(variation==='source-location'?`\nTanım cümlesi: ${pairs[0].evidence}`:'');
  const criteria=pairs.map(pair=>`Metindeki “${pair.clue}” tanımının karşılığı olarak “${pair.answer}” kavramını doğru yazma`);
  if(variation==='source-location')criteria.push('Kavram ile tanımı birlikte içeren kaynak cümleyi doğru gösterme');
  try{return {supported:true as const,reason:'',prompt,answer,criteria,evidence:pairs[0].evidence,layout:variationLayout(variation,pairs,prompt,passage.text)};}
  catch(error){return reject(error instanceof Error?error.message:'Varyasyonun düzeni doğrulanamadı.');}
}
