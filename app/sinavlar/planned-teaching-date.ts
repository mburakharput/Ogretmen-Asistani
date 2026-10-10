import {reviewedClassDays,type LessonSchedule} from "../components/lesson-schedule";
import {calendarEvents,verifiedSchoolYear} from "../data/work-calendar";
import {isDate,yearKey,type PlanScope} from "../planlama/plan-scope";
export function classLessonDays(schedule:string,classId:string):number[]{
 const match=/^(5)-([a-z])$/i.exec(classId);if(!match||typeof schedule!=="string")return [];
 const text=schedule.toLocaleLowerCase("tr-TR"),names=["pazartesi","salı","çarşamba","perşembe","cuma"];
 const headings=[...text.matchAll(/pazartesi|salı|çarşamba|perşembe|cuma/gu)],days=new Set<number>();
 const classPattern=new RegExp(`(?<![\\p{L}\\d])${match[1]}\\s*(?:[-/]|\\.)?\\s*${match[2]}(?![\\p{L}\\d])`,"u");
 for(let i=0;i<headings.length;i++){const heading=headings[i],section=text.slice(heading.index!+heading[0].length,headings[i+1]?.index??text.length);const matching=section.split(/[;\n]+/u).some(part=>classPattern.test(part)&&!/(?:rehberlik|matematik|fen\s*bilimleri|sosyal\s*bilgiler|ingilizce|din\s*kültürü|beden\s*eğitimi|ders\s*yok|boş)/u.test(part));if(matching)days.add(names.indexOf(heading[0])+1);}
 return [...days].sort();
}
export function plannedTeachingDate(input:{outcome:string;classId:string;year:string;plan:PlanScope|null;themeId?:string;schedule:string;scheduleGrid?:LessonSchedule;today:string;random?:()=>number}){
 const {outcome,classId,year,plan,themeId,schedule,today}=input;
 if(!plan||plan.grade!==5||yearKey(plan.year)!==yearKey(year))throw Error("Önce bu yılın 5. sınıf yıllık planını seç; ya da tarihi elle gir.");
 if(yearKey(year)!==yearKey(verifiedSchoolYear)||!isDate(today))throw Error("Bu yılın tatil takvimi doğrulanamadı; tarihi elle gir.");
 if(input.scheduleGrid?.year&&yearKey(input.scheduleGrid.year)!==yearKey(year))throw Error("Ders programı başka öğretim yılına ait; Ana Panel’den güncel programını kaydet.");
 const days=reviewedClassDays(input.scheduleGrid,classId)??classLessonDays(schedule,classId);if(!days.length)throw Error("Ders programında bu şubenin günleri okunamadı. Ana Panel → Ders programım alanını gün ve şube belirterek kaydet; ya da tarihi elle gir.");
 const weeks=plan.weeks.filter(week=>(!themeId||themeId==="weekly"&&week.explicit||week.themeIds.includes(themeId))&&(week.explicit?week.outcomes.includes(outcome):plan.themes.some(theme=>week.themeIds.includes(theme.id)&&(!themeId||theme.id===themeId)&&theme.verified&&theme.outcomes.includes(outcome))));
 const schoolTerms=[{start:calendarEvents.find(event=>event.id==="term1-start")!.start,end:calendarEvents.find(event=>event.id==="term1-end")!.end},{start:calendarEvents.find(event=>event.id==="term2-start")!.start,end:calendarEvents.find(event=>event.id==="year-end")!.end}];
 const candidates=new Set<string>();
 for(const week of weeks){if(!isDate(week.start)||!isDate(week.end)||week.end<week.start||week.start>today)continue;
 for(let ms=Date.parse(week.start+"T00:00:00Z"),end=Math.min(Date.parse(week.end+"T00:00:00Z"),Date.parse(today+"T00:00:00Z"));ms<=end;ms+=86400000){const day=new Date(ms),date=day.toISOString().slice(0,10);
 if(days.includes(day.getUTCDay())&&schoolTerms.some(term=>date>=term.start&&date<=term.end)&&!calendarEvents.some(event=>event.kind!=="school"&&date>=event.start&&date<=event.end))candidates.add(date);}}
 const dates=[...candidates].sort();if(!dates.length)throw Error("Bu tema ve çıktı için bugün veya öncesinde ders programına uyan bir plan günü yok; tarihi elle gir.");
 const roll=(input.random??Math.random)();if(!Number.isFinite(roll)||roll<0||roll>=1)throw Error("Tarih önerisi üretilemedi.");return dates[Math.floor(roll*dates.length)];
}
