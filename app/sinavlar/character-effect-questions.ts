import {sourceSentences,validateCharacterEffectEvidence,type CharacterEffectEvidence} from './reading-evidence-records';
export const characterEffectTaskId='reviewed-reading:T.O.5.13:b:3';
export type CharacterEffectForms={actor:string;actorPossessive:string;affectedAccusative:string};
export type CharacterEffectQuestionMode='behavior-and-effect'|'effect-only'|'split-behavior-effect';
export type CharacterEffectChoice={id:string;record:CharacterEffectEvidence;forms:CharacterEffectForms;checked:boolean};
export function randomCharacterEffectQuestion(sourceText:string,choices:CharacterEffectChoice[],mode:CharacterEffectQuestionMode,randomMode:boolean,used:ReadonlySet<string>,random= Math.random){
 const modes:CharacterEffectQuestionMode[]=randomMode?['behavior-and-effect','effect-only','split-behavior-effect']:[mode];
 const eligible=choices.flatMap(choice=>modes.flatMap(selectedMode=>{
  try{
   const result=buildCharacterEffectQuestion(sourceText,choice.record,choice.forms,selectedMode,choice.checked);
   const key=JSON.stringify([choice.record.actor,choice.record.action,choice.record.affected,choice.record.effect,[...choice.record.sentenceIds].sort(),selectedMode]);
   return used.has(key)?[]:[{choice,mode:selectedMode,result,key}];
  }catch{return [];}
 }));
 const unique=eligible.filter((item,index)=>eligible.findIndex(other=>other.key===item.key)===index);
 if(!unique.length)throw Error('Rastgele hazırlanabilecek yeni soru yok. Uygun bağlantıları, kaynak cümlelerini ve kişi adlarının eklerini kontrol edin veya başka soru biçimi seçin.');
 return unique[Math.min(unique.length-1,Math.max(0,Math.floor(random()*unique.length)))];
}
export function buildCharacterEffectQuestion(sourceText:string,record:CharacterEffectEvidence,forms:CharacterEffectForms,mode:CharacterEffectQuestionMode,checked:boolean){
 const sentences=sourceSentences(sourceText);
 validateCharacterEffectEvidence(record,sentences);
 if(!checked||record.decision!=='candidate')throw Error('Önce metindeki ilişkiyi kontrol edip uygun aday olarak onaylayın.');
 if(!['behavior-and-effect','effect-only','split-behavior-effect'].includes(mode))throw Error('Soru biçimi geçersiz.');
 const split=mode==='split-behavior-effect',both=mode!=='effect-only';
 const required=split?[forms.actor,forms.actorPossessive,forms.affectedAccusative]:both?[forms.actor,forms.affectedAccusative]:[forms.actorPossessive,forms.affectedAccusative];
 if(required.some(s=>typeof s!=='string'||!s.trim()||s.length>100))throw Error('Soru içindeki kişi adlarını ve eklerini tamamlayın.');
 return {text:split?`Metne göre:\na) ${forms.actor.trim()} ne yapmıştır?\nb) ${forms.actorPossessive.trim()} bu davranışı ${forms.affectedAccusative.trim()} nasıl etkilemiştir?`:both?`Metne göre ${forms.actor.trim()} ne yapmış ve bu davranışı ${forms.affectedAccusative.trim()} nasıl etkilemiştir?`:`Metne göre ${forms.actorPossessive.trim()} davranışı ${forms.affectedAccusative.trim()} nasıl etkilemiştir?`,
  answer:split?`a) ${record.action}.\nb) ${record.effect}.`:both?`Davranış: ${record.action}. Etki: ${record.effect}.`:`${record.effect}.`,
  rubric:split?`a) ${record.action}: 5 puan\nb) ${record.effect}: 5 puan`:both?`${record.action}: 5 puan\n${record.effect}: 5 puan`:`${record.effect}: 10 puan. Davranışı ayrıca belirtme şartı yok.`,
  evidence:record.sentenceIds.map(id=>sentences.find(s=>s.id===id)!.text.trim()).join('\n')};
}
