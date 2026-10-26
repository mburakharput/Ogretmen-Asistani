"use client";
import {useMemo,useState} from 'react';
import {useAccountProfile} from '../components/AccountProfile';
import {preparedReadingTexts} from './prepared-reading-texts';
import useAccountExamStore from './useAccountExamStore';
import useAccountPreference from './useAccountPreference';
import {useEditExitGuard} from './edit-exit-guard';
import type {ReadingText} from './reading-bank';
import {initialListeningItems,listeningSuggestions} from './listening-question-suggestions';
import {listeningErrors,listeningPaper,validListeningDraft,type ListeningDraft,type ListeningItem} from './listening-exam-model';
import ExamPaper from './ExamPaper';

const field='w-full rounded-lg border border-slate-300 bg-white p-2';
const button='rounded-lg border border-slate-300 bg-white px-4 py-2 font-semibold';
const sourceDefault=preparedReadingTexts.find(t=>t.title==='Aslan ile Fare')||preparedReadingTexts[0];
const today=()=>new Intl.DateTimeFormat('sv-SE',{timeZone:'Europe/Istanbul'}).format(new Date());
export default function ListeningExamBuilder(){
 const profile=useAccountProfile(),account=useAccountExamStore(),saved=useAccountPreference<ListeningDraft>('listening-exam-v1');
 const [draft,setDraft]=useState<ListeningDraft>(()=>({version:1,textId:sourceDefault.id,title:sourceDefault.title,transcript:sourceDefault.text,source:sourceDefault.source,grade:sourceDefault.grade,className:'5/D',date:today(),year:profile.academicYear,term:'1',number:'1',duration:20,items:initialListeningItems(sourceDefault,profile.academicYear)}));
 const [baseline,setBaseline]=useState(()=>JSON.stringify(draft));
 const [view,setView]=useState<'edit'|'student'|'teacher'>('edit'),[confirmed,setConfirmed]=useState(false),[notice,setNotice]=useState('');
 const dirty=JSON.stringify(draft)!==baseline;
 useEditExitGuard(dirty,()=>{},'listening');
 const texts=useMemo(()=>{const map=new Map(preparedReadingTexts.map(t=>[t.id,t]));for(const t of account.store.passages||[])map.set(t.id,t);return [...map.values()].sort((a,b)=>a.title.localeCompare(b.title,'tr'));},[account.store.passages]);
 const source=useMemo<ReadingText>(()=>({...(texts.find(t=>t.id===draft.textId)||sourceDefault),id:draft.textId,title:draft.title,text:draft.transcript,source:draft.source,grade:draft.grade}),[texts,draft.textId,draft.title,draft.transcript,draft.source,draft.grade]);
 const suggestions=useMemo(()=>listeningSuggestions(source,draft.year),[source,draft.year]);
 const errors=listeningErrors(draft),exam=useMemo(()=>listeningPaper(draft),[draft]);
 function update(patch:Partial<ListeningDraft>){setDraft(d=>({...d,...patch}));setConfirmed(false);}
 function edit(index:number,patch:Partial<ListeningItem>){update({items:draft.items.map((q,i)=>i===index?{...q,...patch}:q)});}
 function chooseText(id:string){const text=texts.find(t=>t.id===id);if(!text)return;if(dirty&&!window.confirm('Kaydedilmemiş dinleme taslağı değişecek. Yeni metni açmak istiyor musunuz?'))return;update({textId:text.id,title:text.title,transcript:text.text,source:text.source,grade:text.grade,items:initialListeningItems(text,draft.year)});setNotice('Metne bağlı hazır sorular alındı. Boş kalan soruları kendiniz tamamlayabilirsiniz.');}
 function chooseSuggestion(index:number,id:string){const item=[...suggestions.content,...suggestions.vocabulary].find(q=>q.id===id);if(item)edit(index,{...structuredClone(item),id:`slot-${index+1}-${item.id}`});}
 async function save(){if(await saved.save(draft)){setBaseline(JSON.stringify(draft));setNotice('Dinleme taslağı hesabına kaydedildi.');}}
 function restore(){if(!validListeningDraft(saved.value))return;if(dirty&&!window.confirm('Açık taslağın yerine kaydedilen dinleme taslağı açılsın mı?'))return;setDraft(structuredClone(saved.value));setBaseline(JSON.stringify(saved.value));setConfirmed(false);setNotice('Kaydedilen dinleme taslağı açıldı.');}
 return <main className="mx-auto max-w-6xl p-5">
  <section className="exam-ui mb-5 space-y-4 rounded-2xl border bg-white p-5">
   <h1 className="text-2xl font-bold">Dinleme sınavı hazırla</h1>
   <p>Bir metin, 5 soru ve toplam 100 puan. Metin yalnız öğretmen nüshasında yer alır.</p>
   <div className="flex flex-wrap gap-2"><button className={button} onClick={()=>setView('edit')}>Metin ve sorular</button><button className={button} onClick={()=>setView('student')}>Öğrenci kâğıdı</button><button className={button} onClick={()=>setView('teacher')}>Öğretmen metni ve cevap anahtarı</button><button className={button} disabled={!saved.ready||saved.busy||!validListeningDraft(draft)} onClick={save}>Taslağı kaydet</button>{validListeningDraft(saved.value)&&<button className={button} onClick={restore}>Kaydedileni aç</button>}</div>
   {(notice||saved.message)&&<p role="status" className="text-sm text-blue-800">{notice||saved.message}</p>}
   {view==='edit'&&<>
    <label className="block">Dinleme metni<select aria-label="Dinleme metni" className={field} value={texts.some(t=>t.id===draft.textId)?draft.textId:''} onChange={e=>chooseText(e.target.value)}><option value="" disabled>Kaydedilmiş veya kendi metnim</option>{texts.map(t=><option key={t.id} value={t.id}>{t.title} · {t.grade}. sınıf · {t.text.split(/\s+/u).length} sözcük</option>)}</select></label>
    <details className="rounded-xl border p-3"><summary className="cursor-pointer font-semibold">Metni ve sınav bilgilerini düzenle</summary><div className="mt-3 grid gap-3 md:grid-cols-2">
     <label>Metnin başlığı<input className={field} value={draft.title} onChange={e=>update({title:e.target.value})}/></label><label>Sınıf/şube<input className={field} value={draft.className} onChange={e=>update({className:e.target.value})}/></label>
     <label>Tarih<input type="date" className={field} value={draft.date} onChange={e=>update({date:e.target.value})}/></label><label>Süre (dakika)<input type="number" min={5} max={120} className={field} value={draft.duration} onChange={e=>update({duration:Number(e.target.value)})}/></label>
     <label>Dönem<select className={field} value={draft.term} onChange={e=>update({term:e.target.value})}><option>1</option><option>2</option></select></label><label>Dinleme sınavı numarası<select className={field} value={draft.number} onChange={e=>update({number:e.target.value})}><option>1</option><option>2</option><option>3</option></select></label>
     <label className="md:col-span-2">Öğretmenin okuyacağı metin<textarea className={field} rows={9} value={draft.transcript} onChange={e=>update({transcript:e.target.value,items:draft.items.map(q=>({...q,prompt:'',answer:'',format:'content',words:undefined}))})}/></label>
     <p className="text-sm text-slate-500 md:col-span-2">Metin değişirse eski sorular temizlenir. Yeni metne bağlı soruları kendiniz yazabilirsiniz.</p>
    </div></details>
    <p className="text-sm text-slate-600">Her soru 20 puandır. Hazır soruları değiştirebilir, aynı metindeki başka soruları seçebilirsiniz.</p>
    {draft.items.map((q,i)=><details key={i} className="rounded-xl border p-3"><summary className="cursor-pointer"><strong>Soru {i+1} – </strong>{q.format==='content'?q.prompt||'Soruyu yazınız.':'Sözcük sorusu'} <strong>(20 puan)</strong></summary><div className="mt-3 space-y-3">
     <label className="block">Metne bağlı hazır soru<select aria-label={`${i+1}. hazır soru`} className={field} value="" onChange={e=>chooseSuggestion(i,e.target.value)}><option value="">Başka bir hazır soru seç…</option><optgroup label="İçerik soruları">{suggestions.content.map((s,n)=><option key={s.id} value={s.id}>{n+1}. {s.prompt}</option>)}</optgroup><optgroup label="Sözcük grupları">{suggestions.vocabulary.map((s,n)=><option key={s.id} value={s.id}>{n+1}. grup · {s.words?.map(w=>w.word).join(', ')}</option>)}</optgroup></select></label>
     <label className="block">Soru biçimi<select aria-label={`${i+1}. soru biçimi`} className={field} value={q.format} onChange={e=>edit(i,{format:e.target.value as ListeningItem['format'],words:q.words||structuredClone(suggestions.vocabulary[0]?.words||Array.from({length:4},()=>({word:'',meaning:''})))})}><option value="content">İçerik sorusu</option><option value="definition-words">Anlamdan sözcüğü bulma</option><option value="word-meanings">Sözcüklerin anlamını yazma</option><option value="puzzle-rows">Bulmaca · soldan sağa</option><option value="puzzle-columns">Bulmaca · yukarıdan aşağıya</option><option value="puzzle-crossword">Kesişen çengel bulmaca</option></select></label>
     {q.format==='content'?<><label className="block">Soru<textarea className={field} value={q.prompt} onChange={e=>edit(i,{prompt:e.target.value})}/></label><label className="block">Cevap anahtarı<textarea className={field} value={q.answer} onChange={e=>edit(i,{answer:e.target.value})}/></label><label className="block">Puanlama ölçütleri (her satıra bir ölçüt)<textarea className={field} value={q.criteria.join('\n')} onChange={e=>edit(i,{criteria:e.target.value.split('\n')})}/></label></>:<><p className="text-sm">En az 4 sözcük. Anlamlar dinleme metnindeki kullanıma uygun olmalı.</p>{q.words?.map((w,n)=><div key={n} className="grid gap-2 md:grid-cols-3"><label>Sözcük<input className={field} value={w.word} onChange={e=>edit(i,{words:q.words!.map((v,j)=>j===n?{...v,word:e.target.value}:v)})}/></label><label className="md:col-span-2">Metindeki anlamı<input className={field} value={w.meaning} onChange={e=>edit(i,{words:q.words!.map((v,j)=>j===n?{...v,meaning:e.target.value}:v)})}/></label></div>)}<button className={button} disabled={(q.words?.length||0)>=10} onClick={()=>edit(i,{words:[...q.words||[],{word:'',meaning:''}]})}>Sözcük ekle</button>{(q.words?.length||0)>4&&<button className={button} onClick={()=>edit(i,{words:q.words!.slice(0,-1)})}>Son sözcüğü kaldır</button>}</>}
    </div></details>)}
   </>}
   {errors.length>0&&<ul className="list-disc pl-5 text-sm text-amber-800">{errors.map(error=><li key={error}>{error}</li>)}</ul>}
   <label className="block"><input type="checkbox" checked={confirmed} onChange={e=>setConfirmed(e.target.checked)} disabled={errors.length>0}/> Metni, beş soruyu, cevapları ve puanlamayı kontrol ettim.</label>
  </section>
  {view!=='edit'&&<>
   {view==='teacher'&&<section className="listening-transcript"><h2>Öğretmenin okuyacağı metin</h2><h3>{draft.title}</h3><div lang="tr">{draft.transcript}</div><p className="mt-3 text-sm">Kaynak: {draft.source}</p></section>}
   <ExamPaper key={view+draft.textId} exam={exam} school={profile.schoolName} className={draft.className} students={[]} personal={false} printAnswers={view==='teacher'} passagePosition="above" answerLines={3} smartLayout={true} printAllowed={confirmed&&!errors.length} assessmentLabel="dinleme sınavı"/>
  </>}
 </main>;
}
