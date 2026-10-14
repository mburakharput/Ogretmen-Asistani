import recipes from './character-effect-recipes.json';
import {buildCharacterEffectQuestion,type CharacterEffectForms,type CharacterEffectQuestionMode} from './character-effect-questions';
import {sourceSentences,validateCharacterEffectEvidence,type CharacterEffectEvidence} from './reading-evidence-records';
export type AutomaticCharacterEffectItem={record:CharacterEffectEvidence;forms:CharacterEffectForms;mode:CharacterEffectQuestionMode;result:ReturnType<typeof buildCharacterEffectQuestion>};
export function prepareAutomaticCharacterEffect(sourceText:string,record:CharacterEffectEvidence,forms:CharacterEffectForms,mode:CharacterEffectQuestionMode):AutomaticCharacterEffectItem{
 validateCharacterEffectEvidence(record,sourceSentences(sourceText));
 const normalize=(s:string)=>s.toLocaleLowerCase('tr').replace(/[’']/g,'').trim();
 if(normalize(forms.actor)!==normalize(record.actor)||!normalize(forms.actorPossessive).startsWith(normalize(record.actor))||!normalize(forms.affectedAccusative).startsWith(normalize(record.affected)))throw Error('Kişi adları ve soru içindeki biçimleri uyuşmuyor.');
 // Buradaki true yalnız hazır kurala göre oluşturmayı açar; öğretmen onayı olarak saklanmaz.
 return {record,forms,mode,result:buildCharacterEffectQuestion(sourceText,record,forms,mode,true)};
}
export function knownCharacterEffectItems(textId:string,sourceText:string,mode:CharacterEffectQuestionMode):AutomaticCharacterEffectItem[]|null{
 const recipe=recipes.recipes.find(r=>r.textId===textId&&r.sourceText===sourceText);if(!recipe)return null;
 const sentences=sourceSentences(sourceText);
 return recipe.connections.map(c=>{
  const sentenceIds=c.evidence.map(quote=>{const sentence=sentences.find(s=>s.text.includes(quote));if(!sentence)throw Error('Kayıtlı bağlantının kaynak cümlesi değişmiş.');return sentence.id;});
  const record:CharacterEffectEvidence={decision:'candidate',reason:'Bu kaynak sürümündeki bağlantı asistan tarafından incelendi; son soru öğretmen kontrolü bekliyor.',actor:c.actor,action:c.action,affected:c.affected,effect:c.effect,sentenceIds:[...new Set(sentenceIds)]};
  return prepareAutomaticCharacterEffect(sourceText,record,{actor:c.actor,actorPossessive:c.actorPossessive,affectedAccusative:c.affectedAccusative},mode);
 });
}
