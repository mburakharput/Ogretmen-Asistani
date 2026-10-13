"use client";
import Link from "next/link";
import {useState} from "react";
import useAccountExamStore from "./useAccountExamStore";
import {useAccountProfile} from "../components/AccountProfile";
import {school} from "../data/school";
import AccountSaveStatus from "./AccountSaveStatus";
import ReadingTextDetails from "./ReadingTextDetails";
import TextSkillQuestionGenerator from "./TextSkillQuestionGenerator";
import RegionalLegendQuestions from "./RegionalLegendQuestions";
import LocalAiNotice,{useLocalAiAvailable} from "./LocalAiNotice";
import {EditScope,requestEditExit,useBrowserExitWarning} from "./edit-exit-guard";
export default function ReadingQuestionPage({textId}:{textId:string}){
 const account=useAccountExamStore(),profile=useAccountProfile(),localAi=useLocalAiAvailable();
 const [busy,setBusy]=useState(false);
 useBrowserExitWarning();
 const passage=account.store.passages?.find(p=>p.id===textId),year=profile.academicYear||school.academicYear;
 return <EditScope scope="texts"><main className="mx-auto max-w-6xl space-y-5 p-4 sm:p-6">
  <Link href="/sinavlar/texts" className="inline-block rounded-xl border bg-white px-4 py-2 text-sm" onClick={event=>{if(busy||!requestEditExit("texts"))event.preventDefault();}}>← Metin havuzuna dön</Link>
  <header><h1 className="text-2xl font-bold">Metinden soru hazırla</h1><p className="mt-1 text-sm text-slate-600">Metne uygun alt bileşeni ve soru kurgusunu seç; hazırlanan taslağı kontrol ederek soru havuzuna ekle.</p></header>
  <AccountSaveStatus {...account}/>
  {!account.ready?<p>Kayıtlı metin açılıyor…</p>:!passage?<p role="alert">Bu metin havuzda bulunamadı. Metin havuzundan yeniden seç.</p>:<>
   <div className="grid items-start gap-5 lg:grid-cols-2"><section data-reading-genre={passage.genre} className="reading-theme rounded-2xl border bg-white p-5"><h2 className="reading-card-title text-xl font-bold">{passage.title}</h2><p className="mt-1 text-sm text-slate-600">{passage.grade}. sınıf · {passage.subtype}</p><div className="my-5 max-h-[32rem] overflow-y-auto whitespace-pre-wrap text-base leading-8">{passage.text}</div><ReadingTextDetails text={passage}/></section>
   <TextSkillQuestionGenerator key={passage.id+passage.text} bankMode passage={passage} year={year} store={account.store} disabled={account.locked||!account.ready} localAi={localAi} onPersist={account.persist} onBusyChange={setBusy}/></div>
   <RegionalLegendQuestions passage={passage} store={account.store} year={year} disabled={account.locked||busy||!account.ready} onPersist={account.persist}/>
   {!localAi&&<LocalAiNotice feature="Metinden soru hazırlama" local={localAi}/>}
  </>}
 </main></EditScope>;
}
