export type PlanReference = {fileId:string; fileName?:string; title:string; year:string; grade:number; subject:string};
export type PlanTheme = {id:string; title:string; outcomes:string[]; verified:boolean; warning:string};
export type PlanWeek = {id:string; number:number; start:string; end:string; themeIds:string[]; text:string; hours:string; outcomes:string[]; explicit:boolean};
export type PlanScope = {version:1; fileId:string; year:string; grade:number; revision:string; themes:PlanTheme[]; weeks:PlanWeek[]; warnings:string[]};
export type TeachingEntry = {outcome:string; status:"done"|"partial"|"not-done"; date:string; note:string};
export type TeachingLog = {version:1; entries:TeachingEntry[]};
export type ScopeStatus = "done"|"partial"|"not-done"|"expected"|"ongoing"|"overlap"|"future"|"unknown";
export type ScopeResult = {outcome:string; count:number; status:ScopeStatus; reason:string; weeks:string; actual:string};
export type PlanAssessment = {version:1;planId:string;planRevision:string;classId:string;start:string;end:string;scenarioId:string;rows:ScopeResult[];assessedAt:string};
export const statusLabels:Record<ScopeStatus,string>={done:"İşlendi",partial:"Kısmen işlendi","not-done":"İşlenmedi",expected:"Plan gereği tamamlanması bekleniyor",ongoing:"Plan gereği işlenmesi sürüyor",overlap:"Sınav zamanı ile çakışıyor",future:"Henüz plan zamanı gelmemiş",unknown:"Eşleştirme belirsiz"};
export const codesFrom = (text:string) => [...new Set(text.match(/T\.[DOKY]\.\d\.\d+/g)||[])];
export const yearKey = (value:string) => value.trim().replace(/[–—]/g,"-");
export function isDate(value:unknown):value is string {return typeof value==="string"&&/^\d{4}-\d{2}-\d{2}$/.test(value)&&Number.isFinite(Date.parse(value+"T12:00:00Z"))&&new Date(value+"T12:00:00Z").toISOString().slice(0,10)===value;}
export function validScope(value:unknown):value is PlanScope {
 if(!value||typeof value!=="object")return false;const p=value as PlanScope;
 return p.version===1&&typeof p.fileId==="string"&&typeof p.year==="string"&&[5,6,7,8].includes(p.grade)&&typeof p.revision==="string"&&Array.isArray(p.themes)&&p.themes.length<=20&&Array.isArray(p.weeks)&&p.weeks.length<=60&&Array.isArray(p.warnings)&&p.warnings.every(v=>typeof v==="string")&&p.themes.every(t=>t&&typeof t.id==="string"&&typeof t.title==="string"&&typeof t.warning==="string"&&typeof t.verified==="boolean"&&Array.isArray(t.outcomes)&&t.outcomes.length<=120&&t.outcomes.every(c=>/^T\.[DOKY]\.[5-8]\.\d+$/.test(c)))&&p.weeks.every(w=>w&&typeof w.id==="string"&&Number.isInteger(w.number)&&isDate(w.start)&&isDate(w.end)&&w.start<=w.end&&typeof w.text==="string"&&typeof w.hours==="string"&&typeof w.explicit==="boolean"&&Array.isArray(w.themeIds)&&w.themeIds.every(id=>p.themes.some(t=>t.id===id))&&Array.isArray(w.outcomes)&&w.outcomes.every(c=>/^T\.[DOKY]\.[5-8]\.\d+$/.test(c)))&&new Set(p.weeks.map(w=>w.id)).size===p.weeks.length&&new Set(p.themes.map(t=>t.id)).size===p.themes.length;
}
export function validLog(value:unknown):value is TeachingLog {if(!value||typeof value!=="object")return false;const l=value as TeachingLog;return l.version===1&&Array.isArray(l.entries)&&l.entries.length<=1000&&l.entries.every(e=>e&&/^T\.[DOKY]\.[5-8]\.\d+$/.test(e.outcome)&&["done","partial","not-done"].includes(e.status)&&isDate(e.date)&&typeof e.note==="string"&&e.note.length<=500);}
export function planTimeRanges(weeks:PlanWeek[]):string {
 const ranges:{start:string;end:string}[]=[];
 for(const week of [...weeks].sort((a,b)=>a.start.localeCompare(b.start))){
  const last=ranges.at(-1);
  const gap=last?(Date.parse(week.start)-Date.parse(last.end))/86400000:Infinity;
  if(last&&gap<=3)last.end=week.end>last.end?week.end:last.end;
  else ranges.push({start:week.start,end:week.end});
 }
 const date=(value:string,year=true)=>`${value.slice(8,10)}.${value.slice(5,7)}${year?'.'+value.slice(0,4):''}`;
 return ranges.map(r=>r.start===r.end?date(r.start):`${date(r.start,r.start.slice(0,4)!==r.end.slice(0,4))}–${date(r.end)}`).join(' · ')||'—';
}
export function assess(outcome:string,count:number,plan:PlanScope,start:string,end:string,entries:TeachingEntry[]):ScopeResult {
 const base:ScopeResult={outcome,count,status:"unknown",reason:"Sınav tarihi ve plan eşleşmesi gerekli.",weeks:"—",actual:"Kayıt yok"};
 if(!isDate(start)||!isDate(end)||end<start)return base;
 const sameGrade=outcome.split('.')[2]===String(plan.grade);if(!sameGrade)return {...base,reason:"Kazanımın sınıf düzeyi planla uyuşmuyor."};
 const relevant=plan.weeks.filter(w=>w.explicit?w.outcomes.includes(outcome):w.themeIds.some(id=>plan.themes.some(t=>t.id===id&&t.outcomes.includes(outcome))));
 base.weeks=planTimeRanges(relevant);
 // A same-day record cannot establish whether instruction preceded the exam.
 const prior=entries.filter(e=>e.outcome===outcome&&e.date<start).sort((a,b)=>a.date.localeCompare(b.date)).at(-1);
 if(prior)return {...base,status:prior.status,actual:`${statusLabels[prior.status]} · ${prior.date}${prior.note?' · '+prior.note:''}`,reason:outcome==="T.Y.5.16"?"Öğretmen kaydı esas alındı. Yazım/noktalamanın sınavda istenen alt kapsamını ayrıca kontrol edin.":"Sınavdan önceki son öğretmen kaydı esas alındı."};
 if(entries.some(e=>e.outcome===outcome&&e.date>=start&&e.date<=end))return {...base,status:"overlap",actual:"Sınav günü/aralığında kayıt var",reason:"Öğretimin sınavdan önce tamamlandığı henüz doğrulanamıyor."};
 if(!relevant.length)return {...base,reason:"Kazanım yıllık planda eşleştirilemedi."};
 const verified=relevant.filter(w=>w.explicit||w.themeIds.some(id=>plan.themes.some(t=>t.id===id&&t.verified&&t.outcomes.includes(outcome))));
 if(!verified.length)return {...base,reason:"Tema kazanımları henüz kontrol edilip doğrulanmamış."};
 if(verified.some(w=>w.end<start)&&verified.every(w=>w.end<start)||verified.some(w=>w.explicit&&w.end<start))return {...base,status:"expected",reason:"Planlanan kapsam sınavdan önce. Fiilî işlenme kaydı bulunmuyor."};
 // A completed earlier theme can support a repeated outcome; later repetitions do not cancel it.
 const completedTheme=plan.themes.some(t=>t.verified&&t.outcomes.includes(outcome)&&plan.weeks.filter(w=>w.themeIds.includes(t.id)).length>0&&plan.weeks.filter(w=>w.themeIds.includes(t.id)).every(w=>w.end<start));
 if(completedTheme)return {...base,status:"expected",reason:"Bu kazanımın önceki tema dönemi bitmiş. Fiilî durum öğretmen tarafından doğrulanmadı."};
 if(verified.every(w=>w.start>end))return {...base,status:"future",reason:"Kazanımın plan zamanı sınavdan sonra."};
 if(verified.some(w=>w.start<=end&&w.end>=start))return {...base,status:"overlap",reason:"Plan sınav zamanı ile çakışıyor; kesin gün ve işlenme kaydı gerekli."};
 return {...base,status:"ongoing",reason:"Tema başlamış; kazanımın hangi hafta tamamlandığı belirtilmemiş."};
}
export function rankScenarios<T extends {id:string;requirements:{outcome:string;count:number}[]}>(scenarios:T[],plan:PlanScope,start:string,end:string,entries:TeachingEntry[]) {
 const results=scenarios.map(s=>{const rows=s.requirements.map(r=>assess(r.outcome,r.count,plan,start,end,entries));const total=rows.reduce((n,r)=>n+r.count,0)||1;const fraction=(states:ScopeStatus[])=>rows.filter(r=>states.includes(r.status)).reduce((n,r)=>n+r.count,0)/total;return {scenario:s,rows,total,blocked:fraction(["not-done","future"]),uncertain:fraction(["partial","unknown","ongoing","overlap"]),done:fraction(["done"]),expected:fraction(["expected"])};});
 return results.sort((a,b)=>a.blocked-b.blocked||a.uncertain-b.uncertain||b.done-a.done||b.expected-a.expected);
}
