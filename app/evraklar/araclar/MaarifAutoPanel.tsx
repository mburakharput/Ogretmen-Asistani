"use client";
import {useEffect,useEffectEvent,useRef,useState} from "react";
import {classes} from "../../data/school";
import usePreparationPreference from "../../sinavlar/usePreparationPreference";
import useSavedExams from "../../sinavlar/useSavedExams";
import {teachingKey,validClassTeachingRecords,type ClassTeachingRecords} from "../../sinavlar/teaching-outcomes-model";
import {validScope,yearKey,type PlanScope} from "../../planlama/plan-scope";
import {validAnnualPlanIndex,type AnnualPlanIndex} from "../../planlama/tum-yil/annual-panel-model";
import {officialGradeFiveOutcomes} from "../../sinavlar/meb-2026-official-catalog";
import curriculum from "../../sinavlar/meb-turkce-katalog.json";
import {assessmentOptions,autoFieldLabels,buildMaarifReport,hashText,lastWorkingDay,mergeAuto,methodOptions,monthNames,monthRange,monthScope,recommendMethodsAndAssessments,type AutoSelection} from "./maarif-auto-report";
import type {ToolDocument} from "./tool-model";
import {reportContent} from "./draft-guidance";

function parseSavedSel(text:string|undefined):AutoSelection|null{
 if(!text)return null;
 try{
  const v=JSON.parse(text);
  const arr=(x:unknown)=>Array.isArray(x)?x.filter((s):s is string=>typeof s==="string").slice(0,60):[];
  return {themes:arr(v.themes),outcomes:arr(v.outcomes),methods:arr(v.methods),assessments:arr(v.assessments)};
 }catch{return null;}
}

