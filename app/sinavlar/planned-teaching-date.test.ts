import assert from "node:assert/strict";
import test from "node:test";
import {plannedTeachingDate} from "./planned-teaching-date";
import {parseScheduleRows,parseScheduleText,reviewedClassDays,scheduleClass,type LessonSchedule} from "../components/lesson-schedule";
import type {PlanScope} from "../planlama/plan-scope";
const plan:PlanScope={version:1,fileId:"plan",year:"2026–2027",grade:5,revision:"1",themes:[{id:"oyun",title:"Oyun",outcomes:["T.O.5.6"],verified:true,warning:""}],weeks:[{id:"week",number:1,start:"2026-09-14",end:"2026-09-20",themeIds:["oyun"],text:"",hours:"6",outcomes:[],explicit:false}],warnings:[]};
const input={outcome:"T.O.5.6",classId:"5-a",year:plan.year,plan,themeId:"oyun",schedule:"Pazartesi: 5/A Türkçe; Çarşamba: 5/A Türkçe",today:"2026-09-18",random:()=>0};
test("date suggestion stays in selected theme, class lesson days and past plan weeks",()=>{
 assert.equal(plannedTeachingDate(input),"2026-09-14");
 assert.equal(plannedTeachingDate({...input,random:()=>0.999}),"2026-09-16");
 assert.throws(()=>plannedTeachingDate({...input,today:"2026-09-13"}));
 assert.throws(()=>plannedTeachingDate({...input,themeId:"another"}));
 assert.throws(()=>plannedTeachingDate({...input,classId:"5-b"}));
 assert.throws(()=>plannedTeachingDate({...input,year:"2025–2026"}));
});
test("reviewed timetable overrides legacy text and excludes guidance lessons",()=>{
 const grid:LessonSchedule={version:1,source:{name:"test",format:"txt",importedAt:"2026-09-01T12:00:00Z"},reviewedAt:"2026-09-01T12:00:00Z",year:plan.year,lessons:parseScheduleText("Salı: 1. ders 5/A Türkçe\nPerşembe: 2. ders 5/A Rehberlik")};
 assert.deepEqual(reviewedClassDays(grid,"5-a"),[2]);
 assert.equal(plannedTeachingDate({...input,scheduleGrid:grid}),"2026-09-15");
 assert.throws(()=>plannedTeachingDate({...input,scheduleGrid:{...grid,reviewedAt:""}}));
 assert.throws(()=>plannedTeachingDate({...input,scheduleGrid:{...grid,year:"2025–2026"}}));
});
test("table parsing distinguishes clock times from period numbers and different classes",()=>{
 assert.equal(scheduleClass("15/A").classId,null);
 const rows=parseScheduleRows([["Saat","Pazartesi","Salı"],["08.30–09.10","5/A Türkçe","5/B Türkçe"]]);
 assert.equal(rows.length,2);assert.equal(rows[0].period,null);assert.equal(rows[0].start,"08:30");assert.equal(rows[0].end,"09:10");
 assert.deepEqual(parseScheduleText("Pazartesi: 5/A Türkçe; 5/B Rehberlik").map(row=>[row.classId,row.subject]),[["5-a","Türkçe"],["5-b","Rehberlik"]]);
});
test("holiday dates cannot be assigned even when timetable includes that weekday",()=>{
 const holidayPlan={...plan,weeks:[{...plan.weeks[0],start:"2026-10-28",end:"2026-10-30"}]};
 assert.equal(plannedTeachingDate({...input,plan:holidayPlan,schedule:"Çarşamba: 5/A Türkçe; Perşembe: 5/A Türkçe; Cuma: 5/A Türkçe",today:"2026-10-30"}),"2026-10-30");
});
