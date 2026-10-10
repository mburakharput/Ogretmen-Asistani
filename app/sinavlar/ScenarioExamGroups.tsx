"use client";
import {useState,type ReactNode} from "react";
import {yearKey} from "../planlama/plan-scope";
export type ScenarioGroupEntry={id:string;year:string;term:number;examNumber:number};
export function groupScenarioExams<T extends ScenarioGroupEntry>(records:T[]){
 const periods=new Map<string,{id:string;year:string;term:number;records:T[]}>();
 for(const record of records){const id=`${yearKey(record.year)}:${record.term}`,period=periods.get(id)??{id,year:record.year,term:record.term,records:[]};period.records.push(record);periods.set(id,period);}
 return [...periods.values()].sort((a,b)=>yearKey(b.year).localeCompare(yearKey(a.year))||a.term-b.term).map(period=>({...period,exams:[...new Set([1,2,...period.records.map(record=>record.examNumber)])].sort((a,b)=>a-b).map(number=>({number,records:period.records.filter(record=>record.examNumber===number)}))}));
}
export default function ScenarioExamGroups<T extends ScenarioGroupEntry>({records,children,grade=5,year:defaultYear="2026–2027"}:{records:T[];grade?:number;year?:string;children:(record:T)=>ReactNode}){
 const groups=groupScenarioExams(records),years=[...new Set([yearKey(defaultYear),...groups.map(group=>yearKey(group.year))])];
 const [selectedYear,setYear]=useState(""),[term,setTerm]=useState(1),[exam,setExam]=useState(1);
 const year=years.includes(selectedYear)?selectedYear:years[0],period=groups.find(group=>yearKey(group.year)===year&&group.term===term);
 const exams=period?.exams??[{number:1,records:[]},{number:2,records:[]}],visible=exams.find(item=>item.number===exam)?.records??[];
 const button=(selected:boolean)=>`rounded-xl px-5 py-3 text-sm font-semibold transition ${selected?"bg-blue-600 text-white shadow-md":"border border-slate-200 bg-white text-slate-600 hover:bg-blue-50"}`;
 return <section className="ui-panel space-y-5" aria-label="Sınav senaryoları">
 <div className="flex flex-wrap items-center justify-between gap-3"><h3 className="text-lg font-bold">Sınav senaryoları · {grade}. Sınıf Türkçe</h3><label className="text-sm">Öğretim yılı<select className="ml-2 rounded-xl border border-slate-200 bg-white p-2" value={year??""} onChange={event=>{setYear(event.target.value);setExam(1);}}>{years.map(value=><option key={value} value={value}>{value}</option>)}</select></label></div>
 <div className="flex gap-3" aria-label="Dönem seçimi">{[1,2].map(number=><button type="button" key={number} aria-pressed={term===number} className={button(term===number)} onClick={()=>{setTerm(number);setExam(1);}}>{number}. Dönem <span className="ml-1 text-xs opacity-80">({groups.find(group=>yearKey(group.year)===year&&group.term===number)?.records.length??0})</span></button>)}</div>
 <div className="space-y-3 rounded-2xl border border-blue-200 bg-blue-50 p-4"><p className="text-sm font-medium">{year} · {term}. Dönem</p><div className="flex flex-wrap gap-3" aria-label="Sınav seçimi">{exams.map(item=><button type="button" key={item.number} aria-pressed={exam===item.number} className={button(exam===item.number)} onClick={()=>setExam(item.number)}>{item.number}. Sınav <span className="ml-1 text-xs opacity-80">({item.records.length} Senaryo)</span></button>)}</div></div>
 <h4 className="font-semibold">{term}. Dönem · {exam}. Sınav senaryoları</h4><ul className="space-y-3">{visible.length?visible.map(children):<li className="rounded-xl bg-white p-5 text-sm text-slate-500">Bu sınav için henüz senaryo eklenmedi.</li>}</ul></section>;
}
