"use client";
import {useState} from "react";
import Link from "next/link";
import type {Question,Store} from "./model";
import {readingQuestionOptions} from "./reading-question-options";
import TextSkillQuestionGenerator from "./TextSkillQuestionGenerator";
import {useLocalAiAvailable} from "./LocalAiNotice";
import {controlledReadingExamples} from "./controlled-reading-examples";

export default function QuestionFromText({question,store,year,disabled,onPersist}:{question:Question;store:Store;year:string;disabled:boolean;onPersist:(store:Store)=>boolean}) {
  const [selected,setSelected]=useState("");
  const [busy,setBusy]=useState(false);
  const localAi=useLocalAiAvailable();
  const [notice,setNotice]=useState('');
  const examples=controlledReadingExamples(question.taskTemplateIds?.[0]||'');
  const missingExamples=examples.filter(example=>!store.passages?.some(saved=>saved.id===example.id));
  const texts=(store.passages||[]).filter(passage=>passage.grade===question.grade&&readingQuestionOptions(passage).some(option=>
    option.skill.outcomeCode===question.outcome&&question.skillIds?.includes(option.skill.id)&&question.taskTemplateIds?.includes(option.task.template.id)));
  const passage=texts.find(text=>text.id===selected);
  return <section className="space-y-3 rounded-xl border border-blue-200 bg-blue-50 p-4">
    <h3 className="font-bold">Seçilen kurgu için metinden soru oluştur</h3>
    {!!examples.length&&<div className="rounded-xl border bg-white p-3 text-sm"><p>Bu kurgu için üç uygun ve üç uygunsuz kontrol metni hazır. Uygunsuz metin seçilince sistem gerekçesiyle durmalıdır.</p><button type="button" className="ui-button ui-button-secondary mt-2" disabled={disabled||busy||!missingExamples.length} onClick={()=>{if(onPersist({...store,passages:[...(store.passages||[]),...missingExamples]}))setNotice('Kontrol örnekleri metin havuzuna eklendi. Kaynak metin listesinden seçebilirsiniz.');else setNotice('Örnekler kaydedilemedi; tekrar deneyiniz.');}}>{missingExamples.length?'Kontrol metinlerini havuza ekle':'Kontrol metinleri havuzda mevcut'}</button>{notice&&<p role="status" className="mt-2">{notice}</p>}</div>}
    <p className="text-sm">{question.outcome} · {question.name}. Metnin türüne ve kurgunun materyal koşullarına göre adaylar gösterilir. Hedef bilginin metinde bulunup bulunmadığı üretim sırasında denetlenir.</p>
    <label className="block text-sm">Kaynak metin<select className="mt-1 w-full rounded-xl border bg-white p-3" value={passage?.id||""} disabled={disabled||busy} onChange={event=>setSelected(event.target.value)}><option value="">Metin seç…</option>{texts.map(text=><option key={text.id} value={text.id}>{text.title} · {text.subtype||text.genre}</option>)}</select></label>
    {!texts.length&&<p role="status" className="text-sm">Bu kurgu için kayıtlı aday metin bulunamadı. <Link className="underline" href="/sinavlar/texts">Metin havuzuna metin ekle</Link> veya farklı bir kurgu seç.</p>}
    {passage&&<><details open className="rounded-xl border bg-white p-3"><summary className="font-semibold">{passage.title} · Metni incele</summary><p className="mt-3 whitespace-pre-wrap text-sm leading-7">{passage.text}</p><p className="mt-3 text-xs">Kaynak: {passage.source}</p></details><TextSkillQuestionGenerator key={passage.id} bankMode questionScope={question} passage={passage} year={year} store={store} disabled={disabled} localAi={localAi} onPersist={onPersist} onBusyChange={setBusy}/></>}
  </section>;
}
