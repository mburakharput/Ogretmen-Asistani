"use client";
import { AppDisclosure, DisclosureTitle } from "../components/AppDisclosure";

import {useState} from "react";
import type {Question} from "./model";
import {outcomeSkillCatalog,questionTypeCatalog} from "./outcome-skill-catalog";
import {resolveSkillsForOutcome} from "./grade5-question-skill-resolution";
import {officialGradeFiveOutcomes} from "./meb-2026-official-catalog";
import {paperTaskEligible,taskBindings} from "./question-task-adaptation";

const control="rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm";
const skillNames=new Map(outcomeSkillCatalog.map(skill=>[skill.id,skill.name]));
const questionTypeNames=new Map(questionTypeCatalog.map(type=>[type.id,type.name]));
const outcomeGroups=[{label:"Okuma",prefix:"T.O."},{label:"Dinleme/İzleme",prefix:"T.D."},{label:"Konuşma",prefix:"T.K."},{label:"Yazma",prefix:"T.Y."}];
function skillLabel(id:string,code:string){const skill=resolveSkillsForOutcome(code).selectedSkills.find(s=>s.id===id);return skill?.measurableBehavior||skillNames.get(id)||id;}
export default function QuestionPoolList({questions,disabled,onEdit,onDelete,onDeleteAll,grouped=false}:{grouped?:boolean;questions:Question[];disabled:boolean;onEdit:(q:Question)=>void;onDelete:(id:string)=>void;onDeleteAll:()=>void}) {
 const [search,setSearch]=useState(""),[grade,setGrade]=useState(""),[area,setArea]=useState(""),[outcome,setOutcome]=useState(""),[status,setStatus]=useState(""),[page,setPage]=useState(1);
 const grades=[...new Set(questions.map(q=>q.grade))].sort((a,b)=>a-b);
 const outcomes=[...new Set(questions.filter(q=>!grade||String(q.grade)===grade).map(q=>q.outcome))].sort((a,b)=>a.localeCompare(b,"tr",{numeric:true}));
 const areaOutcomes=[...new Set([...outcomes,...(!grade||grade==="5"?officialGradeFiveOutcomes.map(item=>item.code):[])])].filter(code=>!area||code.startsWith(area)).sort((a,b)=>a.localeCompare(b,"tr",{numeric:true}));
 const filtered=questions.filter(q=>(!grade||String(q.grade)===grade)&&(!area||q.outcome.startsWith(area))&&(!outcome||q.outcome===outcome)&&(!status||q.approved===(status==="approved"))&&`${q.text} ${q.outcome} ${q.subject}`.toLocaleLowerCase("tr").includes(search.trim().toLocaleLowerCase("tr")));
 const pages=Math.max(1,Math.ceil(filtered.length/10)),current=Math.min(page,pages),start=(current-1)*10;
 return <div className="space-y-4">
  {!grouped&&<div className="rounded-2xl border border-slate-200 bg-white p-4">
   <p className="mb-3 text-sm text-slate-600">Havuzda {questions.length} soru · Filtreye uygun {filtered.length} soru</p>
   <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
    <input aria-label="Soru havuzunda ara" className={control} placeholder="Soru veya kazanım ara…" value={search} onChange={e=>{setSearch(e.target.value);setPage(1);}}/>
    <select aria-label="Sınıf filtresi" className={control} value={grade} onChange={e=>{setGrade(e.target.value);setOutcome("");setPage(1);}}><option value="">Tüm sınıflar</option>{grades.map(g=><option key={g} value={g}>{g}. sınıf</option>)}</select>
    <select aria-label="Dil becerisi filtresi" className={control} value={area} onChange={e=>{setArea(e.target.value);setOutcome("");setPage(1);}}><option value="">Tüm dil becerileri</option>{outcomeGroups.map(group=><option key={group.prefix} value={group.prefix}>{group.label}</option>)}</select>
    <select aria-label="Kazanım filtresi" className={control} value={outcome} disabled={!area} onChange={e=>{setOutcome(e.target.value);setPage(1);}}><option value="">{area?"Tüm çıktılar":"Önce dil becerisi seç"}</option>{areaOutcomes.map(code=><option key={code} value={code}>{code}{officialGradeFiveOutcomes.find(item=>item.code===code)?.title?` · ${officialGradeFiveOutcomes.find(item=>item.code===code)?.title}`:""}</option>)}</select>
    <select aria-label="Onay durumu filtresi" className={control} value={status} onChange={e=>{setStatus(e.target.value);setPage(1);}}><option value="">Tüm durumlar</option><option value="approved">Onaylı</option><option value="pending">İnceleme bekliyor</option></select>
   </div>
  </div>}
  <div className="grid gap-3 md:grid-cols-2">
   {filtered.slice(start,start+10).map(q=><article key={q.id} className="min-w-0 rounded-2xl border border-slate-200 bg-white p-4">
    <div className="flex flex-wrap items-center justify-between gap-2 text-xs"><span className="font-semibold text-blue-800">{q.grade}. sınıf · {q.outcome} · {q.points} puan</span><span className={q.approved?"text-emerald-700":"text-amber-700"}>{q.approved?"Onaylı":"İnceleme bekliyor"}</span></div>
    {q.name&&<h3 className="mt-3 font-semibold text-sm">{q.name}</h3>}
    <p className="my-3 line-clamp-2 break-words text-sm">{q.text}</p>
    <div className="mb-3 space-y-2 rounded-xl bg-slate-50 p-3 text-xs">
      <p><strong>Öğrenme çıktısı:</strong> {q.outcome} · {officialGradeFiveOutcomes.find(o=>o.code===q.outcome)?.title||"Ad eşleşmesi doğrulanmadı"}</p>
      <div><strong>Alt beceri:</strong>{q.skillIds?.length?<ul className="mt-1 space-y-1">{q.skillIds.map(id=><li key={id}>{skillLabel(id,q.outcome)}</li>)}</ul>:<p>Eşleşme doğrulanmadı</p>}</div>
      <p><strong>Soru türü:</strong> {q.questionType?(questionTypeNames.get(q.questionType)||q.questionType):"Belirlenmedi"}</p>
      {q.taskTemplateIds?.length&&<p><strong>Güncel kurgu:</strong> {taskBindings(q).map(item=>item?.template.description||"Eşleşme bulunamadı").join(" / ")}{!paperTaskEligible(q)&&<span className="block text-amber-800">Süreç gözlemi gerekir; normal yazılı soru seçiminde kullanılmaz.</span>}</p>}
      {q.pedagogicalReview&&<p className={q.pedagogicalReview.status==="needs-revision"?"text-amber-800":"text-slate-600"}>{q.pedagogicalReview.status==="needs-revision"?"Düzeltme gerekiyor: ":"İnceleme notu: "}{q.pedagogicalReview.reason}</p>}
    </div>
    {q.adaptation&&<AppDisclosure className="my-3 text-xs"><DisclosureTitle>Uyarlamadan önceki sürüm</DisclosureTitle><div className="whitespace-pre-wrap space-y-2"><p>{q.adaptation.previousQuestion.text}</p><p>Cevap: {q.adaptation.previousQuestion.answer}</p><p>Puanlama: {q.adaptation.previousQuestion.rubric}</p></div></AppDisclosure>}
    <div className="flex flex-wrap items-center gap-2"><button type="button" className={control} disabled={disabled} onClick={()=>onEdit(q)}>Düzenle</button><button type="button" className={`${control} text-red-700`} disabled={disabled} onClick={()=>onDelete(q.id)}>Sil</button></div>
    <AppDisclosure className="mt-3 text-sm"><DisclosureTitle className="cursor-pointer font-semibold text-slate-600">Sorunun ayrıntıları</DisclosureTitle><div className="mt-3 space-y-3 break-words whitespace-pre-wrap"><p>{q.text}</p>{q.sharedPassage&&<p><strong>Okuma metni:</strong>{"\n"}{q.sharedPassage.text}</p>}<p><strong>Cevap anahtarı:</strong>{"\n"}{q.answer}</p><p><strong>Puanlama:</strong>{"\n"}{q.rubric}</p></div></AppDisclosure>
   </article>)}
  </div>
  {!filtered.length&&<p className="rounded-xl bg-slate-50 p-6 text-center text-slate-600">{questions.length?"Bu filtrelere uygun soru bulunamadı.":"Henüz soru yok. Yeni soru düğmesiyle ekleyebilirsin."}</p>}
  {filtered.length>0&&<nav aria-label="Soru listesi sayfaları" className="flex flex-wrap items-center justify-center gap-3"><button className={control} disabled={current===1} onClick={()=>setPage(current-1)}>← Önceki</button><span className="text-sm">{current} / {pages} · {start+1}–{Math.min(start+10,filtered.length)}. sorular</span><button className={control} disabled={current===pages} onClick={()=>setPage(current+1)}>Sonraki →</button></nav>}
  {!grouped&&<AppDisclosure className="rounded-xl border border-slate-200 p-3 text-sm"><DisclosureTitle className="cursor-pointer text-slate-600">Havuz yönetimi</DisclosureTitle><button type="button" disabled={disabled||!questions.length} onClick={onDeleteAll} className="mt-3 rounded-xl border border-red-200 px-3 py-2 text-red-700 disabled:opacity-40">Havuzun tamamını sil</button></AppDisclosure>}
 </div>;
}
