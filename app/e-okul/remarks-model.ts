import {gradeSummary} from "../sinavlar/exam-grades";
import type {Exam} from "../sinavlar/model";
export type Observation=""|"effort"|"routine"|"participation";
export const categories={
 strongEffort:"Akademik başarısı güçlü · Düzenli çaba gösteriyor",
 strongRoutine:"Akademik başarısı güçlü · Çalışma düzenini geliştirebilir",
 supportEffort:"Akademik desteğe ihtiyaç duyuyor · Çaba gösteriyor",
 supportRoutine:"Akademik destek ve çalışma düzeni desteği gerekiyor",
 strongParticipation:"Akademik başarısı güçlü · Sınıf içi katılımını geliştirebilir",
 supportParticipation:"Akademik destek ve sınıf içi katılım desteği gerekiyor",
};
export type Category=keyof typeof categories;
export function category(average:number|null,observation:Observation,threshold:number):Category|null{
 if(average===null||!Number.isFinite(average)||!observation)return null;
 const strong=average>=threshold;
 return observation==="effort"?(strong?"strongEffort":"supportEffort"):observation==="routine"?(strong?"strongRoutine":"supportRoutine"):(strong?"strongParticipation":"supportParticipation");
}
const openings:Record<Category,string[]>={
 strongEffort:["Başarın ve düzenli çalışma çaban değerli.","Derslerine gösterdiğin özen ve elde ettiğin sonuçlar sevindirici.","Öğrenmeye ayırdığın emek ve çalışmalarındaki başarı takdire değer."],
 strongRoutine:["Derslerinde güçlü bir başarı gösteriyorsun.","Öğrendiklerini başarıyla kullanabildiğini görmek sevindirici.","Akademik çalışmalarındaki güçlü yönlerin değerli."],
 supportEffort:["Zorlandığın konular olsa da öğrenmek için gösterdiğin çaba değerli.","Öğrenme yolunda gösterdiğin gayreti takdir ediyorum.","Derslerinde güçlük yaşadığın alanlarda çabayı sürdürmen önemli."],
 supportRoutine:["Öğrenirken zorlandığın konularda sana destek olmaya hazırız.","Derslerindeki eksikleri küçük adımlarla ele alabilirsin.","Öğrenme yolculuğunda yeni bir çalışma düzeni kurabilirsin."],
 strongParticipation:["Derslerindeki başarın sevindirici.","Akademik çalışmalarında güçlü yönlerin var.","Öğrendiklerini kullanmadaki başarın değerli."],
 supportParticipation:["Zorlandığın konularda yardım isteyerek ilerleyebilirsin.","Öğrenme yolunda birlikte atabileceğimiz yeni adımlar var.","Küçük hedefler ve uygun destek öğrenmeni kolaylaştırabilir."],
};
const advice:Record<Category,string[]>={
 strongEffort:["Merakını okuyarak ve araştırarak beslemeye devam et.","Düzenli çalışma alışkanlığını sürdürerek yeni hedefler belirleyebilirsin.","Öğrendiklerini farklı çalışmalarda kullanarak gelişimini sürdürebilirsin."],
 strongRoutine:["Kısa günlük tekrarlar ve görevlerini zamanında tamamlama başarını destekleyebilir.","Derse hazırlıklı gelmek ve düzenli çalışmak güçlü yönlerini daha iyi kullanmana yardımcı olabilir.","Kendine uygun bir çalışma planı hazırlayıp uygulaman yararlı olabilir."],
 supportEffort:["Anlamadığın konuları sorup kısa tekrarlarla çalışmalarını destekleyebilirsin.","Zorlandığın konuları sırayla ele alarak küçük ve ulaşılabilir hedefler belirleyebilirsin.","Gösterdiğin çabayı düzenli alıştırmalar ve öğretmen desteğiyle sürdürebilirsin."],
 supportRoutine:["Günlük kısa çalışma süreleri belirleyip görevlerini sırayla tamamlayabilirsin.","Temel konuları düzenli tekrar etmek ve yardım istemek iyi bir başlangıç olabilir.","Derse hazırlıklı gelme ve görevlerini tamamlama alışkanlığına odaklanabilirsin."],
 strongParticipation:["Söz sırasını gözeterek ve arkadaşlarını dinleyerek sınıf çalışmalarına katkını güçlendirebilirsin.","Enerjini uygun zamanda paylaşmak ve birlikte çalışma kurallarına özen göstermek yararlı olabilir.","Ders sırasında dikkatini çalışmaya yöneltip arkadaşlarına söz hakkı tanıyabilirsin."],
 supportParticipation:["Ders sırasında dinlemeye, söz sırasını gözetmeye ve verilen göreve odaklanmaya çalışabilirsin.","Kısa çalışma hedefleri belirleyip sınıf kurallarına özen göstererek öğrenmeni destekleyebilirsin.","Yardım istemek, arkadaşlarını dinlemek ve görevlerini adım adım tamamlamak sana destek olabilir."],
};
export function suggestions(key:Category,term:string){const ends=term==="1"?["Dinlenerek ve okuyarak geçireceğin güzel bir yarıyıl tatili dilerim.","Yeni döneme dinlenmiş ve öğrenmeye hazır başlamanı dilerim."]:["Okumaya zaman ayıracağın, dinlendirici bir yaz tatili dilerim.","Yeni öğretim yılında da öğrenme yolculuğunu sürdürmeni dilerim."];return openings[key].flatMap(a=>advice[key].flatMap(b=>ends.map(c=>`${a} ${b} ${c}`)));}
export function parseAverage(value:string):number|null{if(!/^\d{1,3}(?:[.,]\d{1,2})?$/.test(value.trim()))return null;const n=Number(value.replace(',','.'));return Number.isFinite(n)&&n>=0&&n<=100?n:null;}
export function academicReference(exams:Exam[],studentId:string,activity:string[],expectedExams:number,expectedActivity:number){
 const values:number[]=[];if(exams.length!==expectedExams)return {average:null,reason:`${expectedExams} sınav kaydı gerekli; ${exams.length} kayıt var.`};
 for(const exam of exams){const row=exam.grades?.rows.find(r=>r.student.id===studentId);if(!row||row.absent||!exam.questions.length)return {average:null,reason:"Eksik sınav kaydı veya sınava katılmama durumu var."};const written=gradeSummary(exam,row);if(!written.complete||row.listening===undefined||row.speaking===undefined)return {average:null,reason:"Yazılı, dinleme veya konuşma puanı eksik."};const score=written.total!*.5+row.listening*.25+row.speaking*.25;if(!Number.isFinite(score)||score<0||score>100)return {average:null,reason:"Sınav puanı geçersiz."};values.push(score);}
 const present=activity.filter(v=>v!=="");if(present.length<expectedActivity||present.some(v=>! /^(?:100|[1-9]?\d)$/.test(v)))return {average:null,reason:"Katılım puanları eksik veya geçersiz."};values.push(...present.map(Number));return {average:Math.round(values.reduce((a,b)=>a+b,0)/values.length*100)/100,reason:"Türkçe sınav ve katılım kayıtlarından çalışma ortalaması"};
}
export type RemarkRow={observation:Observation;actualAverage:string;text:string;fingerprint:string;selected:boolean;variant:number};
export type RemarksDraft={version:1;threshold:number;expectedExams:number;expectedActivity:number;rows:Record<string,RemarkRow>};
export function clearRemarks(draft:RemarksDraft,id?:string):RemarksDraft{return {...draft,rows:Object.fromEntries(Object.entries(draft.rows).map(([key,row])=>[key,!id||key===id?{...row,text:"",fingerprint:"",selected:false}:row]))};}
export function validDraft(v:unknown):v is RemarksDraft{if(!v||typeof v!=="object")return false;const d=v as RemarksDraft;return d.version===1&&Number.isInteger(d.threshold)&&d.threshold>=0&&d.threshold<=100&&[1,2,3].includes(d.expectedExams)&&[2,3].includes(d.expectedActivity)&&!!d.rows&&typeof d.rows==="object"&&!Array.isArray(d.rows)&&Object.keys(d.rows).length<=300&&Object.values(d.rows).every(r=>r&&["","effort","routine","participation"].includes(r.observation)&&typeof r.actualAverage==="string"&&r.actualAverage.length<=10&&typeof r.text==="string"&&r.text.length<=2000&&typeof r.fingerprint==="string"&&r.fingerprint.length<=12000&&typeof r.selected==="boolean"&&Number.isSafeInteger(r.variant)&&r.variant>=0);}
