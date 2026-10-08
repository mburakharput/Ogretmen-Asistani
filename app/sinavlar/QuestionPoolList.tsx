"use client";
import { AppDisclosure, DisclosureTitle } from "../components/AppDisclosure";

import {useState} from "react";
import type {Question} from "./model";
import {outcomeSkillCatalog,questionTypeCatalog} from "./outcome-skill-catalog";

const control="rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm";
const skillNames=new Map(outcomeSkillCatalog.map(skill=>[skill.id,skill.name]));
const questionTypeNames=new Map(questionTypeCatalog.map(type=>[type.id,type.name]));
export default function QuestionPoolList({questions,disabled,onEdit,onDelete,onDeleteAll}:{questions:Question[];disabled:boolean;onEdit:(q:Question)=>void;onDelete:(id:string)=>void;onDeleteAll:()=>void}) {
 const [search,setSearch]=useState(""),[grade,setGrade]=useState(""),[outcome,setOutcome]=useState(""),[status,setStatus]=useState(""),[page,setPage]=useState(1);
 const grades=[...new Set(questions.map(q=>q.grade))].sort((a,b)=>a-b);
 const outcomes=[...new Set(questions.filter(q=>!grade||String(q.grade)===grade).map(q=>q.outcome))].sort((a,b)=>a.localeCompare(b,"tr",{numeric:true}));
 const filtered=questions.filter(q=>(!grade||String(q.grade)===grade)&&(!outcome||q.outcome===outcome)&&(!status||q.approved===(status==="approved"))&&`${q.text} ${q.outcome} ${q.subject}`.toLocaleLowerCase("tr").includes(search.trim().toLocaleLowerCase("tr")));
 const pages=Math.max(1,Math.ceil(filtered.length/10)),current=Math.min(page,pages),start=(current-1)*10;
 return <div className="space-y-4">
  <div className="rounded-2xl border border-slate-200 bg-white p-4">
   <p className="mb-3 text-sm text-slate-600">Havuzda {questions.length} soru · Filtreye uygun {filtered.length} soru</p>
   <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
    <input aria-label="Soru havuzunda ara" className={control} placeholder="Soru veya kazanım ara…" value={search} onChange={e=>{setSearch(e.target.value);setPage(1);}}/>
    <select aria-label="Sınıf filtresi" className={control} value={grade} onChange={e=>{setGrade(e.target.value);setOutcome("");setPage(1);}}><option value="">Tüm sınıflar</option>{grades.map(g=><option key={g} value={g}>{g}. sınıf</option>)}</select>
    <select aria-label="Kazanım filtresi" className={control} value={outcome} onChange={e=>{setOutcome(e.target.value);setPage(1);}}><option value="">Tüm kazanımlar</option>{outcomes.map(o=><option key={o}>{o}</option>)}</select>
    <select aria-label="Onay durumu filtresi" className={control} value={status} onChange={e=>{setStatus(e.target.value);setPage(1);}}><option value="">Tüm durumlar</option><option value="approved">Onaylı</option><option value="pending">İnceleme bekliyor</option></select>
   </div>
  </div>
  <div className="grid gap-3 md:grid-cols-2">
   {filtered.slice(start,start+10).map(q=><article key={q.id} className="min-w-0 rounded-2xl border border-slate-200 bg-white p-4">
    <div className="flex flex-wrap items-center justify-between gap-2 text-xs"><span className="font-semibold text-blue-800">{q.grade}. sınıf · {q.outcome} · {q.points} puan</span><span className={q.approved?"text-emerald-700":"text-amber-700"}>{q.approved?"Onaylı":"İnceleme bekliyor"}</span></div>
    <p className="my-3 line-clamp-2 break-words text-sm">{q.text}</p>
    {(q.skillIds?.length||q.questionType)&&<div className="mb-3 flex flex-wrap gap-1.5">{q.skillIds?.map(id=><span key={id} className="rounded border border-slate-200 bg-slate-50 px-2 py-0.5 text-[11px] text-slate-600">{skillNames.get(id)||id}{skillNames.has(id)?" · Taslak":""}</span>)}{q.questionType&&<span className="rounded border border-blue-200 bg-blue-50 px-2 py-0.5 text-[11px] text-blue-800">{questionTypeNames.get(q.questionType)||q.questionType}{questionTypeNames.has(q.questionType)?" · Taslak":""}</span>}</div>}
    <div className="flex flex-wrap items-center gap-2"><button type="button" className={control} disabled={disabled} onClick={()=>onEdit(q)}>Düzenle</button><button type="button" className={`${control} text-red-700`} disabled={disabled} onClick={()=>onDelete(q.id)}>Sil</button></div>
    <AppDisclosure className="mt-3 text-sm"><DisclosureTitle className="cursor-pointer font-semibold text-slate-600">Sorunun ayrıntıları</DisclosureTitle><div className="mt-3 space-y-3 break-words whitespace-pre-wrap"><p>{q.text}</p>{q.sharedPassage&&<p><strong>Okuma metni:</strong>{"\n"}{q.sharedPassage.text}</p>}<p><strong>Cevap anahtarı:</strong>{"\n"}{q.answer}</p><p><strong>Puanlama:</strong>{"\n"}{q.rubric}</p></div></AppDisclosure>
   </article>)}
  </div>
  {!filtered.length&&<p className="rounded-xl bg-slate-50 p-6 text-center text-slate-600">{questions.length?"Bu filtrelere uygun soru bulunamadı.":"Henüz soru yok. Yeni soru düğmesiyle ekleyebilirsin."}</p>}
  {filtered.length>0&&<nav aria-label="Soru listesi sayfaları" className="flex flex-wrap items-center justify-center gap-3"><button className={control} disabled={current===1} onClick={()=>setPage(current-1)}>← Önceki</button><span className="text-sm">{current} / {pages} · {start+1}–{Math.min(start+10,filtered.length)}. sorular</span><button className={control} disabled={current===pages} onClick={()=>setPage(current+1)}>Sonraki →</button></nav>}
  <AppDisclosure className="rounded-xl border border-slate-200 p-3 text-sm"><DisclosureTitle className="cursor-pointer text-slate-600">Havuz yönetimi</DisclosureTitle><button type="button" disabled={disabled||!questions.length} onClick={onDeleteAll} className="mt-3 rounded-xl border border-red-200 px-3 py-2 text-red-700 disabled:opacity-40">Havuzun tamamını sil</button></AppDisclosure>
 </div>;
}
