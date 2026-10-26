import type {Question} from "./model";
import type {QuestionLayout} from "./question-layout";
import {resolveSkillsForOutcome,resolveTaskTemplatesForSkill} from "./grade5-question-skill-resolution";
import {readingBlueprint} from "./reviewed-reading-catalog";
import {crossword,puzzleError} from "./question-puzzle";

export const questionVariations = [
  {id:"standard",name:"Kurgunun temel sorusu",instruction:"Kurgunun hedefini ve seçilen cevap türünü koru; ek biçim şartı yok."},
  {id:"source-location",name:"Metindeki ilgili bölümü bulma",instruction:"Hedef bilgiyi taşıyan sözcük, cümle veya bölümü buldur. Hedef yalnız bilgi bulmaysa gerekçe ya da çıkarım yükü ekleme."},
  {id:"linked-items",name:"Aynı hedefe bağlı kısa alt sorular",instruction:"Metinde gerçekten bulunan iki farklı örneği aynı hedef ve kurgu içinde kısa alt sorularla sor. İki uygun örnek yoksa supported:false döndür."},
  {id:"word-meanings",name:"Sözcükten bağlamdaki anlamına",instruction:"En az dört ayrı sözcüğü satırlar hâlinde ver, bağlamdan anlamlarını buldur. Sözlük ezberi isteme; kurgu ipuçlarını koru. pairs: clue hedef sözcük, answer bağlamdaki anlam, evidence bu kullanımın metinden aynen alıntısı."},
  {id:"definition-words",name:"Açık tanımdan metindeki kavrama",instruction:"Metinde açık verilen en az dört tanımı sun, tanımlanan kavramları metinden buldur. Tanımı veya kavramı uydurma. pairs: clue metindeki tanım, answer kavram, evidence tanım ve kavramı bağlayan aynen alıntı."},
  {id:"text-types",name:"Verilen metinlerin türlerini belirleme",instruction:"Gerçekten verilmiş ayrı metinlerin türünü hedef kurguya göre belirlet. Yeni metin üretme; yalnız bir metin varsa supported:false döndür."},
  {id:"puzzle-rows",name:"Tanımdan kavrama bulmaca · yatay",instruction:"Metindeki açık tanımları ipucu, kavramları cevap yap. En az dört ayrı tanım-kavram çifti yoksa supported:false. pairs: clue tanım, answer tek sözcüklük kavram, evidence aynen kaynak alıntısı. Cevaplar yönergede görünmesin."},
  {id:"puzzle-columns",name:"Tanımdan kavrama bulmaca · dikey",instruction:"Metindeki açık tanımları ipucu, kavramları cevap yap. En az dört ayrı tanım-kavram çifti yoksa supported:false. pairs: clue tanım, answer tek sözcüklük kavram, evidence aynen kaynak alıntısı. Cevaplar yönergede görünmesin."},
  {id:"puzzle-crossword",name:"Tanımdan kavrama çengel bulmaca",instruction:"Metindeki açık tanımları ipucu, kavramları cevap yap. En az dört ayrı tanım-kavram çifti yoksa supported:false. pairs: clue tanım, answer tek sözcüklük kavram, evidence aynen kaynak alıntısı. Kavramların kesişmesi kodla denetlenecek; yeni kavram ekleme."},
] as const;
export type QuestionVariationId=typeof questionVariations[number]["id"];
export type VariationScope=Pick<Question,"outcome"|"skillIds"|"taskTemplateIds"|"questionType">;
export function availableQuestionVariations(scope:VariationScope) {
  const tasks=resolveSkillsForOutcome(scope.outcome).selectedSkills.filter(s=>scope.skillIds?.includes(s.id))
    .flatMap(s=>resolveTaskTemplatesForSkill(s.id)).filter(t=>scope.taskTemplateIds?.includes(t.template.id));
  if(!tasks.length)return [];
  return questionVariations.filter(v=>tasks.every(task=>{
    const blueprint=readingBlueprint(task.template.id);
    const formats=task.template.responseFormatIds;
    if(scope.questionType&&!formats.includes(scope.questionType))return false;
    if(v.id==="standard")return true;
    if(blueprint?.id==='reviewed-reading:T.O.5.14:b:2')return false;
    if(v.id==="word-meanings")return blueprint?.componentId==="T.O.5.5/b";
    if(v.id==="definition-words"||v.id.startsWith("puzzle-"))return blueprint?.id==="reviewed-reading:T.O.5.6:b:1";
    if(v.id==="text-types")return /metin.*tür|tür.*metin/iu.test(task.template.description)&&!task.template.ordinaryPaperQuestionEligible;
    if(v.id==="source-location")return !!blueprint&&((blueprint.outcomeCode==="T.O.5.6")||(["T.O.5.18/a","T.O.5.19/a","T.O.5.20/a"].includes(blueprint.componentId)));
    return formats.some(f=>["short-open","bullet-list","table-entry"].includes(f))&&(!scope.questionType||["short-open","bullet-list","table-entry"].includes(scope.questionType));
  }));
}
export function selectedQuestionVariation(scope:VariationScope,id:unknown) {
  if(id===undefined||id===""||id==="standard")return questionVariations[0];
  const variation=availableQuestionVariations(scope).find(v=>v.id===id);
  if(!variation)throw Error("Soru varyasyonu seçilen çıktı, alt bileşen, kurgu ve cevap türüne uygun değil.");
  return variation;
}
export const variationPairsSchema={type:"array",minItems:4,maxItems:6,items:{type:"object",properties:{clue:{type:"string",maxLength:400},answer:{type:"string",maxLength:400},evidence:{type:"string",maxLength:1200}},required:["clue","answer","evidence"],additionalProperties:false}};
export function variationLayout(id:QuestionVariationId,raw:unknown,prompt:string,source:string):QuestionLayout|undefined {
  if(!["word-meanings","definition-words","puzzle-rows","puzzle-columns","puzzle-crossword"].includes(id))return undefined;
  if(!Array.isArray(raw)||!raw.length||raw.length>6||raw.length<4)throw Error("Varyasyonun metne bağlı soru ögeleri eksik.");
  const normalize=(text:string)=>text.replace(/\s+/g," ").trim();
  const pairs=raw.map(value=>{
    if(!value||typeof value.clue!=="string"||!value.clue.trim()||typeof value.answer!=="string"||!value.answer.trim()||typeof value.evidence!=="string"||value.evidence.trim().length<8||!normalize(source).includes(normalize(value.evidence)))throw Error("Varyasyon ögesinin metindeki dayanağı bulunamadı.");
    if((id!=="word-meanings"&&!normalize(source).includes(normalize(value.answer)))||(id==="word-meanings"&&!normalize(source).includes(normalize(value.clue))))throw Error("Varyasyonun hedef sözcüğü kaynak metinde bulunamadı.");
    return {clue:value.clue.trim(),answer:value.answer.trim(),revealed:[]};
  });
  const targets=pairs.map(p=>normalize(id==='word-meanings'?p.clue:p.answer).toLocaleLowerCase('tr-TR'));
  if(new Set(targets).size!==targets.length)throw Error('Aynı sözcük tekrar edilerek dört hedef şartı tamamlanamaz.');
  if(id.startsWith("puzzle-")){
    const error=puzzleError(pairs);if(error)throw Error(error);
    if(pairs.length<4)throw Error("Bulmaca için metinde en az dört tanımlanmış kavram gerekir.");
    if(id==="puzzle-crossword"&&!crossword(pairs))throw Error("Metindeki kavramlar kesişmiyor; yatay veya dikey varyasyon seçiniz.");
    return {kind:id as QuestionLayout["kind"],prompt,entries:[],imageLayout:"auto",puzzle:pairs};
  }
  return {kind:id as QuestionLayout["kind"],prompt,entries:pairs.map(p=>p.clue),imageLayout:"auto"};
}
