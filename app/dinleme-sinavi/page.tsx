"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "../components/OriginLink";
import {parseListeningDraft} from "./listening-draft";

import {draftListeningQuestions,estimateListeningSeconds,questionsReadyForPrint,type ListeningQuestion} from "./listening-questions";

const makeId = () => crypto.randomUUID();
export default function ListeningExamPage() {
  const [title, setTitle] = useState("Dinleme Sınavı");
  const [grade, setGrade] = useState(5);
  const [text, setText] = useState("");
  const [speed, setSpeed] = useState(1);
  const [voiceURI, setVoiceURI] = useState("");
  const [voices, setVoices] = useState<SpeechSynthesisVoice[]>([]);
  const [items, setItems] = useState<ListeningQuestion[]>([]);
  const [playing, setPlaying] = useState(false);
  const [notice, setNotice] = useState("");
  const [printAnswerKey, setPrintAnswerKey] = useState(false);
  const seconds = useMemo(() => estimateListeningSeconds(text, speed), [text, speed]);
  useEffect(() => {
    if (!("speechSynthesis" in window)) return;
    const update = () => {
      const turkish = window.speechSynthesis.getVoices().filter(v => v.lang.toLowerCase().startsWith("tr"));
      setVoices(turkish);
      setVoiceURI(current => current || turkish.find(v => /female|kadın|selin|emel/i.test(v.name))?.voiceURI || turkish[0]?.voiceURI || "");
    };
    update();
    window.speechSynthesis.addEventListener("voiceschanged", update);
    return () => {window.speechSynthesis.removeEventListener("voiceschanged", update);window.speechSynthesis.cancel();};
  }, []);
  function speak() {
    if (!text.trim()) return setNotice("Önce dinleme metni ekleyin.");
    if (!("speechSynthesis" in window)) return setNotice("Bu tarayıcı seslendirmeyi desteklemiyor.");
    const selectedVoice = voices.find(v => v.voiceURI === voiceURI);
    if (!selectedVoice) return setNotice("Türkçe ses bulunamadı. Cihazınıza Türkçe konuşma sesi yüklemeniz gerekiyor.");
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = "tr-TR";
    utterance.rate = speed;
    utterance.voice = selectedVoice;
    utterance.onend = () => setPlaying(false);
    utterance.onerror = () => {setPlaying(false);setNotice("Seslendirme başarısız. Türkçe ses paketini kontrol edin.");};
    window.speechSynthesis.speak(utterance);
    setPlaying(true);
    setNotice("");
  }
  async function loadFile(file?: File) {
    if (!file) return;
    if (file.size > 1024 * 1024) return setNotice("Metin dosyası 1 MB'dan küçük olmalı.");
    if (!/\.txt$/i.test(file.name)) return setNotice("Bu ilk sürümde yalnızca TXT yüklenebilir. Word/PDF metnini kutuya yapıştırabilirsiniz.");
    setText(await file.text());setItems([]);setNotice("Metin yüklendi.");
  }
  async function restoreDraft(file?: File) {
    if (!file) return;
    if (file.size > 1024 * 1024) return setNotice("Taslak dosyası 1 MB sınırını aşıyor.");
    try {
      const draft = parseListeningDraft(await file.text());
      if ((text.trim() || items.length) && !window.confirm("Mevcut çalışmanın yerine yüklenen taslak açılsın mı?")) return;
      window.speechSynthesis?.cancel();
      setPlaying(false);
      setTitle(draft.title);setGrade(draft.grade);setText(draft.text);
      setSpeed(draft.speed);setVoiceURI(draft.voiceURI);setItems(draft.questions);
      setNotice("Taslak açıldı. Ses seçimini ve soruları kontrol edin.");
    } catch (error) {
      setNotice(error instanceof Error ? error.message : "Taslak açılamadı.");
    }
  }
  const update = (id: string, key: "question" | "answer", value: string) =>
    setItems(current => current.map(q => q.id === id ? {...q, [key]: value} : q));
  const btn = "rounded-lg bg-indigo-700 px-4 py-2 font-semibold text-white disabled:opacity-40";
  return <main className="mx-auto max-w-5xl space-y-5 p-5 text-slate-900">
    <div className="print:hidden"><Link href="/sinavlar" className="text-indigo-700 underline">← Sınav Merkezi</Link></div>
    <header><h1 className="text-2xl font-bold">🎧 Dinleme Sınavı Oluştur</h1><p className="text-sm text-slate-600 print:hidden">Metni ekleyin, Türkçe seslendirmeyi dinleyin, soruları gözden geçirin ve sınav kâğıdını yazdırın.</p></header>
    <section className="rounded-xl border bg-white p-4 print:hidden">
      <div className="grid gap-3 sm:grid-cols-2">
        <label className="text-sm">Sınav başlığı<input className="mt-1 w-full rounded border p-2" value={title} onChange={e=>setTitle(e.target.value)}/></label>
        <label className="text-sm">Sınıf<select className="mt-1 w-full rounded border p-2" value={grade} onChange={e=>setGrade(Number(e.target.value))}>{[5,6,7,8].map(n=><option key={n}>{n}</option>)}</select></label>
      </div>
      <label className="mt-3 block text-sm">Dinleme metni<textarea className="mt-1 w-full rounded border p-3" rows={10} value={text} onChange={e=>{setText(e.target.value);setItems([]);}} placeholder="Dinleme metnini buraya yazın veya yapıştırın."/></label>
      <div className="mt-2 grid gap-3 sm:grid-cols-2">
        <label className="block text-sm">TXT metni yükle<input type="file" accept=".txt,text/plain" className="mt-1 block" onChange={e=>void loadFile(e.target.files?.[0])}/></label>
        <label className="block text-sm">Kaydedilmiş taslağı aç (JSON)<input type="file" accept=".json,application/json" className="mt-1 block" onChange={e=>void restoreDraft(e.target.files?.[0])}/></label>
      </div>
      <div className="mt-4 grid gap-3 sm:grid-cols-2">
        <label className="text-sm">Türkçe ses <select value={voiceURI} className="mt-1 w-full rounded border p-2" onChange={e=>setVoiceURI(e.target.value)}>{voices.length ? voices.map(v=><option key={v.voiceURI} value={v.voiceURI}>{v.name}</option>):<option value="">Türkçe ses bulunamadı</option>}</select></label>
        <label className="text-sm">Okuma hızı: {speed.toFixed(2)}x<input type="range" min=".75" max="1.25" step=".05" className="mt-3 w-full" value={speed} onChange={e=>setSpeed(Number(e.target.value))}/></label>
      </div>
      <p className="mt-2 text-sm">Tahmini süre: <strong>{Math.floor(seconds/60)} dk {seconds%60} sn</strong> · hedef 3–4 dakika {seconds > 0 && (seconds < 180 || seconds > 240) ? "· ⚠ Hedef aralığın dışında" : ""}</p>
      {!voices.length && <p role="alert" className="mt-2 text-sm text-amber-800">Bu cihazda kullanılabilir Türkçe ses yok. Sesli önizleme için işletim sisteminin Türkçe konuşma sesini yükleyin.</p>}
      <p className="mt-1 text-xs text-slate-600">Ses seçimi cihazda yüklü Türkçe seslere bağlıdır; kadın sesi varsa seçimden tercih edin. Tahmini süre gerçek seslendirmeden farklı olabilir.</p>
      <div className="mt-3 flex flex-wrap gap-2"><button type="button" className={btn} disabled={!voices.length} onClick={speak}>▶ Seslendir</button><button type="button" className={btn} disabled={!playing} onClick={()=>{window.speechSynthesis.cancel();setPlaying(false);}}>■ Durdur</button><button type="button" className={btn} disabled={!text.trim()} onClick={()=>{setItems(draftListeningQuestions(text));setNotice("Metinden kanıt cümleleri seçildi. Kısa cevaplı soruları yazın, sözcük anlamlarını ve cevapları doğrulayın.");}}>Soru taslakları oluştur</button></div>
    </section>
    {notice && <p role="status" className="rounded border border-amber-300 bg-amber-50 p-3 text-sm print:hidden">{notice}</p>}
    {items.length > 0 && <section className="rounded-xl border bg-white p-5">
      <h2 className="mb-2 text-lg font-bold">{title} · {grade}. Sınıf</h2>
      <p className="mb-4 text-sm">Adı Soyadı: .............................................. Sınıf/No: ........................</p>
      <p className="mb-4 text-sm">Yönerge: Dinlediğiniz metne göre aşağıdaki soruları cevaplayınız. Toplam: 100 puan.</p>
      {items.map((item,i)=><div key={item.id} className="mb-5 break-inside-avoid">
        <div className="mb-1 flex items-center justify-between gap-2 print:hidden"><span className="text-xs font-semibold">{item.type}</span><button type="button" className="text-sm text-red-700" onClick={()=>setItems(current=>current.filter(q=>q.id!==item.id))}>Soruyu kaldır</button></div>
        <label className="block text-sm font-semibold">{i+1}. <textarea rows={2} aria-label={`${i+1}. soru`} className="w-full resize-y rounded border p-2 print:hidden" value={item.question} onChange={e=>update(item.id,"question",e.target.value)}/><span className="hidden print:inline">{item.question} ({Math.floor(100/items.length) + (i < 100%items.length ? 1 : 0)} puan)</span></label>
        <div className="mt-3 hidden h-12 border-b border-dotted print:block"/>
        <p className="mb-2 rounded bg-slate-50 p-2 text-xs text-slate-700 print:hidden"><strong>Metindeki dayanak:</strong> {item.evidence || "Öğretmen tarafından eklendi"}</p><label className="mt-2 block text-sm text-slate-600 print:hidden">Önerilen cevap / öğretmen notu<textarea rows={2} className="mt-1 w-full rounded border p-2" value={item.answer} onChange={e=>update(item.id,"answer",e.target.value)}/></label>
      </div>)}
      {printAnswerKey && <div className="hidden break-before-page print:block"><h2 className="mb-3 text-xl font-bold">Cevap Anahtarı — {title}</h2>{items.map((item,i)=><p className="mb-3" key={item.id}><strong>{i+1}.</strong> {item.answer}</p>)}</div>}
      <div className="flex flex-wrap gap-2 print:hidden"><label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={printAnswerKey} onChange={e=>setPrintAnswerKey(e.target.checked)}/> Cevap anahtarını da yazdır</label><button type="button" className={btn} onClick={()=>setItems(current=>[...current,{id:makeId(),type:"Kısa cevaplı",question:"",answer:"",evidence:""}])}>+ Soru ekle</button><button type="button" className={btn} disabled={!questionsReadyForPrint(items)} onClick={()=>window.print()}>Yazdır / PDF kaydet</button><button type="button" className={btn} onClick={()=>{const blob=new Blob([JSON.stringify({title,grade,text,speed,voiceURI,questions:items},null,2)],{type:"application/json"});const url=URL.createObjectURL(blob);const a=document.createElement("a");a.href=url;a.download="dinleme-sinavi-taslak.json";a.click();URL.revokeObjectURL(url);}}>Taslağı indir (JSON)</button></div>
      <p className="mt-3 text-xs text-slate-500 print:hidden">Bunlar yapay zekâ soruları değildir. Soru metinlerini ve cevaplarını öğretmen tamamlayıp onaylamadan yazdırma açılmaz. Metindeki dayanak cümleleri denetleyin.</p>
    </section>}
  </main>;
}
