"use client";
import {useEffect,useState} from "react";
import {useEditExitGuard} from "../sinavlar/edit-exit-guard";
import PageHeader from "../components/PageHeader";
import ReturnLink from "../components/ReturnLink";
import {classes,teacher} from "../data/school";
import {useAccountProfile} from "../components/AccountProfile";
import useClassData from "../siniflarim/[classId]/useClassData";
import useSavedExams from "../sinavlar/useSavedExams";
import usePreparationPreference from "../sinavlar/usePreparationPreference";
import {validAnnualPlanIndex,type AnnualPlanIndex} from "../planlama/tum-yil/annual-panel-model";
import {validScope,type PlanScope} from "../planlama/plan-scope";
import {criteriaFor,themeCodes,suggestLevel,validDevelopmentDraft,type DevelopmentDraft,type Level} from "./development-model";

export default function DevelopmentLevels({initialClassId=teacher.guidanceClassId}:{initialClassId?:string}){
 const profile=useAccountProfile();
 const [classId,setClassId]=useState(initialClassId);
 return <Workspace key={classId+profile.academicYear} classId={classId} onClass={setClassId}/>;
}
function Workspace({classId,onClass}:{classId:string;onClass:(s:string)=>void}){
 const [dirty,setDirty]=useState(false);
 const canChange=()=>!dirty||window.confirm("Kaydedilmemiş değerlendirmeler var. Kaydetmeden kapsam değiştirilsin mi?");
 const profile=useAccountProfile(),roster=useClassData(classId),examStore=useSavedExams();
 const index=usePreparationPreference<AnnualPlanIndex>("annual-turkish-plans-v1");
 const grade=classes.find(c=>c.id===classId)?.grade;
 const plans=validAnnualPlanIndex(index.value)?index.value.plans.filter(p=>p.grade===grade&&p.year.replace(/\D/g,"")===profile.academicYear.replace(/\D/g,"")):[];
 const [chosenPlan,setPlan]=useState(""),[chosenTheme,setTheme]=useState(""),[chosenStudent,setStudent]=useState("");
 const planId=chosenPlan||plans[0]?.fileId||"";
 const source=usePreparationPreference<PlanScope>(planId?"annual-plan-content-v1:"+planId:null);
 const plan=validScope(source.value)&&source.value.fileId===planId&&source.value.grade===grade?source.value:null;
 const theme=plan?.themes.find(t=>t.id===chosenTheme)??plan?.themes[0];
 const student=roster.students.find(s=>s.id===chosenStudent)??roster.students[0];
 const weeks=plan?.weeks.filter(w=>w.themeIds.includes(theme?.id??""))??[];
 const start=weeks.map(w=>w.start).sort()[0]??"",end=weeks.map(w=>w.end).sort().at(-1)??"";
 const preferenceKey=theme?`development-draft-v1:${profile.academicYear.replace(/\D/g,"")}:${classId}:${planId}:${encodeURIComponent(theme.id)}`:null;
 return <main className="mx-auto max-w-6xl space-y-5 p-5 md:p-8">
  <PageHeader title="Gelişim düzeyi değerlendirme taslağı" icon="guidance" description="Tema ve öğrenciye göre otomatik öneri al veya kendin değerlendir; e-Okul’a elle işle." actions={<ReturnLink fallbackHref="/e-okul" className="ui-button ui-button-secondary">← Geri</ReturnLink>}/>
  <section className="ui-panel space-y-3"><div className="flex flex-wrap gap-4">
   <label>Sınıf<select className="block" value={classId} onChange={e=>{if(canChange())onClass(e.target.value);}}>{classes.map(c=><option key={c.id} value={c.id}>{c.name}</option>)}</select></label>
   <label>Yıllık plan<select className="block" value={planId} onChange={e=>{if(canChange()){setPlan(e.target.value);setTheme("");}}}><option value="">Plan seçin</option>{plans.map(p=><option key={p.fileId} value={p.fileId}>{p.title}</option>)}</select></label>
   <label>Tema<select className="block" value={theme?.id??""} onChange={e=>{if(canChange())setTheme(e.target.value);}}>{plan?.themes.map(t=><option key={t.id} value={t.id}>{t.title}</option>)}</select></label>
   <label>Öğrenci<select className="block" value={student?.id??""} onChange={e=>setStudent(e.target.value)}>{roster.students.map(s=><option key={s.id} value={s.id}>{s.student_no} · {s.first_name} {s.last_name}</option>)}</select></label>
  </div><p>{profile.academicYear} · Tema tarih aralığı: {start||"Belirlenemedi"} – {end}</p>
  <p className="text-sm text-amber-800">Geçici taslak: önceki yıl görsellerindeki tam okunabilen seçenekler ve çıktılardan üretilen öğretmen ölçütleri kullanılır. Güncel e-Okul seçenekleri henüz doğrulanmadı.</p>
  {(roster.error||examStore.error||index.message||source.message)&&<p role="alert">{roster.error||examStore.error||index.message||source.message}</p>}
  {!plan&&<p>Önce Planlama bölümünde yıllık planın tema ve çıktı kapsamını hazırlayın.</p>}</section>
  {plan&&theme&&student&&<StudentDraft onDirty={setDirty} key={preferenceKey} preferenceKey={preferenceKey!} plan={plan} themeId={theme.id} themeTitle={theme.title} student={student} exams={examStore.exams} ready={examStore.ready&&!examStore.error&&!roster.loading} year={profile.academicYear} classId={classId} start={start} end={end}/>}
 </main>;
}
function StudentDraft({onDirty,preferenceKey,plan,themeId,themeTitle,student,exams,ready,year,classId,start,end}:{onDirty:(value:boolean)=>void;preferenceKey:string;plan:PlanScope;themeId:string;themeTitle:string;student:{id:string;student_no:string;first_name:string;last_name:string};exams:ReturnType<typeof useSavedExams>["exams"];ready:boolean;year:string;classId:string;start:string;end:string}){
 const saved=usePreparationPreference<DevelopmentDraft>(preferenceKey);
 const [local,setLocal]=useState<DevelopmentDraft|null>(null),[notice,setNotice]=useState("");
 useEffect(()=>{onDirty(local!==null);return()=>onDirty(false);},[local,onDirty]);
 const draft=local??(validDevelopmentDraft(saved.value)?saved.value:{version:1 as const,rows:{}});
 useEditExitGuard(local!==null,()=>setLocal(null),"development-levels");
 const criteria=criteriaFor(themeCodes(plan,themeId));
 const rowKey=(code:string)=>student.id+":"+code;
 const update=(code:string,patch:Partial<DevelopmentDraft["rows"][string]>)=>setLocal({...draft,rows:{...draft.rows,[rowKey(code)]:{...(draft.rows[rowKey(code)]??{level:null,note:""}),...patch}}});
 function generate(){const next={...draft,rows:{...draft.rows}};let count=0;for(const c of criteria){const s=suggestLevel(c,exams,student.id,classId,year,start,end);if(s.level!==null&&!next.rows[rowKey(c.code)]?.level){next.rows[rowKey(c.code)]={level:s.level,note:next.rows[rowKey(c.code)]?.note??""};count++;}}setLocal(next);setNotice(`${count} boş ölçüte öneri eklendi. Önceki seçimler korundu; kanıt bulunmayan veya gözlem gerektiren ölçütler boş bırakıldı.`);}
 function download(){const packet={version:1,kind:"development-reference",year,classId,className:classes.find(c=>c.id===classId)?.name,theme:themeTitle,start,end,student:{no:student.student_no,name:student.first_name+" "+student.last_name},generatedAt:new Date().toISOString(),criteria:criteria.map(c=>({...c,level:draft.rows[rowKey(c.code)]?.level??null,note:draft.rows[rowKey(c.code)]?.note??"",evidence:suggestLevel(c,exams,student.id,classId,year,start,end).reason+" "+suggestLevel(c,exams,student.id,classId,year,start,end).evidence.map(e=>`${e.title}: ${e.earned}/${e.maximum}`).join("; ")}))};const url=URL.createObjectURL(new Blob([JSON.stringify(packet,null,2)],{type:"application/json"}));const a=document.createElement("a");a.href=url;a.download=`gelisim-${classId}-${student.student_no}.json`;a.click();URL.revokeObjectURL(url);}
 return <section className="space-y-4"><div className="ui-panel space-y-3"><div className="flex flex-wrap gap-2">
  <button className="ui-button ui-button-primary" disabled={!ready||!saved.ready||!start||!end} onClick={generate}>Otomatik öner · boş ölçütleri doldur</button>
  <button className="ui-button ui-button-secondary" disabled={!saved.ready||saved.busy||!local} onClick={async()=>{if(await saved.save(draft)){setLocal(null);setNotice("Taslak hesabına kaydedildi.");}}}>Taslağı kaydet</button>
  <button className="ui-button ui-button-secondary" disabled={!saved.ready} onClick={download}>Eklenti için öğrencinin taslağını indir</button>
 </div><p className="text-sm">Kendin değerlendirmek için aşağıdaki seçeneklere tıkla. Seçimler öğretmen incelemesi bekleyen önerilerdir. Dinleme/konuşma toplam puanı tek tek çıktılara dağıtılmaz. {local?"Kaydedilmemiş değişiklikler var.":""}</p><p role="status">{notice||saved.message}</p></div>
 {criteria.length===0&&<p className="ui-panel">Bu temanın çıktı kodları katalogla eşleştirilemedi.</p>}
 {criteria.map(c=>{const suggestion=suggestLevel(c,exams,student.id,classId,year,start,end),row=draft.rows[rowKey(c.code)];return <article key={c.code} className="ui-panel space-y-3"><h2 className="font-bold">{c.code} · {c.title}</h2><p className="text-xs text-amber-800">{c.source==="previous-year"?"Önceki yıl görselinden · güncel doğrulama bekliyor":"Öğretmen taslağı · resmî seçenek metni değildir"}</p><details><summary>Süreç bileşenleri</summary>{c.components.map(text=><p key={text}>{text}</p>)}</details><p className="text-sm">{suggestion.reason} {suggestion.percent!==null?`Soru başarısı: %${Math.round(suggestion.percent)}`:""}</p><div className="grid gap-2 md:grid-cols-4">{c.options.map((text,i)=><button type="button" aria-pressed={row?.level===i+1} key={i} className={`rounded-xl border p-3 text-left text-sm ${row?.level===i+1?"border-indigo-600 bg-indigo-50":"border-slate-200 bg-white"}`} onClick={()=>update(c.code,{level:(i+1) as Level})}><strong>Düzey {i+1}</strong><p>{text}</p></button>)}</div><label className="block text-sm">Öğretmen gözlemi / gerekçe<textarea className="block w-full rounded border p-2" value={row?.note??""} maxLength={2000} onChange={e=>update(c.code,{note:e.target.value})}/></label><button className="ui-button ui-button-secondary" onClick={()=>update(c.code,{level:null})}>Seçimi temizle</button></article>;})}
 </section>;
}
