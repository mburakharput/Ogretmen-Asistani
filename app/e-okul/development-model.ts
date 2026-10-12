import { officialGradeFiveOutcomes } from "../sinavlar/meb-2026-official-catalog";
import curriculum from "../sinavlar/meb-turkce-katalog.json";
import type { Exam } from "../sinavlar/model";
import type { PlanScope } from "../planlama/plan-scope";
export type Level = 1 | 2 | 3 | 4;
export type Criterion = {code:string;title:string;components:string[];options:string[];source:"previous-year"|"teacher-draft";observationRequired:boolean};
const previous:Record<string,string[]> = {
 "materyal seçimini": ["Dinleme/izleme amacına uygun temel materyalleri seçmekte zorlanır.","Dinleme amaç ve süresine uygun materyaller ve kaynakları seçerek seçimleri üzerinde öğretmen rehberliğinde temel düzenlemeler yapar.","Dinleme şekli ve amacına göre çeşitli materyal ve kaynakları seçerek gerektiğinde seçimlerini gözden geçirir ve etkileşimli dinlemede göz teması kurar.","Dinleme şekli, amacı, ilgi ve ihtiyaçlarını göz önünde bulundurarak uygun materyal ve kaynakları seçer. Seçimleri üzerinde bilinçli düzenlemeler yapıp etkileşimli dinlemede göz teması kurar ve not alarak etkili iletişimi sürdürür."],
 "söz varlığını geliştirmeye": ["Dinlediğindeki/izlediğindeki anahtar kelimelerin bazılarını belirler.","Dinlediğindeki/izlediğindeki anahtar kelimelerle ilgili (eş ve yakın anlamlı kelime) kelimeleri tespit eder.","Dinlediğindeki/izlediğindeki anahtar kelimelerle ilgili (eş ve yakın anlamlı kelime, zıt anlamlı ve eş sesli kelime, çağrıştırdığı kelime; atasözü, deyim, kalıp söz) kelimeleri tespit eder.","Dinlediğindeki/izlediğindeki anahtar kelimelerle ilgili (eş ve yakın anlamlı kelime, zıt anlamlı ve eş sesli kelime, çağrıştırdığı kelime; atasözü, deyim, kalıp söz) kelimeleri tespit eder, aralarındaki anlam ilişkilerini ortaya koyar."],
 "Konuşma sürecini yönet": ["Konuşmayı başlatmak için selam ve hitap ifadelerini nadiren kullanır.","Konuşmayı başlatmak için uygun selam ve hitap ifadelerini kullanır, uygun zamanda söz alır/verir.","Konuşmayı başlatmak ve sürdürmek için uygun ifadeleri kullanır, uygun zamanda söz alır/verir ve kendisine yöneltilen soruları cevaplar.","Konuşmayı başlatmak, sürdürmek ve sonlandırmak için uygun ifadeleri kullanır, uygun zamanda söz alır/verir, anlaşılmayan noktaları açıklığa kavuşturmak için sorular sorar ve kendisine yöneltilen soruları cevaplar."],
 "Konuşmasında amaç ve içeriğe": ["Konuşmasının amacını ve konusunu belirlemede zorlanır, konu dışına çıkarak dağınık bir içerik sunar.","Konuşmasının amacına uygun ana noktaları seçer ancak içeriği düzenlemede ve konuşmanın akışını sağlamada desteğe ihtiyaç duyar.","Konuşmasının amacına uygun, düzenli, tutarlı bir içerik seçer ve sunar. Konunun önemli noktalarını vurgular, gereksiz bilgiyi konuşmasından çıkarır.","Konuşmasının amacına ve dinleyicinin ihtiyaçlarına göre içeriği stratejik olarak seçer ve düzenler. Hedefe yönelik, etkili ve akılda kalıcı bir konuşma için içeriği dinamik bir şekilde yönetir."],
};
export function criteriaFor(codes:string[]):Criterion[]{return [...new Set(codes)].flatMap(code=>{
 const official=officialGradeFiveOutcomes.find(o=>o.code===code), other=curriculum.outcomes.find(o=>o.code===code);
 if(!official&&!other)return [];
 const title=official?.title??other!.title;
 const components=official?.processComponents.map(c=>c.text)??[];
 const prior=Object.entries(previous).find(([match])=>title.includes(match)&&(code.includes(".D.")||match.startsWith("Konuş")))?.[1];
 const behavior=components[0]??title;
 return [{code,title,components,options:prior??[
  `“${behavior}” davranışını göstermekte zorlanır; yoğun rehberliğe ihtiyaç duyar.`,
  `“${behavior}” davranışını öğretmen desteğiyle kısmen gösterir; diğer bileşenlerde yönlendirmeye ihtiyaç duyar.`,
  `“${behavior}” davranışını çoğunlukla bağımsız gösterir; çıktının diğer bileşenlerinde zaman zaman desteğe ihtiyaç duyar.`,
  `“${behavior}” davranışını bağımsız ve tutarlı gösterir; çıktının diğer bileşenlerini de uygun bağlamlarda uygular.`,
 ],source:prior?"previous-year":"teacher-draft",observationRequired:/yönet|değerlendir|öz yansıtma|materyal seç/.test(title)}];
 });}
