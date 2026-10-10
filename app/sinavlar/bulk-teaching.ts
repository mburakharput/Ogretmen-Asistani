import {assess,isDate,yearKey,type PlanScope} from "../planlama/plan-scope";
import {recordFor,upsertTeachingRecord,validClassTeachingRecords,type ClassTeachingRecords} from "./teaching-outcomes-model";
export function expectedTeachingCodes(codes:string[],plan:PlanScope|null,year:string,date:string,records:ClassTeachingRecords|null){
 if(!plan||plan.grade!==5||yearKey(plan.year)!==yearKey(year)||!isDate(date)||!records)return [];
 return [...new Set(codes)].filter(code=>recordFor(records,code)?.status!=="done"&&assess(code,1,plan,date,date,[]).status==="expected");
}
export function markExpectedTeachingDone(input:{codes:string[];plan:PlanScope|null;year:string;comparisonDate:string;records:ClassTeachingRecords;doneDate:string;now:string}){
 const {codes,plan,year,comparisonDate,records,doneDate,now}=input;
 if(!validClassTeachingRecords(records,records.classId)||!codes.length||new Set(codes).size!==codes.length)throw Error("Şube kayıtlarını ve seçilen çıktıları kontrol et.");
 const today=new Intl.DateTimeFormat("en-CA",{timeZone:"Europe/Istanbul",year:"numeric",month:"2-digit",day:"2-digit"}).format(new Date(now));
 if(!isDate(doneDate)||doneDate>today||doneDate>comparisonDate)throw Error("Gerçek işlenme tarihi gerekli; bugün veya karşılaştırma tarihinden sonra olamaz.");
 const expected=expectedTeachingCodes(codes,plan,year,comparisonDate,records);
 if(expected.length!==codes.length)throw Error("Plan önerisi veya işlenme kayıtları değişti; seçimleri yeniden kontrol et.");
 const next=codes.reduce((data,outcome)=>upsertTeachingRecord(data,{outcome,status:"done",date:doneDate,note:recordFor(records,outcome)?.note??""},now),records);
 if(new TextEncoder().encode(JSON.stringify(next)).length>150000)throw Error("Kayıt sınırına ulaşıldı. Toplu kayıt yapılmadı; geçmiş korunuyor.");
 return next;
}
