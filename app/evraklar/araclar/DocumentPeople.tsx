"use client";
import {studentName} from "./document-student";
import {useEffect, useState} from "react";
import {createClient} from "../../../utils/supabase/client";
import usePreparationPreference from "../../sinavlar/usePreparationPreference";
import {validParents, type Parents} from "../../rehberlik/sinif-yonetimi/veli-bilgileri/model";
import useClassData from "../../siniflarim/[classId]/useClassData";
import {classes} from "../../data/school";
import type {ToolDocument} from "./tool-model";
import {appendPerson} from "./document-drafting";

type Person = {id: string; full_name: string; branch: string; role: string};
export function useDocumentPeople() {
 const [people,setPeople]=useState<Person[]>([]);
 const [error,setError]=useState("");
 useEffect(()=>{
  let active=true;
  const client=createClient();
  void client.from("document_teachers").select("id, full_name, branch, role").then(({data,error})=>{
   if(!active)return;
   if(error)setError("Kayıtlı öğretmenler açılamadı. İsimleri elle ekleyebilirsiniz.");
   else setPeople(data||[]);
  });
  return()=>{active=false;};
 },[]);
 return {people,error};
}
export default function DocumentPeople({doc,onChange}:{doc:ToolDocument;onChange:(doc:ToolDocument)=>void}){
 const {people,error}=useDocumentPeople();
 const [sourceClass,setSourceClass]=useState(doc.classId),[studentClasses,setStudentClasses]=useState(classes.map(c=>({id:c.id,name:c.name}))),[classError,setClassError]=useState("");
 useEffect(()=>{let alive=true;const client=createClient();async function load(){const ids=new Set(classes.map(c=>c.id));for(let start=0;start<10000;start+=500){const {data,error}=await client.from("students").select("class_id").order("id").range(start,start+499);if(!alive)return;if(error){setClassError("Sınıf listesi yüklenemedi. Mevcut sınıflarla devam edebilirsiniz.");return;}for(const row of data??[])if(row.class_id)ids.add(row.class_id);if((data?.length??0)<500)break;}if(alive)setStudentClasses([...ids].sort().map(id=>({id,name:classes.find(c=>c.id===id)?.name||id.toLocaleUpperCase("tr-TR").replace("-","/")})));}void load();return()=>{alive=false;};},[]);
 const classData=useClassData(sourceClass);
 const parents=usePreparationPreference<Parents>(`student-parents:${sourceClass}:v1`);
 const className=studentClasses.find(c=>c.id===sourceClass)?.name||sourceClass;
 const [manual,setManual]=useState(""),[studentRole,setStudentRole]=useState("Şahit Öğrenci");
 const selectedIds=new Set(doc.students.map(s=>s.id));
 const availableParents=validParents(parents.value)?doc.students.flatMap(s=>{
  const name=parents.value && validParents(parents.value)?parents.value.rows[s.id]?.parent:"";
  return name?[{id:s.id,name,label:`${name} · ${s.name} velisi`}]:[];
 }):[];
 function addName(key:string,name:string){onChange({...doc,fields:{...doc.fields,[key]:appendPerson(doc.fields[key]||"",name)}});}
 function selectStudents(ids:string[]){
  const previous=new Map(doc.students.map(s=>[s.id,s]));
  const students=[...doc.students.filter(s=>ids.includes(s.id)&&!classData.students.some(row=>row.id===s.id)),...classData.students.filter(s=>ids.includes(s.id)).map(s=>({...previous.get(s.id),id:s.id,no:s.student_no,name:studentName(`${s.first_name} ${s.last_name}`),className,scores:[],note:""}))];
  const previousLines=doc.students.map(s=>`${s.name} · ${s.className||classes.find(c=>c.id===doc.classId)?.name||doc.classId} · okul no ${s.no}`);
  const otherPeople=(doc.fields.involved||"").split("\n").filter(line=>line.trim()&&!previousLines.includes(line));
  onChange({...doc,students,fields:{...doc.fields,involved:[...students.map(s=>`${s.name} · ${s.className||className} · okul no ${s.no}`),...otherPeople].join("\n")}});
 }
 return <div className="rounded-2xl border border-indigo-100 bg-indigo-50/50 p-4 space-y-4">
  <h3 className="font-semibold">Belgeye eklenecek kişiler</h3>
  <p className="text-sm text-slate-600">Öğrencileri seçin; isim ve sınıf bilgileri metne aktarılır. Veli için yalnızca kayıtlı ad kullanılır.</p>
  <label className="block text-sm">Öğrencilerin sınıfı<select className="mt-1 w-full" value={sourceClass} onChange={e=>setSourceClass(e.target.value)}>{studentClasses.map(c=><option key={c.id} value={c.id}>{c.name}</option>)}</select></label>{classError&&<p role="alert" className="text-sm">{classError}</p>}
  {doc.students.length>0&&<div className="flex flex-wrap gap-2">{doc.students.map(s=><button key={s.id} className="ui-button ui-button-secondary text-xs" onClick={()=>selectStudents([...selectedIds].filter(id=>id!==s.id))}>{s.no} · {studentName(s.name)} · {s.className||doc.classId} ×</button>)}</div>}
  {classData.error&&<p role="alert">{classData.error}</p>}
  <details><summary className="cursor-pointer font-medium">Öğrenci seç · {className}</summary>
   <div className="grid gap-2 sm:grid-cols-2 max-h-60 overflow-auto mt-3">{classData.students.map(s=><label key={s.id} className="text-sm flex gap-2 items-center"><input type="checkbox" checked={selectedIds.has(s.id)} disabled={classData.loading} onChange={e=>selectStudents(e.target.checked?[...selectedIds,s.id]:[...selectedIds].filter(id=>id!==s.id))}/>{s.student_no} · {studentName(`${s.first_name} ${s.last_name}`)}</label>)}</div>
  </details>
  <div className="grid gap-3 sm:grid-cols-2">
   <label className="text-sm">Kayıtlı öğretmen / yönetici<select className="w-full mt-1" value="" onChange={e=>{if(e.target.value)addName(doc.kind==="tutanak"?"signers":"involved",e.target.value);}}><option value="">Kişi seçip ekleyin</option><option value={`${doc.teacher} — Türkçe Öğretmeni`}>{doc.teacher} · Türkçe Öğretmeni</option>{people.map(p=><option key={p.id} value={`${p.full_name} — ${p.role==="vice_principal"?"Müdür yardımcısı":p.role==="school_counselor"?"Rehber öğretmen":p.branch+" öğretmeni"}`}>{p.full_name} · {p.branch}</option>)}</select></label>
   <label className="text-sm">Seçilen öğrencinin velisi<select className="w-full mt-1" value="" disabled={!availableParents.length} onChange={e=>{if(e.target.value)addName("involved",e.target.value);}}><option value="">{availableParents.length?"Veli seçip ekleyin":"Seçili öğrenciler için kayıtlı veli yok"}</option>{availableParents.map(p=><option key={p.id} value={`${p.name} — Öğrenci velisi`}>{p.label}</option>)}</select></label>
  </div>
  {doc.kind==="tutanak"&&doc.students.length>0&&<div className="grid gap-3 sm:grid-cols-2"><label className="text-sm">Öğrencinin imza görevi<select className="mt-1 w-full" value={studentRole} onChange={e=>setStudentRole(e.target.value)}>{["Şahit Öğrenci","Sınıf Başkanı","Öğrenci"].map(role=><option key={role}>{role}</option>)}</select></label><label className="text-sm">İmza bölümüne öğrenci ekle<select className="mt-1 w-full" value="" onChange={e=>{if(e.target.value)addName("signers",e.target.value);}}><option value="">Öğrenci seçin</option>{doc.students.map(s=><option key={s.id} value={`${studentName(s.name)} — ${studentRole}`}>{s.name}</option>)}</select></label></div>}
  {error&&<p className="text-sm" role="status">{error}</p>}
  <div className="flex flex-wrap gap-2"><input aria-label="Elle eklenecek kişi ve unvanı" className="flex-1" maxLength={200} value={manual} placeholder="Ad soyad — unvan / ilgisi" onChange={e=>setManual(e.target.value)}/><button className="ui-button ui-button-secondary" disabled={!manual.trim()} onClick={()=>{addName("involved",manual);setManual("");}}>İlgili kişi ekle</button>{doc.kind==="tutanak"&&<button className="ui-button ui-button-secondary" disabled={!manual.trim()} onClick={()=>{addName("signers",manual);setManual("");}}>İmza sahibi ekle</button>}</div>
  <label className="block text-sm">Metne eklenecek ilgili kişiler<textarea className="w-full mt-1" rows={3} value={doc.fields.involved||""} maxLength={8000} onChange={e=>onChange({...doc,fields:{...doc.fields,involved:e.target.value}})}/></label>
 </div>;
}
