"use client";
import {useState} from "react";
import type {Exam} from "./model";
import {examErrors,questionErrors} from "./model";
export default function SaveExamPreview({exam,disabled,onSave}:{exam:Exam;disabled:boolean;onSave:(exam:Exam)=>boolean}) {
  const [confirmed,setConfirmed]=useState(false);const [message,setMessage]=useState("");const [checking,setChecking]=useState(false);
  async function save(){
    if(disabled||!confirmed||checking)return;
    const candidate:Exam={...structuredClone(exam),title:exam.title.replace(/^\[TASLAK\]\s*/u,""),questions:exam.questions.map(question=>({...structuredClone(question),approved:true}))};
    const errors=[...examErrors(candidate.questions,candidate.scenario),...candidate.questions.flatMap((question,index)=>questionErrors(question).map(error=>`Soru ${index+1}: ${error}`))];
    if(errors.length){setMessage([...new Set(errors)].join(" "));return;}
    if(candidate.scenario.grade===5&&candidate.scenario.subject.trim()==="Türkçe"){
      setChecking(true);
      try{
        const response=await fetch("/api/sinav-hazirlik",{method:"POST",headers:{"Content-Type":"application/json"},signal:AbortSignal.timeout(20000),body:JSON.stringify({context:{classId:candidate.classId,year:candidate.year,term:Number(candidate.term),examNumber:Number(candidate.number),examDate:candidate.date,scenarioId:candidate.scenario.id},requirements:candidate.scenario.requirements})});
        const result=await response.json();if(!response.ok)throw Error(result.error);
      }catch(error){setMessage(error instanceof Error?error.message:"Kapsam doğrulanamadı; taslak korunuyor.");setChecking(false);return;}
      setChecking(false);
    }
    if(!onSave(candidate))setMessage("Sınav kaydedilemedi. Taslak korunuyor.");
  }
  return <section className="rounded-2xl border border-blue-200 bg-blue-50 p-5">
    <h2 className="font-bold">Bu sınav henüz programa kaydedilmedi</h2>
    <p className="mt-2 text-sm">PDF indirmek yalnızca kâğıdı bilgisayarına kaydeder. Puan girişi için sınavı aşağıdaki düğmeyle Sınavlarım listesine ekle.</p>
    <label className="mt-3 block text-sm"><input type="checkbox" disabled={disabled} checked={confirmed} onChange={e=>setConfirmed(e.target.checked)}/> Soruları, cevap anahtarlarını ve puanlama ölçütlerini kontrol ettim; bu sınav için onaylıyorum.</label>
    <button type="button" disabled={disabled||checking||!confirmed} onClick={()=>void save()} className="mt-3 rounded-xl bg-blue-600 px-5 py-3 font-bold text-white disabled:opacity-40">{checking?"Kapsam doğrulanıyor…":"Sınavı programa kaydet"}</button>
    {message&&<p role="status" className="mt-3 text-sm text-amber-900">{message}</p>}
  </section>;
}
