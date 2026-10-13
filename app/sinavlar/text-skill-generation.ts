import {outcomeSkillCatalog,questionTypeCatalog} from "./outcome-skill-catalog";
import type {ReadingText} from "./reading-bank";
import {wordingIssue} from "./short-question-wording";
import {currentGenerationSkills,generationTask,taskFormats} from "./current-question-generation";
import {blueprintSupportsGenre} from './reviewed-reading-catalog';
export type SkillResult={skillId:string; taskTemplateId?:string; supported:boolean; reason:string; questionType:string; prompt:string; answer:string; criteria:string[]; evidence:string};
export function textSkills(grade:number){return grade===5?currentGenerationSkills():outcomeSkillCatalog.filter(s=>s.outcomeCode.startsWith(`T.O.${grade}.`)||s.outcomeCode.startsWith(`T.Y.${grade}.`));}
export function generationTypes(skillId:string,taskId?:string){const ids=taskId?taskFormats(skillId,taskId).map(f=>f.id):outcomeSkillCatalog.find(s=>s.id===skillId)?.questionTypeIds||[];return questionTypeCatalog.filter(t=>ids.includes(t.id)&&t.assessmentMode!=="performance"&&t.id!=="puzzle-crossword");}
export function unavailableReason(skillId:string,passage:ReadingText,taskId?:string){
 if(taskId?.startsWith('reviewed-reading:')&&!blueprintSupportsGenre(taskId,passage.genre))return 'Bu kurgu metnin türüne uygun değil; öyküleyici, bilgilendirici ve şiir görevleri ayrı değerlendirilir.';
 if(taskId&&!generationTask(skillId,taskId).template.ordinaryPaperQuestionEligible)return "Bu kurgu süreç veya performans kanıtı gerektirir; tek metinden yazılı soru üretilemez.";
 if(!generationTypes(skillId,taskId).length)return "Bu beceri uygulama/gözlem gerektirir; yazılı metin sorusu olarak üretilemez.";
 const code=taskId?generationTask(skillId,taskId).template.outcomeCode:skillId;
 if(code==="T.O.5.7"||skillId.startsWith("T.O.5.7."))return "Görsel okuma için görselin içeriği ayrıca doğrulanmalıdır; yalnız metinden üretilemez.";
 if((code==="T.O.5.17"||skillId.startsWith("T.O.5.17."))&&passage.genre!=="poem")return "Şiir yapısını ölçmek için şiir türünde metin gerekir.";
 return "";
}
export function validateSkillResult(raw:unknown,skillId:string,passage:ReadingText,taskId?:string):SkillResult{
 const item=raw as Partial<SkillResult>;
 if(!item||item.skillId!==skillId||typeof item.supported!=="boolean")throw Error("Model alt beceri eşleştirmesini doldurmadı.");
 if(taskId){generationTask(skillId,taskId);if(item.taskTemplateId!==taskId)throw Error("Model seçilen kurguyu değiştirdi.");if(item.supported&&unavailableReason(skillId,passage,taskId))throw Error("Kurgu yalnız metinle üretilemez.");}
 if(!item.supported){if(typeof item.reason!=="string"||!item.reason.trim()||item.reason.length>500)throw Error("Uygun olmayan becerinin gerekçesi eksik.");return {skillId,supported:false,reason:item.reason.trim(),questionType:"",prompt:"",answer:"",criteria:[],evidence:""};}
 if(!generationTypes(skillId,taskId).some(t=>t.id===item.questionType))throw Error("Soru türü seçilen kurguya uygun değil.");
 for(const [key,max] of [["prompt",1500],["answer",2500],["evidence",1500]] as const){if(typeof item[key]!=="string"||!item[key]!.trim()||item[key]!.length>max)throw Error("Soru, cevap veya metin dayanağı eksik.");}
 if(taskId?.startsWith('reviewed-reading:')){if(item.prompt!.trim().length>600||/Yeni bağlam:|Ürününüz|belirtilen alt beceri/u.test(item.prompt!))throw Error('Soru yönergesi gereksiz uzun veya tasarım etiketi içeriyor.');}
 else if(taskId&&wordingIssue(item.prompt!))throw Error(wordingIssue(item.prompt!));
 if(!Array.isArray(item.criteria)||!item.criteria.length||item.criteria.length>4||item.criteria.some(c=>typeof c!=="string"||!c.trim()||c.length>500))throw Error("Puanlama ölçütleri geçersiz.");
 if(taskId?.startsWith('reviewed-reading:')){
  const generic=/^(?:5\.?\s*sınıf seviyesindeki soru|cevap anahtarı|doğru cevap|soruya uygun cevap|1\s*[-–]\s*4\s*puansız ölçüt)[.!:]?$/iu;
  if(item.criteria.some(c=>generic.test(c.trim())||/puansız ölçüt|json şeması|supported\s*:/iu.test(c)))throw Error('Ölçütler öğrenci davranışı yerine üretim talimatını tekrar ediyor. Metne ve istenen davranışa özgü ölçüt gerekli.');
  if(taskId.startsWith('reviewed-reading:T.O.5.13:b:')&&/^(?:boğulma tehlikesi(?:dir)?|tehlike|kurtulma|kurtuluş)[.!]?$/iu.test(item.answer!.trim()))throw Error('Cevap yalnız sonucu adlandırıyor; hikâye unsurları arasındaki bağlantıyı açıklamıyor.');
 }
 const normalize=(s:string)=>s.replace(/\s+/g," ").trim();
 if(taskId?.startsWith('reviewed-reading:')&&item.criteria!.some(criterion=>criterion.includes('?')||normalize(criterion).toLocaleLowerCase('tr-TR')===normalize(item.prompt!).toLocaleLowerCase('tr-TR')))throw Error('Puanlama ölçütü soru kökünü tekrar ediyor; öğrenci cevabında aranacak somut davranışı yaz.');
 if(taskId==='reviewed-reading:T.O.5.6:b:5'){
  if(!/ana (?:düşünce|fikir)|temel (?:düşünce|fikir)|açıkça.*(?:mesaj|düşünce)/iu.test(item.prompt!))throw Error('Açık ana düşünce kurgusu kişi veya olay sorusuna dönüştürüldü; metinde açıkça ifade edilen ana düşünceyi sor.');
  if(!normalize(item.answer!).includes(' '))throw Error('Açık ana düşünce cevabı yalnız kişi veya sonuç adı olamaz; metindeki açık düşünceyi tam ifade et.');
 }
 if(item.evidence!.trim().length<8||!normalize(passage.text).includes(normalize(item.evidence!)))throw Error("Üretilen dayanak kaynak metinde bulunamadı.");
 return {...item,skillId,supported:true,reason:""} as SkillResult;
}
