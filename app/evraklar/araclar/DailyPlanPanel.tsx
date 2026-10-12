"use client";
import {useEffect,useEffectEvent,useRef} from "react";
import {classes} from "../../data/school";
import usePreparationPreference from "../../sinavlar/usePreparationPreference";
import {validAnnualPlanIndex,type AnnualPlanIndex} from "../../planlama/tum-yil/annual-panel-model";
import {validScope,yearKey,type PlanScope} from "../../planlama/plan-scope";
import {applyDailyPlan,buildDailyPlan} from "./daily-auto-plan";
import type {ToolDocument} from "./tool-model";

export default function DailyPlanPanel({draft,update}:{draft:ToolDocument;update:(d:ToolDocument)=>void}){
 const index=usePreparationPreference<AnnualPlanIndex>("annual-turkish-plans-v1");
 const grade=classes.find(c=>c.id===draft.classId)?.grade;
 const plans=validAnnualPlanIndex(index.value)?index.value.plans.filter(p=>p.grade===grade&&yearKey(p.year)===yearKey(draft.year)):[];
 const planId=plans.some(p=>p.fileId===draft.fields.dailyPlan)?draft.fields.dailyPlan:plans[0]?.fileId||"";
 const source=usePreparationPreference<PlanScope>(planId?"annual-plan-content-v1:"+planId:null);
 const scope=validScope(source.value)&&source.value.fileId===planId&&source.value.grade===grade&&yearKey(source.value.year)===yearKey(draft.year)?source.value:null;
 const week=scope?.weeks.find(w=>w.id===draft.fields.dailyWeek)||scope?.weeks.find(w=>w.start<=draft.date&&w.end>=draft.date)||scope?.weeks[0];
 const last=useRef("");
 const apply=useEffectEvent(()=>{
  if(!scope||!week)return;
  const result=applyDailyPlan(draft,scope,week);
  if(JSON.stringify(result.document)!==JSON.stringify(draft))update(result.document);
 });
 const token=JSON.stringify([draft.id,draft.classId,draft.year,planId,week?.id,source.value,index.value]);
 useEffect(()=>{
  if(!index.ready||!source.ready||!scope||!week||last.current===token)return;
  last.current=token;apply();
 },[token,index.ready,source.ready,scope,week]);
 const warnings=scope&&week?buildDailyPlan(scope,week).warnings:[];
 const current=week?scope?.weeks.findIndex(w=>w.id===week.id)??-1:-1;
 return <section className="ui-panel space-y-4"><h2 className="text-lg font-bold">Yıllık plandan günlük plan hazırla</h2><p className="text-sm text-slate-600">Haftayı seçtiğinizde beş bölüm, öğrenme çıktıları, süreç bileşenleri ve ders akışı hazırlanır. Elle düzenlediğiniz alanlar korunur. Ders sonrası değerlendirmeyi uygulamanın ardından yazabilirsiniz.</p>
 <label className="block text-sm">Yıllık plan<select className="mt-1 w-full" value={planId} onChange={e=>update({...draft,fields:{...draft.fields,dailyPlan:e.target.value,dailyWeek:""}})}><option value="">Yıllık plan seçin</option>{plans.map(p=><option key={p.fileId} value={p.fileId}>{p.title}</option>)}</select></label>
 <label className="block text-sm">Hafta<select className="mt-1 w-full" disabled={!scope} value={week?.id||""} onChange={e=>update({...draft,fields:{...draft.fields,dailyWeek:e.target.value}})}>{!week&&<option value="">Hafta seçin</option>}{scope?.weeks.map(w=><option key={w.id} value={w.id}>{w.number}. hafta · {w.start}–{w.end} · {w.text}</option>)}</select></label>
 <div className="flex flex-wrap gap-2"><button className="ui-button ui-button-secondary" disabled={!scope||current<0||current>=scope.weeks.length-1} onClick={()=>{if(scope)update({...draft,id:crypto.randomUUID(),updatedAt:"",fields:{...draft.fields,dailyWeek:scope.weeks[current+1].id}});}}>Sonraki haftayı hazırla →</button><button className="ui-button ui-button-secondary" disabled={!scope||!week} onClick={()=>{if(!scope||!week||!window.confirm("Elle düzenlediğiniz plan alanları da seçilen haftaya göre yeniden hazırlansın mı?"))return;update(applyDailyPlan(draft,scope,week,true).document);}}>Planı yeniden hazırla</button></div>
 {(index.message||source.message)&&<p role="alert" className="text-sm text-amber-800">{index.message||source.message}</p>}{index.ready&&!plans.length&&<p className="text-sm">Bu sınıf ve eğitim öğretim yılına ait yıllık planı önce Yıllık planlar bölümünde kaydedin.</p>}{source.ready&&!scope&&<p role="alert" className="text-sm">Yıllık planın haftalık kapsamı henüz hazır değil. Yıllık planlar bölümünden kapsamını düzenleyin.</p>}{warnings.map(w=><p key={w} role="status" className="text-sm text-amber-800">{w}</p>)}
 </section>;
}