export function themeCodes(plan:PlanScope,themeId:string){return [...new Set([...(plan.themes.find(t=>t.id===themeId)?.outcomes??[]),...plan.weeks.filter(w=>w.themeIds.includes(themeId)).flatMap(w=>w.outcomes)])];}
export function suggestLevel(criterion:Criterion,exams:Exam[],studentId:string,classId:string,year:string,start:string,end:string){
 const evidence:{title:string;earned:number;maximum:number}[]=[];
 for(const exam of exams){
  if(exam.classId!==classId||exam.year.replace(/\D/g,"")!==year.replace(/\D/g,"")||exam.date<start||exam.date>end||exam.scenario.subject.toLocaleLowerCase("tr-TR")!=="türkçe")continue;
  const row=exam.grades?.rows.find(r=>r.student.id===studentId&&r.student.class_id===classId);
  if(!row||row.absent)continue;
  for(const q of exam.questions){const score=row.scores[q.id];if(q.outcome!==criterion.code||!Number.isFinite(score)||score<0||score>q.points||q.points<=0)continue;evidence.push({title:exam.title,earned:score,maximum:q.points});}
 }
 const maximum=evidence.reduce((n,e)=>n+e.maximum,0),earned=evidence.reduce((n,e)=>n+e.earned,0),percent=maximum?earned/maximum*100:null;
 const level:Level|null=percent===null||criterion.observationRequired?null:percent<40?1:percent<60?2:percent<80?3:4;
 return {level,percent,evidence,reason:criterion.observationRequired?"Süreç davranışı için öğretmen gözlemi gerekli; soru başarısı yalnızca destekleyici kanıttır.":percent===null?"Bu tarih aralığında çıktıyı ölçen puanlı soru bulunamadı.":`${evidence.length} soru · ${earned}/${maximum} puan. Öneri eşikleri öğretmen taslağıdır; resmî düzey sınırları değildir.`};
}
export type DevelopmentDraft={version:1;rows:Record<string,{level:Level|null;note:string}>};
export function validDevelopmentDraft(v:unknown):v is DevelopmentDraft {if(!v||typeof v!=="object")return false;const d=v as DevelopmentDraft;return d.version===1&&!!d.rows&&typeof d.rows==="object"&&!Array.isArray(d.rows)&&Object.keys(d.rows).length<=5000&&Object.entries(d.rows).every(([k,r])=>k.length<=180&&r&&[null,1,2,3,4].includes(r.level)&&typeof r.note==="string"&&r.note.length<=2000);}
