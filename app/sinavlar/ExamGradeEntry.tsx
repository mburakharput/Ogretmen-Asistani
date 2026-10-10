"use client";
import useAbsentStudents from "../data/useAbsentStudents";
import {isPermanentlyAbsent} from "../data/student-roster";
import GradeExportActions from "./GradeExportActions";
import { useEffect, useRef, useState } from "react";
import useAccountPreference from "./useAccountPreference";
import {printPreferenceKey,printedGroup,type PrintGroups} from "./print-preferences";
import type { Exam, Student } from "./model";
import { gradeErrors, gradeSummary, type GradeRow, type ExamGrades } from "./exam-grades";
import { groupBQuestions } from "./ExamPrintFlow";
type DraftRow={listening?:number;speaking?:number;student:Student;absent:boolean;group:"A"|"B";scores:Record<string,string>};
export default function ExamGradeEntry({exam,students,disabled,onSave,onClose,onDirtyChange,className=""}:{className?:string;exam:Exam;students:Student[];disabled:boolean;onSave:(grades:ExamGrades)=>boolean;onClose:()=>void;onDirtyChange?:(dirty:boolean)=>void}) {
  const [draft,setDraft]=useState<DraftRow[]>(()=>{
    const saved=exam.grades?.rows||[];
    const roster=new Map<string,Student>();students.filter(s=>s.class_id===exam.classId).forEach(s=>roster.set(s.id,s));saved.forEach(row=>{if(!roster.has(row.student.id))roster.set(row.student.id,row.student);});
    return [...roster.values()].sort((a,b)=>a.student_no.localeCompare(b.student_no,"tr",{numeric:true})).map(student=>{const row=saved.find(r=>r.student.id===student.id);return {student,listening:row?.listening,speaking:row?.speaking,absent:row?.absent||false,group:row?.group||"A",scores:Object.fromEntries(Object.entries(row?.scores||{}).map(([id,value])=>[id,String(value).replace(".",",")]))};});
  });
  const absence=useAbsentStudents(exam.classId);
  const printGroups=useAccountPreference<PrintGroups>(printPreferenceKey(exam));
  const editedGroups=useRef(new Set<string>());
  useEffect(()=>{if(!printGroups.ready)return;setDraft(previous=>previous.map(row=>exam.grades?.rows.some(saved=>saved.student.id===row.student.id)||editedGroups.current.has(row.student.id)?row:{...row,group:printedGroup(row.student.id,students,printGroups.value)}));},[printGroups.ready,printGroups.value,exam.grades,students]);
  const [dirty,setDirty]=useState(false);const [message,setMessage]=useState("");const [savedAt,setSavedAt]=useState(exam.grades?.savedAt||"");
  useEffect(()=>{if(!dirty)return;const warn=(event:BeforeUnloadEvent)=>{event.preventDefault();event.returnValue="";};window.addEventListener("beforeunload",warn);return()=>window.removeEventListener("beforeunload",warn);},[dirty]);
  useEffect(()=>{onDirtyChange?.(dirty);},[dirty,onDirtyChange]);
  const orderB=groupBQuestions(exam.questions);const currentIds=new Set(students.map(s=>s.id));
  function patch(id:string,update:Partial<DraftRow>){if(update.group)editedGroups.current.add(id);setDraft(previous=>previous.map(row=>row.student.id===id?{...row,...update}:row));setDirty(true);setMessage("");}
  function value(raw:string,max:number):number|undefined {if(!raw.trim())return undefined;const text=raw.trim();if(!/^\d+(?:[.,]\d{1,2})?$/.test(text))return NaN;const score=Number(text.replace(",","."));return score<=max?score:NaN;}
  function parsed(row:DraftRow):GradeRow {return {...row,scores:Object.fromEntries(exam.questions.flatMap(q=>{const score=value(row.scores[q.id]||"",q.points);return score===undefined?[]:[[q.id,score]];}))};}
  const rows=draft.map(parsed);const invalid=draft.some(row=>!row.absent && exam.questions.some(q=>Number.isNaN(value(row.scores[q.id]||"",q.points))));
  const completed=rows.filter(row=>gradeSummary(exam,row).complete).length;
  function save(){
    if(disabled)return;
    if(invalid){setMessage("Kırmızı işaretli puanları düzelt. Puanlar 0 ile sorunun azami puanı arasında olmalı; en fazla iki ondalık basamak kullanılabilir.");return;}
    // Devamsız işaretlendiğinde eski geçerli puanları korur; boşları sıfır yapmaz.
    const result:ExamGrades={rows:rows.map(row=>({...row,scores:Object.fromEntries(Object.entries(row.scores).filter(([,score])=>Number.isFinite(score)))})),savedAt:new Date().toISOString()};
    const errors=gradeErrors(exam,result);if(errors.length){setMessage(errors.join(" "));return;}
    if(onSave(result)){setDirty(false);setSavedAt(result.savedAt);setMessage("Puanlar kaydedildi. Eksik alanlar boş olarak korundu.");}else setMessage("Puanlar kaydedilemedi. Girdiğin değerler bu ekranda korunuyor.");
  }
  const grouped = exam.classId.startsWith("5-");
  const regular = draft.filter(row => !grouped || !isPermanentlyAbsent(row.student.student_no,absence.numbers));
  const permanent = draft.filter(row => grouped && isPermanentlyAbsent(row.student.student_no,absence.numbers));
  const renderTable = (items:DraftRow[]) => (<div className="mt-4 overflow-x-auto"><table className="w-full border-collapse text-sm"><caption className="sr-only">Öğrenci soru puanları</caption><thead><tr className="bg-blue-50"><th className="min-w-44 border p-2 text-left">Öğrenci</th><th className="border p-2">Grup</th><th className="border p-2">Sınava girmedi</th>{exam.questions.map((q,i)=><th key={q.id} className="min-w-28 border p-2" title={q.text}>Soru {i+1} (A) / {orderB.findIndex(item=>item.id===q.id)+1} (B)<br/><span className="font-normal">{q.outcome} · {q.points} puan</span></th>)}<th className="min-w-32 border p-2">Toplam / {exam.questions.reduce((sum,q)=>sum+q.points,0)}</th></tr></thead>
      <tbody>{items.map(row=>{const index=draft.indexOf(row);const summary=gradeSummary(exam,rows[index]);return <tr key={row.student.id} className={row.absent?"bg-slate-100":""}><td className="border p-2">{row.student.student_no} · {row.student.first_name} {row.student.last_name}{!currentIds.has(row.student.id)&&<span className="block text-xs text-amber-800">Kayıtlı öğrenci; güncel listede bulunmuyor</span>}</td><td className="border p-2"><select aria-label={`${row.student.student_no} kitapçık grubu`} disabled={disabled} value={row.group} onChange={e=>patch(row.student.id,{group:e.target.value as "A"|"B"})}><option>A</option><option>B</option></select></td><td className="border p-2 text-center"><input type="checkbox" aria-label={`${row.student.student_no} sınava girmedi`} disabled={disabled} checked={row.absent} onChange={e=>patch(row.student.id,{absent:e.target.checked})}/></td>{exam.questions.map((q,i)=>{const raw=row.scores[q.id]||"";const error=!row.absent&&Number.isNaN(value(raw,q.points));return <td className="border p-2" key={q.id}><input type="text" inputMode="decimal" aria-label={`${row.student.student_no} ${row.group} grubu soru ${row.group==='A'?i+1:orderB.findIndex(item=>item.id===q.id)+1} puanı`} aria-invalid={error} disabled={disabled||row.absent} value={raw} className={`w-20 rounded-lg border p-2 ${error?"border-red-600 bg-red-50":""}`} onChange={e=>patch(row.student.id,{scores:{...row.scores,[q.id]:e.target.value}})}/>{error&&<span className="block text-xs text-red-700">0–{q.points}</span>}</td>;})}<td className="border p-2 font-semibold">{row.absent?"Girmedi":exam.questions.some(q=>Number.isNaN(value(row.scores[q.id]||"",q.points)))?"Puanı düzelt":summary.complete?summary.total?.toLocaleString("tr-TR"):<><span>{summary.entered?summary.total?.toLocaleString("tr-TR"):"—"}</span><span className="block text-xs font-normal text-amber-800">Eksik · {summary.entered}/{exam.questions.length} soru</span></>}</td></tr>;})}</tbody></table></div>);
  return <section className="rounded-2xl border border-blue-200 bg-white p-5">
    <div className="flex flex-wrap items-center justify-between gap-3"><h2 className="text-lg font-bold">Puanları gir · {exam.title}</h2><button type="button" className="rounded-xl border px-4 py-2" onClick={()=>{if(!dirty||window.confirm("Kaydedilmemiş puanlar var. Kaydetmeden kapatılsın mı?"))onClose();}}>Kapat</button></div>
    <p className="mt-2 text-sm text-slate-600">Boş alan sıfır değildir. Gerçek sıfır puanı 0 yazarak gir. A/B başlıkları aynı sorunun kitapçıklardaki yerini gösterir.</p>
    <p className="mt-2 text-xs text-slate-600">{printGroups.ready?"Yeni puan satırlarında hesabına kaydettiğin çıktı grupları kullanılır. Kayıtlı puanların grupları korunur.":printGroups.message?"Çıktı grupları açılamadı. Kitapçık grubunu elle kontrol et.":"Kaydedilmiş çıktı grupları kontrol ediliyor…"}</p>
    <p className="mt-2 text-sm">{draft.length} öğrenci · {completed} öğrencinin puanları tamamlandı · {rows.filter(row=>row.absent).length} öğrenci sınava girmedi</p>
    {!draft.length && <p className="mt-3 rounded-xl bg-amber-50 p-3">Bu sınıfın öğrenci listesi yüklenmedi. Üstteki öğrenci listesini yeniden yükle düğmesini kullanıp puan girişini yeniden aç.</p>}
    {renderTable(regular)}
    {!!permanent.length&&<details className="mt-4 rounded-xl border bg-slate-50"><summary className="cursor-pointer p-4 font-semibold">Sürekli devamsızlar · {permanent.length} öğrenci</summary><div className="p-3"><p className="text-sm">Bu başlık liste düzenidir. Sınava katılmama işareti ve kayıtlı puanlar ayrıca korunur.</p>{renderTable(permanent)}</div></details>}

    <div className="mt-4 flex flex-wrap items-center gap-3"><button type="button" disabled={disabled||!draft.length||invalid||(!printGroups.ready&&!printGroups.message)} className="rounded-xl bg-blue-600 px-5 py-3 font-bold text-white disabled:opacity-40" onClick={save}>Puanları kaydet</button><GradeExportActions exam={exam} students={students} className={className} dirty={dirty} disabled={disabled}/><span className="text-sm text-slate-600">{dirty?"Kaydedilmemiş değişiklikler var":savedAt?`Son kayıt: ${new Date(savedAt).toLocaleString("tr-TR",{timeZone:"Europe/Istanbul"})}`:"Henüz puan kaydedilmedi"}</span></div>
    {message&&<p role="status" className="mt-3 rounded-xl bg-blue-50 p-3 text-sm">{message}</p>}
  </section>;
}


