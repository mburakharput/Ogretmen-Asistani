"use client";
import {useState} from 'react';
import regionalTexts from './regional-legend-texts.json';
import regionalSamples from './regional-legend-samples.json';
import mythologyTexts from './turkish-myth-texts.json';
import mythologySamples from './turkish-myth-samples.json';
import {questionTypeCatalog} from './outcome-skill-catalog';
import {readingPassage,type ReadingText} from './reading-bank';
import type {Question,Store} from './model';
const texts=[...regionalTexts,...mythologyTexts],samples=[...regionalSamples,...mythologySamples];

export default function RegionalLegendQuestions({passage,store,year,disabled,onPersist}:{passage:ReadingText;store:Store;year:string;disabled:boolean;onPersist:(store:Store)=>boolean}){
 const [notice,setNotice]=useState('');
 const original=texts.find(t=>t.id===passage.id);
 if(!original)return null;
 const rows=samples.filter(s=>s.readingTextId===passage.id);
 if(passage.text!==original.text)return <p className="rounded-xl bg-amber-50 p-3 text-sm">Metin düzenlendiği için hazır soru taslakları uygulanmadı. Yeni metne göre soruları yeniden inceleyiniz.</p>;
 const format=questionTypeCatalog.find(t=>t.id==='short-open')!;
 return <section className="space-y-3 rounded-xl border bg-white p-4"><h2 className="font-bold">Bu metin için hazırlanan soru örnekleri</h2><p className="text-sm">Soru, cevap ve puanlama öğretmen incelemesi bekleyen taslaklardır. Yerel öğrenme kaydında da onaysız tutulur.</p>{rows.map(sample=>{
 const id=sample.id+'-'+year.replace(/\D/g,'');const exists=store.questions.some(q=>q.id===id);
 return <details key={sample.id} className="rounded-xl border p-3"><summary className="cursor-pointer font-semibold">{sample.question}{exists?' · Havuzda':''}</summary><div className="mt-3 space-y-2 text-sm"><p>{sample.outcome} · {sample.componentId} · 10 puan</p><p><strong>Cevap:</strong> {sample.answer}</p><p><strong>Puanlama:</strong> {sample.criteria[0].criterion}: 10 puan. {sample.scoringNote}</p><p><strong>Metindeki dayanak:</strong> {sample.evidence}</p><button type="button" className="ui-button ui-button-secondary" disabled={disabled||exists} onClick={()=>{
 const question:Question={id,subject:'Türkçe',grade:5,program:year,outcome:sample.outcome,skillIds:['reviewed-reading-skill:'+sample.componentId],taskTemplateIds:[sample.taskId],questionType:format.id,expectedAnswerFormat:format.expectedAnswerFormat,name:original.title+' · Soru örneği',readingTextId:passage.id,text:sample.question,answer:sample.answer,rubric:sample.criteria[0].criterion+': 10 puan. '+sample.scoringNote,points:10,source:passage.source,approved:false,sharedPassage:readingPassage(passage,passage.id)};
 setNotice(onPersist({...store,questions:[...store.questions,question]})?'Soru, onay bekleyen taslak olarak havuza eklendi.':'Soru kaydedilemedi.');
 }}>{exists?'Taslak havuzda mevcut':'Onaysız taslağı soru havuzuna ekle'}</button></div></details>;
 })}{notice&&<p role="status" className="text-sm">{notice}</p>}</section>;
}
