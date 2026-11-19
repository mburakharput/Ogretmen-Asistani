"use client";
import {useMemo,useState,useSyncExternalStore} from "react";
import Link from "../../../components/OriginLink";
import {useAccountProfile} from "../../../components/AccountProfile";
import ExamPrintFlow from "../../../sinavlar/ExamPrintFlow";
import {createListeningExam} from "../../listening-archive";
import {LISTENING_TRANSFER_KEY} from "../../listening-transfer";
import {LISTENING_PAPER_OPTIONS_KEY} from "../ListeningPaperStudio";
import {parseListeningPaperOptions,selectEligibleClasses} from "../paper-workspace";
import ListeningClassExports from "./ListeningClassExports";
import type {SchoolClass} from "../../../data/school";
import type {Student} from "../../../sinavlar/model";
import "../../../sinavlar/print.css";

const noSubscription=()=>()=>{};
const serverSnapshot=()=>"";
const readTransfer=()=>{try{return sessionStorage.getItem(LISTENING_TRANSFER_KEY)||"";}catch{return "";}};
const readOptions=()=>{try{return sessionStorage.getItem(LISTENING_PAPER_OPTIONS_KEY)||"";}catch{return "";}};
type Props={classes:SchoolClass[];students:Student[];defaultSchool:string;defaultYear:string;defaultClassId:string};
export default function ListeningFinalPreview({classes,students,defaultSchool,defaultYear,defaultClassId}:Props){
 const profile=useAccountProfile();
 const [activeId,setActiveId]=useState("");
 const transfer=useSyncExternalStore(noSubscription,readTransfer,serverSnapshot);
 const saved=useSyncExternalStore(noSubscription,readOptions,serverSnapshot);
 const result=useMemo(()=>{
  try{
   if(!transfer||!saved)throw Error("Ön izleme taslağı bulunamadı.");
   const options=parseListeningPaperOptions(saved);
   if(!options)throw Error("Kâğıt tercihleri geçerli değil.");
   const payload=JSON.parse(transfer) as {grade?:number};
   const suitable=classes.filter(c=>c.grade===payload.grade&&c.branch.toLocaleLowerCase("tr-TR")==="türkçe");
   const ids=selectEligibleClasses(options.classIds,suitable);
   if(ids.length!==options.classIds.length||!ids.length)throw Error("Seçilen sınıflar kaynak metnin sınıf düzeyiyle uyuşmuyor.");

   const entries=ids.map(id=>{
    const studentClass=suitable.find(c=>c.id===id)!;
    const exam=createListeningExam(transfer,{classId:studentClass.id,classGrade:studentClass.grade,classBranch:studentClass.branch,year:profile.academicYear||defaultYear,date:options.examDate,term:options.term,number:options.examNumber});
    return {id,name:studentClass.name,exam,students:students.filter(s=>s.class_id===id)};
   });
   return {options,entries,message:""};
  }catch(e){return {options:null,entries:[],message:e instanceof Error?e.message:"Ön izleme açılamadı."};}
 },[transfer,saved,classes,defaultClassId,defaultYear,profile.academicYear]);
 const {options,entries,message}=result;
 const active=entries.find(entry=>entry.id===activeId)||entries[0];
 const schoolName=profile.schoolName||defaultSchool;
 return <main className="mx-auto max-w-6xl space-y-4 p-5">
  <div className="print:hidden flex items-center justify-between"><Link href="/dinleme-sinavi/kagit" className="rounded border bg-white px-4 py-2">← Kâğıt tercihlerine dön</Link><strong>4. A4 sınav kâğıtları</strong></div>
  {message&&<p role="alert" className="rounded border border-amber-300 p-3">{message}</p>}
  {options&&entries.length>0&&<>
   <section className="print:hidden rounded-xl border bg-white p-4"><label className="block font-medium">Ön izlenecek sınıf <select className="mt-2 w-full rounded border p-2" value={active.id} onChange={e=>setActiveId(e.target.value)}>{entries.map(entry=><option value={entry.id} key={entry.id}>{entry.name}</option>)}</select></label><p className="mt-2 text-sm text-slate-600">{entries.length} sınıf seçildi. Seçili sınıfı aşağıda düzenleyebilir, her sınıfın PDF dosyasını ayrı ayrı veya hepsini ZIP olarak indirebilirsin.</p></section>
   <ListeningClassExports entries={entries} school={schoolName} options={options} emblem={profile.schoolEmblem||""}/>
   <ExamPrintFlow key={active.id} exam={active.exam} school={schoolName} className={active.name} students={active.students} listeningOptions={options}/>
  </>}
 </main>;
}