export default function MaarifAutoPanel({draft,update}:{draft:ToolDocument;update:(d:ToolDocument)=>void}){
 const grade=Number(draft.fields.grade)||classes.find(c=>c.id===draft.classId)?.grade||5;
 const foundMonthIndex=monthNames.indexOf(draft.fields.month)+1;
 const monthIndex=foundMonthIndex>=1?foundMonthIndex:(new Date().getMonth()+1);

 const archive=usePreparationPreference<AnnualPlanIndex>("annual-turkish-plans-v1");
 const plans=validAnnualPlanIndex(archive.value)?archive.value.plans.filter(p=>p.grade===grade&&yearKey(p.year)===yearKey(draft.year)):[];
 const planId=draft.fields.autoPlan!==undefined?draft.fields.autoPlan:(plans[0]?.fileId??"");

 const source=usePreparationPreference<PlanScope>(planId?"annual-plan-content-v1:"+planId:null);
 const plan=validScope(source.value)&&source.value.fileId===planId&&source.value.grade===grade?source.value:null;

 const recordsStore=usePreparationPreference<ClassTeachingRecords>(grade===5&&/^5-[a-d]$/.test(draft.classId)?teachingKey(draft.classId):null);
 const records=validClassTeachingRecords(recordsStore.value,draft.classId)?recordsStore.value.records:[];

 const {exams}=useSavedExams();
 const [blocked,setBlocked]=useState<string[]>([]);
 const [notice,setNotice]=useState("");

 const scope=monthScope(plan,draft.year,monthIndex);
 const outcomeList=grade===5?officialGradeFiveOutcomes:curriculum.outcomes.filter(o=>o.grade===grade);

 const range=monthRange(draft.year,monthIndex);
 const monthExams=exams.filter(e=>e.date>=range.start&&e.date<=range.end&&e.classId===draft.classId);
 const rec=recommendMethodsAndAssessments(scope.outcomes,scope.weeks,monthExams);

 const parsedSel=parseSavedSel(draft.fields.autoSel);
 const sel:AutoSelection=parsedSel??{
  themes:scope.themes.map(t=>t.id),
  outcomes:scope.outcomes,
  methods:rec.methods,
  assessments:rec.assessments,
 };

 function run(base:ToolDocument,selection:AutoSelection,force:string[]=[],targetPlanId=planId,fillEmptyOnly=false){
  const input={
   grade,
   classId:base.classId,
   className:classes.find(c=>c.id===base.classId)?.name??"",
   year:base.year,
   month:monthIndex,
   plan,
   outcomes:outcomeList,
   records,
   exams:exams.map(e=>({title:e.title,date:e.date,classId:e.classId})),
   selection
  };
  const result=buildMaarifReport(input);
  const generated=fillEmptyOnly?Object.fromEntries(Object.entries(result.fields).filter(([key])=>!reportContent(key,base.fields[key]||"").trim())):result.fields;
  const merged=mergeAuto(base.fields,generated,force);
  const sig={...merged.sig};
  const curRows=JSON.stringify(base.rows);
  const emptyRows=base.rows.every(r=>r.every(c=>!c.trim()));
  const rowsFree=!fillEmptyOnly&&(emptyRows||(base.fields.autoSig&&JSON.parse(base.fields.autoSig||"{}").rows===hashText(curRows))||force.includes("rows"));
  let rows=base.rows;
  if(rowsFree){
   rows=result.rows;
   sig.rows=hashText(JSON.stringify(rows));
  }else if(!fillEmptyOnly&&result.rows.length&&JSON.stringify(result.rows)!==curRows){
   merged.protectedKeys.push("rows");
  }
  const autoDate=lastWorkingDay(base.year,monthIndex);
  const dateFree=!fillEmptyOnly&&base.fields.dateManual!=="true";
  update({
   ...base,
   date:dateFree?autoDate:base.date,
   rows,
   fields:{
    ...merged.fields,
    grade:String(grade),
    month:monthNames[monthIndex-1],
    autoDate:dateFree?autoDate:(base.fields.autoDate||""),
    autoPlan:targetPlanId,
    autoSel:JSON.stringify(selection),
    autoSig:JSON.stringify(sig),
   }
  });
  setBlocked(merged.protectedKeys);
  setNotice([
   merged.replaced.length?`Güncellenen bölümler: ${merged.replaced.map(k=>autoFieldLabels[k]??k).join(", ")}.`:"Güncellenecek boş veya otomatik bölüm yok.",
   merged.protectedKeys.length?"Düzenlediğiniz bölümler korundu.":"",
   ...result.warnings,
   result.needsActual.length?`Gerçekleşme bilgisi gerekli: ${result.needsActual.join("; ")}.`:""
  ].filter(Boolean).join(" "));
 }

 const docIdRef=useRef<string|null>(null);
 const lastKeyRef=useRef<string|null>(null);

 const refreshSelection=useEffectEvent(()=>{
  const docId=draft.id;
  const currentKey=`${docId}:${draft.classId}:${draft.year}:${monthIndex}:${planId}`;

  if(!archive.ready || (planId&&!source.ready)){
   return;
  }

  if(planId&&!plan&&plans.some(p=>p.fileId===planId)){
   return;
  }

  const isNewDoc=docIdRef.current!==docId;
  const isKeyChanged=lastKeyRef.current!==currentKey;

  if(isNewDoc){
   docIdRef.current=docId;
   lastKeyRef.current=currentKey;

   const isNewBlank=!reportContent("themes",draft.fields.themes||"").trim()&&!reportContent("outcomes",draft.fields.outcomes||"").trim();
   if(plan||isNewBlank&&plans.length===0){
    queueMicrotask(()=>{
     run(draft,sel,[],planId,!isNewBlank);
    });
   }
   return;
  }

  if(isKeyChanged){
   lastKeyRef.current=currentKey;
   const newScope=monthScope(plan,draft.year,monthIndex);
   const newRange=monthRange(draft.year,monthIndex);
   const newMonthExams=exams.filter(e=>e.date>=newRange.start&&e.date<=newRange.end&&e.classId===draft.classId);
   const newRec=recommendMethodsAndAssessments(newScope.outcomes,newScope.weeks,newMonthExams);
   const nextSel:AutoSelection={
    themes:newScope.themes.map(t=>t.id),
    outcomes:newScope.outcomes,
    methods:newRec.methods,
    assessments:newRec.assessments,
   };
   queueMicrotask(()=>{
    run(draft,nextSel,[],planId);
   });
  }
 });
 useEffect(()=>{refreshSelection();},[draft.id,draft.classId,draft.year,monthIndex,planId,plan,plans.length,archive.ready,source.ready]);

 const toggle=(k:keyof AutoSelection,id:string)=>{
  const next={...sel,[k]:sel[k].includes(id)?sel[k].filter(x=>x!==id):[...sel[k],id]};
  run(draft,next);
 };
 const selectAllThemes=()=>run(draft,{...sel,themes:scope.themes.map(t=>t.id)});
 const clearThemes=()=>run(draft,{...sel,themes:[]});
 const selectAllOutcomes=()=>run(draft,{...sel,outcomes:[...scope.outcomes]});
 const clearOutcomes=()=>run(draft,{...sel,outcomes:[]});
 const selectRecMethods=()=>run(draft,{...sel,methods:rec.methods});
 const clearMethods=()=>run(draft,{...sel,methods:[]});
 const selectRecAssessments=()=>run(draft,{...sel,assessments:rec.assessments});
 const clearAssessments=()=>run(draft,{...sel,assessments:[]});

 const chip=(on:boolean)=>`rounded-full border px-3 py-1 text-sm ${on?"border-indigo-600 bg-indigo-600 text-white":"bg-white text-slate-700 hover:bg-slate-50"}`;
 const regen=(k:string)=>{
  if(!window.confirm(`"${k==="rows"?"Haftalık çizelge":autoFieldLabels[k]??k}" bölümündeki düzenlemeleriniz otomatik taslakla değiştirilecek. Devam edilsin mi?`))return;
  run(draft,sel,[k]);
 };

 return (
  <section className="rounded-xl border border-indigo-200 bg-indigo-50 p-4 space-y-4" aria-label="Maarif raporunu otomatik hazırla">
   <h3 className="font-bold">Sınıf, yıl ve aya göre otomatik hazırla</h3>
   <div className="grid gap-3 md:grid-cols-4">
    <label className="text-sm">Sınıf / şube<select className="mt-1 w-full" value={draft.classId} onChange={e=>{const c=classes.find(c=>c.id===e.target.value);if(c)update({...draft,classId:c.id,students:[],studentId:"",fields:{...draft.fields,grade:String(c.grade),autoPlan:""}});}}>{classes.map(c=><option key={c.id} value={c.id}>{c.name}</option>)}</select></label>
    <label className="text-sm">Öğretim yılı<input className="mt-1 w-full" value={draft.year} onChange={e=>update({...draft,year:e.target.value})}/></label>
    <label className="text-sm">Ay<select className="mt-1 w-full" value={monthIndex} onChange={e=>update({...draft,fields:{...draft.fields,month:monthNames[Number(e.target.value)-1]}})}>{monthNames.map((m,i)=><option key={m} value={i+1}>{m}</option>)}</select></label>
    <label className="text-sm">Yıllık plan<select className="mt-1 w-full" value={planId} onChange={e=>update({...draft,fields:{...draft.fields,autoPlan:e.target.value}})}><option value="">Plan seçin</option>{plans.map(p=><option key={p.fileId} value={p.fileId}>{p.title}</option>)}</select></label>
   </div>
   <p className="text-sm text-slate-600">Okul: {draft.school} · Öğretmen: {draft.teacher}. {planId&&!plan?"Plan içeriği okunuyor…":plan?`${monthNames[monthIndex-1]} ayında ${scope.weeks.length} plan haftası, ${scope.themes.length} tema, ${scope.outcomes.length} çıktı bulundu.`:plans.length?"Yıllık plan seçin.":"Bu sınıf ve yıl için kayıtlı yıllık plan yok; Planlama bölümünden ekleyin."}</p>
   <div className="flex flex-wrap items-center gap-3">
    <button className="ui-button ui-button-primary" type="button" onClick={()=>run(draft,sel)}>Seçimlerden raporu hazırla</button>
    <span className="text-xs text-slate-500">Seçimler raporu otomatik günceller; metinleri koruyup baştan oluşturmak için bu düğmeyi kullanabilirsiniz.</span>
   </div>
   {plan&&scope.themes.length>0&&<div>
    <div className="flex items-center justify-between">
     <p className="text-sm font-semibold">Temalar ({sel.themes.length}/{scope.themes.length})</p>
     <div className="flex gap-2 text-xs">
      <button type="button" className="text-indigo-600 hover:underline font-medium" onClick={selectAllThemes}>Tümünü seç</button>
      <span>·</span>
      <button type="button" className="text-indigo-600 hover:underline font-medium" onClick={clearThemes}>Seçimi temizle</button>
     </div>
    </div>
    <div className="flex flex-wrap gap-2 mt-1">{scope.themes.map(t=><button key={t.id} type="button" aria-pressed={sel.themes.includes(t.id)} className={chip(sel.themes.includes(t.id))} onClick={()=>toggle("themes",t.id)}>{t.title}{t.verified?"":" (doğrulanmadı)"}</button>)}</div>
   </div>}
   {plan&&scope.outcomes.length>0&&<div>
    <div className="flex items-center justify-between">
     <p className="text-sm font-semibold">Öğrenme çıktıları ({sel.outcomes.length}/{scope.outcomes.length})</p>
     <div className="flex gap-2 text-xs">
      <button type="button" className="text-indigo-600 hover:underline font-medium" onClick={selectAllOutcomes}>Tümünü seç</button>
      <span>·</span>
      <button type="button" className="text-indigo-600 hover:underline font-medium" onClick={clearOutcomes}>Seçimi temizle</button>
     </div>
    </div>
    <div className="flex flex-wrap gap-2 mt-1">{scope.outcomes.map(c=><button key={c} type="button" title={outcomeList.find(o=>o.code===c)?.title} aria-pressed={sel.outcomes.includes(c)} className={chip(sel.outcomes.includes(c))} onClick={()=>toggle("outcomes",c)}>{c}</button>)}</div>
   </div>}
   <div>
    <div className="flex items-center justify-between">
     <p className="text-sm font-semibold">Yöntem ve teknikler ({sel.methods.length}/{methodOptions.length})</p>
     <div className="flex gap-2 text-xs">
      <button type="button" className="text-indigo-600 hover:underline font-medium" onClick={selectRecMethods}>Önerilenleri seç</button>
      <span>·</span>
      <button type="button" className="text-indigo-600 hover:underline font-medium" onClick={clearMethods}>Seçimi temizle</button>
     </div>
    </div>
    <div className="flex flex-wrap gap-2 mt-1">{methodOptions.map(m=><button key={m.id} type="button" aria-pressed={sel.methods.includes(m.id)} className={chip(sel.methods.includes(m.id))} onClick={()=>toggle("methods",m.id)}>{m.label}</button>)}</div>
   </div>
   <div>
    <div className="flex items-center justify-between">
     <p className="text-sm font-semibold">Değerlendirme ({sel.assessments.length}/{assessmentOptions.length})</p>
     <div className="flex gap-2 text-xs">
      <button type="button" className="text-indigo-600 hover:underline font-medium" onClick={selectRecAssessments}>Önerilenleri seç</button>
      <span>·</span>
      <button type="button" className="text-indigo-600 hover:underline font-medium" onClick={clearAssessments}>Seçimi temizle</button>
     </div>
    </div>
    <div className="flex flex-wrap gap-2 mt-1">{assessmentOptions.map(a=><button key={a.id} type="button" aria-pressed={sel.assessments.includes(a.id)} className={chip(sel.assessments.includes(a.id))} onClick={()=>toggle("assessments",a.id)}>{a.label}</button>)}</div>
   </div>
   {notice&&<p role="status" className="text-sm text-indigo-800">{notice}</p>}
   {blocked.length>0&&<div className="text-sm"><p className="font-semibold">Elle düzenlendiği için korunan bölümler</p><div className="flex flex-wrap gap-2 mt-1">{blocked.map(k=><button key={k} className="ui-button ui-button-secondary" onClick={()=>regen(k)}>{k==="rows"?"Haftalık çizelge":autoFieldLabels[k]??k}: yeniden oluştur</button>)}</div></div>}
  </section>
 );
}
