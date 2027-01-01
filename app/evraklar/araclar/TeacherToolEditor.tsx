"use client";
import {useCallback,useEffect,useMemo,useRef,useState} from "react";
import OriginLink from "../../components/OriginLink";
import {useAccountProfile} from "../../components/AccountProfile";
import {downloadExcel,downloadWord} from "../../components/FormExports";
import usePreparationPreference from "../../sinavlar/usePreparationPreference";
import {requestEditExit,useEditExitGuard} from "../../sinavlar/edit-exit-guard";
import useClassData from "../../siniflarim/[classId]/useClassData";
import {classes} from "../../data/school";
import {officialGradeFiveOutcomes} from "../../sinavlar/meb-2026-official-catalog";
import curriculum from "../../sinavlar/meb-turkce-katalog.json";
import {validScope,type PlanScope} from "../../planlama/plan-scope";
import {fileChecklist,teacherTools} from "./tool-catalog";
import {newToolDocument,toolFieldLimit,rubricTotal,validToolArchive,validToolDocument,type ToolArchive,type ToolDocument} from "./tool-model";
import {minuteTemplates,petitionTemplates} from "./ready-texts";
import {getReadyFieldOptions,getReadySubOptions} from "./ready-reasons";
import {documentTemplate,missingDocumentDetails,refreshDocumentText,selectDocumentTemplate} from "./document-drafting";
import DocumentPeople,{useDocumentPeople} from "./DocumentPeople";
import PanoAutoDownload from "../../torenler/panolar/[dayId]/PanoAutoDownload";
import {occasionDraft,occasionDefaultDate} from "./occasion-drafts";
import {toolHtml} from "./tool-html";
import {preparedGuidance,reportContent} from "./draft-guidance";
import {validAnnualPlanIndex} from "../../planlama/tum-yil/annual-panel-model";
import BepWizard from "./BepWizard";
import DailyPlanPanel from "./DailyPlanPanel";
import MaarifAutoPanel from "./MaarifAutoPanel";
import {monthNames} from "./maarif-auto-report";
import {toolSteps} from "./tool-workflow";
import {getClubFilePreset} from "../../data/club-file-presets";
type AnnualArchive={version:1;plans:{fileId:string;title:string;grade:number;year:string}[]};
type ToolProps={kind:string;context?:string;contextTitle?:string;initialFields?:Record<string,string>;initialDocumentId?:string};
export default function TeacherToolEditor(props:ToolProps){
 if(props.kind==="bep")return <BepWizard/>;
 if(["pano","kutlama"].includes(props.kind)&&props.contextTitle)return <PreparedOccasion {...props}/>;
 return <EditableTool {...props}/>;
}
function PreparedOccasion(props:ToolProps){
 const profile=useAccountProfile();
 const directory=useDocumentPeople();
 const [editing,setEditing]=useState(false);
 const [details,setDetails]=useState(()=>({
  time:"",place:"",presenter1:"",presenter2:"",speaker:"",poemReader:"",coordinator:profile.teacherName,
  date:occasionDefaultDate(props.context||"",profile.academicYear),
  classId:classes[0].id,
 }));
 const [manualNames,setManualNames]=useState({presenter1:"",presenter2:"",speaker:"",poemReader:"",coordinator:profile.teacherName});
 const preview=useRef<HTMLIFrameElement>(null);
 const classData=useClassData(details.classId);

 // Merge manual overrides with details for draft generation
 const resolvedDetails={
  ...details,
  presenter1:details.presenter1||manualNames.presenter1,
  presenter2:details.presenter2||manualNames.presenter2,
  speaker:details.speaker||manualNames.speaker,
  poemReader:details.poemReader||manualNames.poemReader,
  coordinator:details.coordinator||manualNames.coordinator,
 };

 const base=newToolDocument(props.kind,profile,props.context,props.contextTitle);
 const prepared=occasionDraft(
  props.kind==="kutlama"?{...base,date:resolvedDetails.date}:base,
  props.contextTitle||"",resolvedDetails
 );
 const d=props.kind==="kutlama"
  ?{...prepared,date:resolvedDetails.date,fields:{...prepared.fields,...resolvedDetails}}
  :prepared;
 const html=toolHtml(d);

 const studentOptions=classData.students.map(s=>({id:s.id,label:`${s.student_no} · ${s.first_name} ${s.last_name}`}));

 function roleSelect(roleKey:keyof typeof manualNames,label:string){
  const val=details[roleKey];
  const man=manualNames[roleKey];
  return <div key={roleKey} className="flex flex-col gap-1">
   <label className="text-sm font-medium">{label}</label>
   <select className="mt-1 w-full" value={val} disabled={classData.loading}
    onChange={e=>setDetails({...details,[roleKey]:e.target.value})}>
    <option value="">— Öğrenciden seç —</option>
    {roleKey!=="coordinator"&&studentOptions.map(s=><option key={s.id} value={s.label}>{s.label}</option>)}
    {["coordinator","speaker"].includes(roleKey)&&<><option value={profile.teacherName}>{profile.teacherName} · Öğretmen</option>{directory.people.map(p=><option key={p.id} value={p.full_name}>{p.full_name} · {p.branch}</option>)}</>}
   </select>
   <input className="mt-1 w-full text-sm" placeholder="veya adı elle yaz" maxLength={100}
    value={val?"":(man||"")}
    disabled={!!val}
    onChange={e=>setManualNames({...manualNames,[roleKey]:e.target.value})}/>
  </div>;
 }

 if(editing)return <><button className="ui-button ui-button-secondary" onClick={()=>{if(requestEditExit(`teacher-tool:teacher-tool-v1:${props.kind}:${props.context}`))setEditing(false);}}>← Hazır içeriğe dön</button><EditableTool {...props} initialFields={props.kind==="kutlama"?resolvedDetails:undefined}/></>;

 return <section className="ui-panel space-y-4">
  {props.kind==="pano"&&<PanoAutoDownload dayId={props.context||""} dayTitle={props.contextTitle||d.title} panoDocument={d}/>}
  <h2 className="text-xl font-bold">{props.kind==="pano"?"Hazır pano seti":"Hazır program metinleri"}</h2>
  <p className="text-sm text-slate-600">{props.kind==="pano"
   ?"Başlık, slogan, şiir ve öğrenci etkinliği hazır. Seçilen bilgiler pano içeriğine otomatik işlenir."
   :"Sunucu metinleri, konuşma, şiir ve program akışı hazır. Seçilen bilgiler bütün ilgili yerlere otomatik işlenir."}</p>

  {/* Bilgi paneli */}
  <div className="rounded-2xl border border-indigo-100 bg-indigo-50/60 p-5 space-y-4">
   <h3 className="font-semibold text-indigo-900">Program bilgileri</h3>
   <p className="text-xs text-slate-500">Okul ve öğretmen bilgileri profilden gelir. Sınıf seçince öğrenciler listelenir; bulunamayan kişiyi elle ekleyebilirsiniz.</p>
   <div className="grid gap-3 sm:grid-cols-2 md:grid-cols-3">
    <div className="flex flex-col gap-1">
     <span className="text-sm font-medium">Okul</span>
     <span className="rounded-lg border bg-white px-3 py-2 text-sm text-slate-700">{profile.schoolName}</span>
    </div>
    <div className="flex flex-col gap-1">
     <span className="text-sm font-medium">Eğitim yılı</span>
     <span className="rounded-lg border bg-white px-3 py-2 text-sm text-slate-700">{profile.academicYear}</span>
    </div>
    <div className="flex flex-col gap-1">
     <span className="text-sm font-medium">Öğretmen</span>
     <span className="rounded-lg border bg-white px-3 py-2 text-sm text-slate-700">{profile.teacherName}</span>
    </div>
    {props.kind==="kutlama"&&<>
     <label className="flex flex-col gap-1 text-sm font-medium">Tarih
      <input className="mt-1 w-full" type="date" value={details.date} onChange={e=>setDetails({...details,date:e.target.value})}/>
     </label>
     <label className="flex flex-col gap-1 text-sm font-medium">Başlama saati
      <input className="mt-1 w-full" type="time" value={details.time} onChange={e=>setDetails({...details,time:e.target.value})}/>
     </label>
     <label className="flex flex-col gap-1 text-sm font-medium col-span-full sm:col-span-1">Program yeri
      <input className="mt-1 w-full" maxLength={200} value={details.place} onChange={e=>setDetails({...details,place:e.target.value})}/>
     </label>
    </>}
   </div>
   {props.kind==="kutlama"&&<>
    <h4 className="font-semibold text-indigo-800 mt-2">Görev dağılımı</h4>
    <p className="text-xs text-slate-500">Listeden öğrenci seç veya adı elle yaz. Seçilen kişiler program metnindeki tüm ilgili yerlere ve görev çizelgesine otomatik işlenir.</p>
     <label className="flex flex-col gap-1 text-sm font-medium">Görevli öğrencilerin sınıfı
      <select className="mt-1 w-full" value={details.classId}
       onChange={e=>setDetails({...details,classId:e.target.value})}>
       {classes.map(c=><option key={c.id} value={c.id}>{c.name}</option>)}
      </select>
     </label>
    <div className="grid gap-3 sm:grid-cols-2 md:grid-cols-3">
     {roleSelect("presenter1","1. sunucu")}
     {roleSelect("presenter2","2. sunucu")}
     {roleSelect("speaker","Konuşmacı")}
     {roleSelect("poemReader","Şiir okuyan")}
     {roleSelect("coordinator","Görevli öğretmen")}
    </div>
   </>}
  </div>

  <div className="flex flex-wrap gap-2">
   <button className="ui-button ui-button-primary" onClick={()=>downloadWord(html,d.title+".docx")}>Word indir</button>
   <button className="ui-button ui-button-secondary" onClick={()=>{preview.current?.contentWindow?.focus();preview.current?.contentWindow?.print();}}>PDF / Yazdır</button>
   <button className="ui-button ui-button-secondary" onClick={()=>setEditing(true)}>{props.kind==="pano"?"İçeriği isteğe göre düzenle":"Görevleri ve programı düzenle"}</button>
   {props.kind==="pano"&&<a className="ui-button ui-button-secondary" href={`/torenler/kutlama-ve-torenler/${props.context}`}>Bu günün tören programı →</a>}
   {props.kind==="kutlama"&&<a className="ui-button ui-button-secondary" href={`/torenler/panolar/${props.context}`}>Bu günün pano seti →</a>}
  </div>
  <iframe ref={preview} sandbox="allow-same-origin allow-modals" title="Hazır içerik önizlemesi" srcDoc={html} className="w-full h-[650px] rounded-xl border bg-white"/>
 </section>;
}
function EditableTool({kind,context="",contextTitle="",initialFields,initialDocumentId}:ToolProps){
 const def=teacherTools[kind],profile=useAccountProfile(),key=`teacher-tool-v1:${kind}${context?":"+context:""}`;
 const targetId=initialDocumentId||(typeof window!=="undefined"?new URLSearchParams(window.location.search).get("id")||undefined:undefined);
 const activeInitialId=useRef<string|undefined>(targetId);
 const account=usePreparationPreference<ToolArchive>(key),[draft,setDraft]=useState<ToolDocument|null>(null),[saved,setSaved]=useState(""),[step,setStep]=useState(0),[detailPage,setDetailPage]=useState<"reasons"|"body">("reasons"),[notice,setNotice]=useState(""),[template,setTemplate]=useState(""),[query,setQuery]=useState(""),[outputCode,setOutputCode]=useState(""),[component,setComponent]=useState(""),[planId,setPlanId]=useState(""),[weekId,setWeekId]=useState("");
 const preview=useRef<HTMLIFrameElement>(null),draftRef=useRef(draft),archive=useMemo(()=>validToolArchive(account.value,kind)?account.value.documents:[],[account.value,kind]),invalid=account.ready&&account.value!==null&&!validToolArchive(account.value,kind);
 useEffect(()=>{draftRef.current=draft;},[draft]);
 const classData=useClassData(draft?.classId||classes[0].id),annual=usePreparationPreference<AnnualArchive>(["gunluk","haftalik"].includes(kind)?"annual-turkish-plans-v1":null),scopeAccount=usePreparationPreference<PlanScope>(planId?"annual-plan-content-v1:"+planId:null);
 const scope=validScope(scopeAccount.value)&&scopeAccount.value.fileId===planId?scopeAccount.value:null;
 const annualPlans=validAnnualPlanIndex(annual.value)?annual.value.plans.filter(p=>p.grade===classes.find(c=>c.id===draft?.classId)?.grade&&p.year.replace(/[–—]/g,"-")===draft?.year.replace(/[–—]/g,"-")):[];
 const scopeName="teacher-tool:"+key,dirty=!!draft&&JSON.stringify(draft)!==saved;
 useEditExitGuard(dirty,()=>{setDraft(null);setSaved("");},scopeName);
 const html=useMemo(()=>draft?toolHtml(draft):"",[draft]);
 const create=useCallback(()=>{let next=newToolDocument(kind,profile,context,contextTitle||undefined);if(kind==="kulup"&&context){const preset=getClubFilePreset(context,contextTitle);if(preset)next={...next,fields:{...next.fields,...preset.fields},rows:preset.rows};}if(contextTitle&&["pano","kutlama"].includes(kind))next=occasionDraft(initialFields?.date?{...next,date:initialFields.date}:next,contextTitle,initialFields);if(initialFields)next={...next,date:initialFields.date||next.date,classId:initialFields.classId||next.classId,fields:{...next.fields,...initialFields}};return next;},[kind,profile,context,contextTitle,initialFields]);
 useEffect(()=>{let cancelled=false;if(account.ready&&!invalid&&!draft){const match=targetId?archive.find(d=>d.id===targetId):undefined;const initial=match||archive[0]||create();queueMicrotask(()=>{if(cancelled)return;setDraft(initial);setSaved(JSON.stringify(initial));activeInitialId.current=initial.id;});}return()=>{cancelled=true;};},[account.ready,invalid,draft,archive,create,targetId]);
 useEffect(()=>{if(account.ready&&!invalid&&targetId&&targetId!==activeInitialId.current){activeInitialId.current=targetId;const match=archive.find(d=>d.id===targetId);if(match&&(!draft||draft.id!==match.id)){if(!dirty||requestEditExit(scopeName)){queueMicrotask(()=>{setDraft(structuredClone(match));setSaved(JSON.stringify(match));setStep(0);setTemplate("");setPlanId("");setWeekId("");});}}}} ,[account.ready,invalid,targetId,archive,draft,dirty,scopeName]);
 function update(next:ToolDocument){const resolved=refreshDocumentText(next);draftRef.current=resolved;setDraft(resolved);setNotice("");}
 function field(k:string,v:string){if(draft)update({...draft,fields:{...draft.fields,[k]:v.slice(0,toolFieldLimit(kind,k))}});}
 function change(next:ToolDocument){if(!requestEditExit(scopeName))return;setDraft(next);setSaved(JSON.stringify(next));setStep(0);setTemplate("");setPlanId("");setWeekId("");}
 async function save(){if(!draft||invalid||account.busy)return;const remote=archive.find(d=>d.id===draft.id);if(remote&&saved&&dirty&&JSON.stringify(remote)!==saved){setNotice("Bu kayıt başka bir pencerede değişti. Değişikliklerini çıktı olarak koruyup kayıtlı taslağı yeniden aç; güncel kaydın üzerine yazılmadı.");return;}const captured=JSON.stringify(draft),next={...draft,updatedAt:new Date().toISOString()},payload:ToolArchive={version:1,documents:[next,...archive.filter(d=>d.id!==next.id)]};if(!validToolArchive(payload,kind)){setNotice("Kayıt sınırı aşıldı veya alanlar geçersiz. En fazla 20 taslak, 100 tablo satırı ve 200 öğrenci kaydedilebilir. Ölçüt ve puanları da kontrol edin.");return;}if(await account.save(payload)){if(JSON.stringify(draftRef.current)===captured)setDraft(next);setSaved(JSON.stringify(next));}}
 function selectStudent(id:string){if(!draft)return;const s=classData.students.find(s=>s.id===id);if(!s)return;const row={id:s.id,no:s.student_no,name:`${s.first_name} ${s.last_name}`,scores:def.rubric?draft.rows.map(()=>null):[],note:""};update({...draft,studentId:id,students:[row]});}
 function addStudents(ids:string[]){if(!draft)return;const old=new Map(draft.students.map(s=>[s.id,s]));const selected=classData.students.filter(s=>ids.includes(s.id)).map(s=>old.get(s.id)||{id:s.id,no:s.student_no,name:`${s.first_name} ${s.last_name}`,scores:def.rubric?draft.rows.map(()=>null):[],note:""});update({...draft,students:selected});}
 const templates=kind==="dilekce"?petitionTemplates:kind==="tutanak"?minuteTemplates:[],selectedTemplate=draft?documentTemplate(draft)||templates.find(t=>t.id===template):undefined,outcomes=curriculum.outcomes.filter(o=>o.grade===(Number(draft?.fields.grade)||classes.find(c=>c.id===draft?.classId)?.grade)),official=officialGradeFiveOutcomes.find(o=>o.code===outputCode);
 const steps=toolSteps(kind),stepIndex=steps.findIndex(s=>s.id===step);
 const missing=draft?missingDocumentDetails(draft):[];
 const complete=draft&&validToolDocument(draft,kind),exportReady=missing.length===0&&!!complete&&(!def.singleStudent||!!draft?.studentId)&&(kind!=="dilekce"||!!draft?.fields.body.trim())&&(kind!=="tutanak"||!!draft?.fields.body.trim());
 return <div className="space-y-5">
  <section className="ui-panel space-y-4" aria-label="Taslak kayıtları"><div className="grid gap-3 sm:grid-cols-[auto_minmax(0,1fr)] sm:items-end lg:grid-cols-[auto_minmax(0,1fr)_auto]"><button className="ui-button ui-button-secondary h-11 self-end whitespace-nowrap" disabled={!account.ready||invalid||account.busy} onClick={()=>change(create())}>Yeni taslak</button><label className="min-w-0 text-sm font-medium text-slate-700">Kayıtlı taslaklar<select className="mt-2 block h-11 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 text-sm font-normal text-slate-700" disabled={!account.ready||invalid||account.busy||!archive.length} value={archive.some(d=>d.id===draft?.id)?draft?.id:""} onChange={e=>{const d=archive.find(d=>d.id===e.target.value);if(d)change(structuredClone(d));}}><option value="">{!account.ready?"Kayıtlar yükleniyor…":archive.length?"Kayıtlı bir taslak seçin":"Henüz kayıtlı taslak yok"}</option>{archive.map(d=><option key={d.id} value={d.id}>{d.title} · {d.date} · {d.classId.toUpperCase()}</option>)}</select></label><button className="ui-button ui-button-primary h-11 self-end whitespace-nowrap sm:col-span-2 lg:col-span-1" disabled={!complete||!account.ready||invalid||account.busy||(!dirty&&archive.some(d=>d.id===draft?.id))} onClick={()=>void save()}>{account.busy?"Kaydediliyor…":"Taslağı kaydet"}</button></div><p role="status" className="rounded-xl bg-slate-50 px-3 py-2 text-sm text-slate-600">{invalid?"Kayıtlı veri bu sürümde okunamadı. Mevcut kayıt değiştirilmedi.":notice||account.message||(!account.ready?"Kayıtlar okunuyor…":dirty?"Kaydedilmemiş değişiklikler var.":archive.some(d=>d.id===draft?.id)?"Kayıtlı taslak açık.":"Yeni taslak hazır; bilgileri tamamlayabilirsiniz.")}</p></section>
  <nav className="ui-panel flex flex-wrap gap-2" aria-label="Belge hazırlama adımları">{steps.map((s,i)=><button key={s.id} className={`ui-button ${step===s.id?"ui-button-primary":"ui-button-secondary"}`} onClick={()=>setStep(s.id)}>{i+1}. {s.label}</button>)}<div className="flex flex-wrap items-center gap-2"><button className="ui-button ui-button-secondary" disabled={stepIndex===0} onClick={()=>setStep(steps[stepIndex-1].id)}>← Geri</button><button className="ui-button ui-button-primary" disabled={stepIndex===steps.length-1} onClick={()=>setStep(steps[stepIndex+1].id)}>İleri →</button><span className="text-sm">{stepIndex+1} / {steps.length}</span></div></nav>
  {draft&&<>
   {kind==="pano"&&<PanoAutoDownload dayId={context} dayTitle={contextTitle||draft.title} panoDocument={draft}/>}
   {kind==="maarif-aylik"&&step===0&&<section className="ui-panel grid gap-4 sm:grid-cols-2"><label className="text-sm">Öğretmenin unvanı<input className="mt-2 w-full" maxLength={200} value={draft.fields.teacherTitle??"Türkçe Öğretmeni"} onChange={e=>field("teacherTitle",e.target.value)}/></label><label className="text-sm">Okul müdürünün adı soyadı<input className="mt-2 w-full" maxLength={200} value={draft.fields.principalName||""} onChange={e=>field("principalName",e.target.value)}/></label></section>}
   {kind==="gunluk"&&<div hidden={step!==0}><DailyPlanPanel draft={draft} update={update}/></div>}
   {kind==="maarif-aylik"&&<div hidden={step!==0}><MaarifAutoPanel draft={draft} update={update}/></div>}
   {step===0&&<section className="ui-panel space-y-5"><div className="flex flex-wrap items-start justify-between gap-4"><div className="min-w-0 flex-1"><h2 className="text-lg font-bold">{draft.title}</h2><p className="mt-1 text-sm text-slate-500">{draft.school} · {draft.teacher}</p><details className="mt-2"><summary className="inline-flex cursor-pointer items-center gap-1 text-sm font-medium text-indigo-700">Kayıtlı bilgileri düzenle</summary><div className="mt-3 grid gap-3 rounded-xl bg-slate-50 p-3 sm:grid-cols-2">{([['title','Belge adı'],['school','Okul'],['teacher','Hazırlayan öğretmen'],['year','Eğitim öğretim yılı']] as const).map(([k,label])=><label key={k} className="text-sm">{label}<input className="mt-1 w-full rounded-lg border border-slate-200 bg-white p-2" type="text" maxLength={200} value={draft[k]} onChange={e=>update({...draft,[k]:e.target.value})}/></label>)}</div></details></div><label className="w-44 text-sm">Tarih<input className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 p-2" type="date" value={draft.date} onChange={e=>update({...draft,date:e.target.value,...(kind==="maarif-aylik"?{fields:{...draft.fields,dateManual:"true"}}:kind==="gunluk"?{fields:{...draft.fields,dailyDateManual:"true"}}:{})})}/></label></div><div className="grid gap-3 sm:grid-cols-2">{!["kutlama","pano","dilekce","tutanak"].includes(kind)&&<label className="text-sm">{kind==="gunluk"?"Sınıf düzeyi":"Sınıf"}<select className="mt-1 w-full" value={kind==="gunluk"?String(classes.find(c=>c.id===draft.classId)?.grade||5):draft.classId} onChange={e=>{if(draft.students.length&&!window.confirm("Sınıf değişince bu taslağın öğrenci seçimi ve puanları temizlenecek. Devam edilsin mi?"))return;const classId=kind==="gunluk"?classes.find(c=>c.grade===Number(e.target.value))?.id||draft.classId:e.target.value;const c=classes.find(c=>c.id===classId);update({...draft,classId,studentId:"",students:[],fields:["dilekce","tutanak"].includes(kind)?{...draft.fields,involved:""}:kind==="maarif-aylik"&&c?{...draft.fields,grade:String(c.grade),autoPlan:""}:draft.fields});setPlanId("");setWeekId("");}}>{kind==="gunluk"?[5,6,7,8].map(g=><option key={g} value={g}>{g}. sınıf</option>):classes.map(c=><option key={c.id} value={c.id}>{c.name}</option>)}</select></label>}</div>

    {templates.length>0&&<div className="space-y-3"><h3 className="font-bold">Hazır {kind==="dilekce"?"dilekçe":"tutanak"} türleri</h3><input aria-label="Hazır metin ara" className="w-full" placeholder="Hazır tür ara…" value={query} onChange={e=>setQuery(e.target.value)}/>{[...new Set(templates.map(t=>t.group))].map(group=><details key={group} open><summary className="font-semibold p-2">{group}</summary><div className="grid gap-2 md:grid-cols-3">{templates.filter(t=>t.group===group&&t.title.toLocaleLowerCase("tr-TR").includes(query.toLocaleLowerCase("tr-TR"))).map(t=><button key={t.id} className={`rounded-xl border p-3 text-left text-sm ${(draft.fields.templateId||template)===t.id?"border-indigo-500 bg-indigo-50":"bg-white"}`} onClick={()=>{if(draft.fields.templateId===t.id){setStep(1);return;}if((draft.fields.body||draft.students.length)&&!window.confirm("Belge türü değişince mevcut metin, türe özel ayrıntılar ve öğrenci seçimi temizlenecek. Devam edilsin mi?"))return;setTemplate(t.id);update(selectDocumentTemplate(draft,t));setStep(1);}}>{t.title}</button>)}</div></details>)}</div>}
    {kind==="kulup"&&context&&getClubFilePreset(context,contextTitle)&&<div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-sm"><span className="text-emerald-900">Bu kulüp için <strong>Türkiye Yüzyılı Maarif Modeli</strong> amaç, görev, karar ve 8 aylık etkinlik takvimi hazır.</span><button type="button" className="ui-button ui-button-secondary" onClick={()=>{const preset=getClubFilePreset(context,contextTitle);if(!preset)return;if((draft.fields.purpose?.trim()||draft.rows.some(r=>r[1]?.trim()))&&!window.confirm("Mevcut kulüp dosyası içeriği güncel Maarif kulüp şablonuyla değiştirilsin mi?"))return;update({...draft,fields:{...draft.fields,...preset.fields},rows:preset.rows});setNotice("Güncel Maarif kulüp dosyası içeriği ve etkinlik takvimi yüklendi.");}}>Maarif kulüp içeriğini yükle</button></div>}
    {def.singleStudent&&<label className="block text-sm">Öğrenci<select className="mt-1 w-full" disabled={classData.loading} value={draft.studentId} onChange={e=>selectStudent(e.target.value)}><option value="">Öğrenci seçin</option>{classData.students.map(s=><option key={s.id} value={s.id}>{s.student_no} · {s.first_name} {s.last_name}</option>)}</select>{classData.error&&<span role="alert">{classData.error}</span>}</label>}
   </section>}
   {step===1&&<section className="ui-panel space-y-5"><div className="flex flex-wrap items-center justify-between gap-2"><h2 className="text-lg font-bold">{selectedTemplate?.title||"Belgeye özel ayrıntılar"}</h2>{["dilekce","tutanak"].includes(kind)&&selectedTemplate&&<div className="flex flex-wrap gap-2"><button type="button" className={`ui-button ${detailPage==="reasons"?"ui-button-primary":"ui-button-secondary"}`} onClick={()=>setDetailPage("reasons")}>1. Hazır konu seç</button><button type="button" className={`ui-button ${detailPage==="body"?"ui-button-primary":"ui-button-secondary"}`} onClick={()=>setDetailPage("body")}>2. Metin ve önizleme</button></div>}</div>{!["dilekce","tutanak","maarif-aylik","kutlama","pano","gunluk"].includes(kind)&&<button className="ui-button ui-button-secondary" onClick={()=>update(preparedGuidance(draft))}>Boş alanlara ayrıntılı hazırlama taslağı ekle</button>}{kind!=="maarif-aylik"&&kind!=="kutlama"&&kind!=="gunluk"&&<p className="text-sm text-slate-500">Seçtiğin bilgiler kaybolmadan Geri / İleri ile adımlar arasında gezebilirsin.</p>}
    {selectedTemplate&&(!["dilekce","tutanak"].includes(kind)||detailPage==="reasons")&&<div className="rounded-xl bg-indigo-50 p-4 space-y-4">{selectedTemplate.fields.map(f=>{const readyOptions=[...new Set([...(f.suggestions||[]),...getReadyFieldOptions(kind,selectedTemplate.id,f.key)])];const currentVal=draft.fields[f.key]||"";const subOptions=getReadySubOptions(currentVal);return <div className="space-y-1.5" key={f.key}><label className="block text-sm"><span className="font-semibold text-slate-800">{f.label}{f.required!==false&&" *"}</span>{readyOptions.length>0&&<select aria-label={`${f.label} hazır seçenekleri`} className="mt-1.5 block w-full rounded-xl border border-indigo-200 bg-white px-3 py-2 text-sm text-slate-800" value={readyOptions.includes(currentVal)?currentVal:""} onChange={e=>{if(e.target.value)field(f.key,e.target.value);}}><option value="">— Hazır konu seç (yazmadan doldur) —</option>{readyOptions.map(value=><option key={value} value={value}>{value}</option>)}</select>}</label>{subOptions.length>0&&<label className="block text-xs font-semibold text-indigo-800">Bu konuyu daha da özelleştir (alt konu)<select aria-label={`${f.label} alt konu seçenekleri`} className="mt-1 block w-full rounded-xl border border-indigo-300 bg-white px-3 py-2 text-sm font-normal text-slate-800" value="" onChange={e=>{if(e.target.value)field(f.key,e.target.value);}}><option value="">— Alt konu / ayrıntı seç —</option>{subOptions.map(sub=><option key={sub} value={sub}>{sub}</option>)}</select></label>}<textarea aria-label={f.label} className="w-full" rows={2} maxLength={8000} placeholder={f.placeholder||f.label} value={currentVal} onChange={e=>field(f.key,e.target.value)}/></div>;})}<p className="text-sm text-slate-600">Seçtiğin hazır ifade Türkçe kurallarına uygun biçimde doğrudan metne oturur.</p><div className="flex flex-wrap items-center gap-2"><button type="button" className="ui-button ui-button-secondary" onClick={()=>{if(draft.fields.body&&draft.fields.body!==draft.fields.generatedBody&&!window.confirm("Elle düzenlediğiniz metin bilgilerden yeniden oluşturulsun mu?"))return;update(refreshDocumentText(draft,true));}}>Bilgilerden metni yeniden oluştur</button>{["dilekce","tutanak"].includes(kind)&&<button type="button" className="ui-button ui-button-primary" onClick={()=>setDetailPage("body")}>İleri: Metni düzenle ve önizle →</button>}</div>{missingDocumentDetails(draft).length>0&&<p className="text-sm text-amber-800">Tamamlanacak alanlar: {missingDocumentDetails(draft).join(", ")}</p>}</div>}
    {kind==="tutanak"&&(!selectedTemplate||detailPage==="reasons")&&<DocumentPeople doc={draft} onChange={update}/>}
    {["dilekce","tutanak"].includes(kind)&&selectedTemplate&&detailPage==="body"&&<div className="flex flex-wrap items-center gap-2"><button type="button" className="ui-button ui-button-secondary" onClick={()=>setDetailPage("reasons")}>← Geri: Hazır konular</button></div>}
    {kind==="haftalik"&&<div className="rounded-xl border p-4 space-y-3"><h3 className="font-bold">Yıllık plandan ilgili haftayı al</h3><select aria-label="Yıllık plan" className="w-full" value={planId} onChange={e=>{setPlanId(e.target.value);setWeekId("");}}><option value="">Yıllık plan seçin</option>{annualPlans.map(p=><option key={p.fileId} value={p.fileId}>{p.title}</option>)}</select><select aria-label="Plan haftası" className="w-full" value={weekId} onChange={e=>setWeekId(e.target.value)}><option value="">Hafta seçin</option>{scope?.weeks.map(w=><option key={w.id} value={w.id}>{w.number}. hafta · {w.start}–{w.end}</option>)}</select><button className="ui-button ui-button-secondary" disabled={!scope||!weekId} onClick={()=>{const w=scope?.weeks.find(w=>w.id===weekId);if(!w||!scope)return;const themes=scope.themes.filter(t=>w.themeIds.includes(t.id)),codes=[...new Set(w.explicit?w.outcomes:themes.flatMap(t=>t.outcomes))];if((draft.fields.outcomes||draft.fields.theme)&&!window.confirm("Çıktı ve tema alanları seçilen haftayla değişecek. Devam edilsin mi?"))return;update({...draft,date:w.start,fields:{...draft.fields,end:w.end,theme:themes.map(t=>t.title).join(", "),outcomes:codes.map(code=>code+" · "+(curriculum.outcomes.find(o=>o.code===code)?.title||"")).join("\n")}});}}>Hafta bilgilerini taslağa aktar</button><p className="text-sm text-slate-500">{scopeAccount.message||annual.message||"Etkinlik ve değerlendirmeyi sınıfın ihtiyaçlarına göre düzenleyin."}</p></div>}
    {kind!=="maarif-aylik"&&def.fields.some(f=>f.key==="outcomes")&&<div className="rounded-xl bg-indigo-50 p-4 space-y-3"><h3 className="font-semibold">Öğrenme çıktısı ve resmî süreç bileşeni</h3><select className="w-full" aria-label="Öğrenme çıktısı" value={outputCode} onChange={e=>{setOutputCode(e.target.value);setComponent("");}}><option value="">Çıktı seçin</option>{outcomes.map(o=><option key={o.code} value={o.code}>{o.code} · {o.title}</option>)}</select>{official&&<><select className="w-full" aria-label="Resmî süreç bileşeni" value={component} onChange={e=>setComponent(e.target.value)}><option value="">Süreç bileşeni seçin</option>{official.processComponents.map(c=><option key={c.id} value={c.id}>{c.letter}) {c.text}</option>)}</select><a className="text-sm underline" href={official.source.url} target="_blank" rel="noreferrer">MEB programı · sayfa {official.source.pdfPage}</a></>}<button className="ui-button ui-button-secondary" disabled={!outputCode} onClick={()=>{const o=outcomes.find(o=>o.code===outputCode);if(!o)return;const c=official?.processComponents.find(c=>c.id===component);field("outcomes",[draft.fields.outcomes,`${o.code} · ${o.title}${c?"\n"+c.letter+") "+c.text:""}`].filter(Boolean).join("\n"));if(kind==="bep"&&c)update({...draft,fields:{...draft.fields,outcomes:[draft.fields.outcomes,`${o.code} · ${o.title}`].filter(Boolean).join("\n")},rows:[...draft.rows,[o.title,c.text,"","","",""]].slice(0,100)});}}>Seçimi taslağa ekle</button></div>}
    {kind==="maarif-aylik"&&<div className="rounded-xl bg-indigo-50/70 p-4 border border-indigo-200 text-sm space-y-1"><h3 className="font-semibold text-indigo-900">Otomatik seçilen plan kapsamı</h3><p className="text-indigo-800">Tema, öğrenme çıktıları ve öneriler 1. Adımdaki yıllık plan ve ay seçiminden otomatik aktarılmıştır. Kapsamı 1. Adımdaki panelden değiştirebilir veya aşağıdaki alanlardan doğrudan düzenleyebilirsiniz.</p></div>}
    {kind==="tutanak"&&selectedTemplate?.suggestions&&<details className="rounded-xl border border-indigo-100 p-4"><summary className="font-medium cursor-pointer">Türe uygun anlatım ve işlem önerileri</summary><p className="text-sm text-slate-600 mt-2">Yalnızca gerçekleşen duruma uygun öneriyi seçin. Köşeli parantezli yerleri gerçek bilgilerle tamamlayın.</p>{Object.entries(selectedTemplate.suggestions).filter(([key])=>key==="facts"||!!selectedTemplate.sectionLabels?.[key==="statements"?1:2]).map(([key,values])=><div key={key} className="mt-3 space-y-2"><p className="text-sm font-semibold">{selectedTemplate.sectionLabels?.[["facts","statements","actions"].indexOf(key)]}</p>{values.map(value=><button key={value} className="ui-button ui-button-secondary text-left text-sm" onClick={()=>{if(draft.fields[key]?.trim()&&!window.confirm("Bu alan seçilen öneriyle değiştirilsin mi?"))return;field(key,value);}}>{value}</button>)}</div>)}</details>}
    {kind==="dilekce"&&(!selectedTemplate||detailPage==="body")&&<label className="block text-sm">Makamın bulunduğu ilçe / il (isteğe bağlı)<input className="mt-1 w-full" maxLength={200} value={draft.fields.recipientPlace||""} onChange={e=>field("recipientPlace",e.target.value)}/></label>}
    {kind==="dilekce"&&(!selectedTemplate||detailPage==="body")&&<label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={draft.fields.includeContact==="true"||draft.fields.includeContact!=="false"&&!!(draft.fields.address?.trim()||draft.fields.phone?.trim())} onChange={e=>field("includeContact",String(e.target.checked))}/>Adres ve iletişim bilgilerini ekle (isteğe bağlı)</label>}
    {(!["dilekce","tutanak"].includes(kind)||!selectedTemplate||detailPage==="body")&&def.fields.filter(f=>kind!=="dilekce"||f.key!=="subject"&&(!["address","phone"].includes(f.key)||(draft.fields.includeContact==="true"||draft.fields.includeContact!=="false"&&!!(draft.fields.address?.trim()||draft.fields.phone?.trim())))).filter(f=>kind!=="kutlama"||!["materials","evaluation"].includes(f.key)).filter(f=>kind!=="tutanak"||!selectedTemplate?.sectionLabels||!(["statements","actions"].includes(f.key)&&!selectedTemplate.sectionLabels[f.key==="statements"?1:2])).map(f=>{const readyFieldOpts=getReadyFieldOptions(kind,selectedTemplate?.id,f.key);const showDropdown=readyFieldOpts.length>0&&(kind==="tutanak"?["facts","statements","actions"].includes(f.key):["kutlama","pano","gezi","kulup","sosyal-etkinlik","egzersiz","maarif-aylik","yil-sonu"].includes(kind));return <label key={f.key} className="block text-sm font-medium">{kind==="tutanak"&&selectedTemplate?.sectionLabels&&["facts","statements","actions"].includes(f.key)?selectedTemplate.sectionLabels[["facts","statements","actions"].indexOf(f.key)]:f.label}{showDropdown&&<select aria-label={`${f.label} hazır ifadeleri`} className="mt-1.5 mb-1.5 block w-full rounded-xl border border-indigo-200 bg-white px-3 py-2 text-sm font-normal text-slate-800" value="" onChange={e=>{if(e.target.value)field(f.key,e.target.value);}}><option value="">— Hazır seçenekten seç (yazmadan doldur) —</option>{readyFieldOpts.map(value=><option key={value} value={value}>{value}</option>)}</select>}{f.key==="grade"?<select className="mt-1 w-full" value={draft.fields.grade||String(classes.find(c=>c.id===draft.classId)?.grade||5)} onChange={e=>{const g=Number(e.target.value);const targetClass=classes.find(c=>c.grade===g)||classes[0];if(kind==="maarif-aylik"){update({...draft,classId:targetClass.id,students:[],studentId:"",fields:{...draft.fields,grade:String(g),autoPlan:""}});}else{field("grade",e.target.value);}setOutputCode("");setComponent("");}}>{[5,6,7,8].map(g=><option key={g} value={g}>{g}. sınıf</option>)}</select>:f.key==="month"&&kind==="maarif-aylik"?<select className="mt-1 w-full" value={draft.fields.month||monthNames[new Date().getMonth()]} onChange={e=>update({...draft,fields:{...draft.fields,month:e.target.value}})}>{monthNames.map(m=><option key={m} value={m}>{m}</option>)}</select>:f.type&&f.type!=="textarea"?<input className="mt-1 w-full" type={f.type} value={draft.fields[f.key]||""} maxLength={8000} onChange={e=>field(f.key,e.target.value)}/>:<textarea className="mt-1 w-full" rows={f.key==="applications"&&kind==="gunluk"?18:f.key==="body"?10:4} maxLength={toolFieldLimit(kind,f.key)} value={kind==="maarif-aylik"?reportContent(f.key,draft.fields[f.key]||""):draft.fields[f.key]||""} onChange={e=>field(f.key,e.target.value)}/>}{f.key==="body"&&["dilekce","tutanak"].includes(kind)&&draft.fields.body?.trim()&&<div aria-label="Resmî satır başı önizlemesi" className="mt-2 rounded-xl border border-slate-200 bg-white p-4 font-serif text-[13.5px] leading-relaxed text-slate-900">{draft.fields.body.split(/\n\s*\n/).filter(p=>p.trim()).map((p,i)=><p key={i} className="mb-2 last:mb-0 text-justify" style={{textIndent:"8mm"}}>{p.trim().replace(/\n/g," ")}</p>)}</div>}</label>;})}

   </section>}
   {step===2&&<section className="ui-panel space-y-5">{kind==="tutanak"&&<><h2 className="text-lg font-bold">İmzalayacak kişiler</h2><p className="text-sm text-slate-600">Her satıra ad soyad — unvan / görev yazın. Çıktıda unvan adın altında gösterilir.</p><textarea aria-label="Tutanağı imzalayacak kişiler ve görevleri" className="w-full" rows={5} maxLength={8000} value={draft.fields.signers||""} onChange={e=>field("signers",e.target.value)}/></>}{def.checklist&&<label className="block text-sm">Dosya notları<textarea className="w-full mt-1" value={draft.fields.notes||""} maxLength={8000} onChange={e=>field("notes",e.target.value)}/></label>}
    {kind!=="tutanak"&&draft.rows.length>0&&<><h2 className="text-lg font-bold">{def.rubric?"Ölçüt ve azami puanlar":"Düzenlenebilir çizelge"}</h2><div className="overflow-x-auto"><table className="w-full text-sm"><thead><tr>{def.columns.map(c=><th key={c} className="p-2 text-left">{c}</th>)}<th>İşlem</th></tr></thead><tbody>{draft.rows.map((row,i)=><tr key={i}>{row.map((cell,j)=><td key={j} className="p-1 align-top">{def.checklist&&j===1?<select aria-label={`${row[0]} durumu`} value={cell} onChange={e=>update({...draft,rows:draft.rows.map((r,n)=>n===i?r.map((v,k)=>k===j?e.target.value:v):r)})}>{["Hazırlanacak","Hazırlanıyor","Hazır","Uygulanmıyor"].map(v=><option key={v}>{v}</option>)}</select>:<textarea rows={2} aria-label={`${i+1}. satır ${def.columns[j]}`} className="w-full min-w-32" maxLength={3000} value={cell} onChange={e=>update({...draft,rows:draft.rows.map((r,n)=>n===i?r.map((v,k)=>k===j?e.target.value:v):r)})}/>}</td>)}<td className="p-1">{def.checklist&&fileChecklist[i]&&<OriginLink className="text-indigo-700 underline" href={fileChecklist[i].href}>Aracı aç</OriginLink>}{!def.checklist&&<button aria-label={`${i+1}. satırı sil`} className="ui-button ui-button-secondary" onClick={()=>update({...draft,rows:draft.rows.filter((_,n)=>n!==i),students:draft.students.map(s=>({...s,scores:s.scores.filter((_,n)=>n!==i)}))})}>Sil</button>}</td></tr>)}</tbody></table></div></>}
    {kind!=="tutanak"&&def.columns.length>0&&!def.checklist&&<button className="ui-button ui-button-secondary" disabled={draft.rows.length>=100} onClick={()=>update({...draft,rows:[...draft.rows,def.rubric?["Yeni ölçüt","10"]:Array(def.columns.length).fill("")],students:draft.students.map(s=>({...s,scores:def.rubric?[...s.scores,null]:[]}))})}>+ {def.rubric?"Ölçüt":"Satır"} ekle</button>}
    {kind==="kutlama"&&<label className="text-sm">Katılacak öğrencilerin sınıfı<select className="mt-1 w-full" value={draft.classId} onChange={e=>update({...draft,classId:e.target.value,studentId:"",students:[]})}>{classes.map(c=><option key={c.id} value={c.id}>{c.name}</option>)}</select></label>}{def.roster&&kind!=="tutanak"&&<div className="space-y-3"><h2 className="text-lg font-bold">Öğrenciler / katılımcılar</h2>{classData.error&&<p role="alert">{classData.error}</p>}<button className="ui-button ui-button-secondary" disabled={classData.loading||!!classData.error} onClick={()=>addStudents(classData.students.map(s=>s.id))}>Sınıfın tüm öğrencilerini ekle</button><details><summary className="cursor-pointer p-2">Öğrencileri tek tek seç</summary><div className="grid gap-2 md:grid-cols-3">{classData.students.map(s=><label key={s.id} className="text-sm"><input type="checkbox" checked={draft.students.some(row=>row.id===s.id)} onChange={e=>addStudents(e.target.checked?[...draft.students.map(s=>s.id),s.id]:draft.students.map(s=>s.id).filter(id=>id!==s.id))}/> {s.student_no} · {s.first_name} {s.last_name}</label>)}</div></details>
     <div className="overflow-x-auto"><table className="w-full text-sm"><thead><tr><th className="p-2">Öğrenci</th>{def.rubric&&draft.rows.map((r,i)=><th key={i} className="p-2">{r[0]} / {r[1]}</th>)}{def.rubric&&<th>Sonuç / 100</th>}<th className="p-2">{kind==="veli-toplantisi"?"Veli adı / iletişim":"Kanıt / açıklama"}</th><th/></tr></thead><tbody>{draft.students.map((s,i)=><tr key={s.id}><td className="p-2 min-w-44">{s.no} · {s.name}</td>{def.rubric&&s.scores.map((score,j)=><td key={j} className="p-1"><input className="w-20" aria-label={`${s.name} ${draft.rows[j][0]} puanı`} type="number" min={0} max={Number(draft.rows[j][1])} step="0.5" value={score??""} onChange={e=>update({...draft,students:draft.students.map((row,n)=>n===i?{...row,scores:row.scores.map((v,k)=>k===j?e.target.value===""?null:Number(e.target.value):v)}:row)})}/></td>)}{def.rubric&&<td className="p-2">{rubricTotal(draft.rows,s.scores)?.toLocaleString("tr-TR")??"Eksik"}</td>}<td className="p-1"><textarea aria-label={`${s.name} açıklama`} rows={2} className="min-w-40" maxLength={1000} value={s.note} onChange={e=>update({...draft,students:draft.students.map((row,n)=>n===i?{...row,note:e.target.value}:row)})}/></td><td><button className="ui-button ui-button-secondary" onClick={()=>update({...draft,students:draft.students.filter(row=>row.id!==s.id)})}>Çıkar</button></td></tr>)}</tbody></table></div></div>}
   </section>}
   {step===3&&<section className="ui-panel space-y-4"><h2 className="text-lg font-bold">Önizleme ve çıktı</h2><div className="flex flex-wrap gap-2"><button disabled={!exportReady} className="ui-button ui-button-primary" onClick={()=>downloadWord(html,draft.title+".docx",def.rubric)}>Word indir</button>{!["gunluk","tutanak"].includes(kind)&&(def.columns.length>0||def.roster)&&<button disabled={!exportReady} className="ui-button ui-button-secondary" onClick={()=>downloadExcel(html,draft.title+".xlsx")}>Excel indir</button>}<button disabled={!exportReady} className="ui-button ui-button-secondary" onClick={()=>{const win=preview.current?.contentWindow;if(!win){setNotice("Önizleme yüklenemedi.");return;}win.focus();win.print();}}>PDF / Yazdır</button></div>{!exportReady&&<p role="alert" className="text-sm text-red-700">Çıktı için gerekli alanları tamamlayın. {missing.length>0?"Eksikler: "+missing.join(", "):"Tarih, metin ve ölçüt/puan alanlarını kontrol edin."}</p>}<iframe title="Belge çıktı önizlemesi" ref={preview} sandbox="allow-same-origin allow-modals" srcDoc={html} className="w-full rounded-xl border bg-white h-[720px]"/></section>}
   <nav className="ui-panel" aria-label="Sayfa sonu belge adımları"><div className="flex flex-wrap items-center gap-2"><button className="ui-button ui-button-secondary" disabled={stepIndex===0} onClick={()=>setStep(steps[stepIndex-1].id)}>← Geri</button><button className="ui-button ui-button-primary" disabled={stepIndex===steps.length-1} onClick={()=>setStep(steps[stepIndex+1].id)}>İleri →</button><span className="text-sm">{stepIndex+1} / {steps.length}</span></div></nav>
  </>}
 </div>;
}
