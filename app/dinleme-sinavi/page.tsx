"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "../components/OriginLink";
import {parseListeningDraft} from "./listening-draft";
import {LISTENING_REOPEN_KEY} from "./listening-reopen";
import {proposeEvidenceQuestions} from "./evidence-questions";
import {pickVoice,voiceGenderFromName,type VoiceGender} from "./voice-choice";

import {draftListeningQuestions,estimateListeningSeconds,questionsReadyForPrint,type ListeningQuestion} from "./listening-questions";

const makeId = () => crypto.randomUUID();
export default function ListeningExamPage() {
  const [title, setTitle] = useState("Dinleme Sınavı");
  const [grade, setGrade] = useState(5);
  const [text, setText] = useState("");
  const [speed, setSpeed] = useState(1);
  const [voiceURI, setVoiceURI] = useState("");
  const [gender,setGender] = useState<VoiceGender>("female");
  const [voices, setVoices] = useState<SpeechSynthesisVoice[]>([]);
  const [items, setItems] = useState<ListeningQuestion[]>([]);
  const [playing, setPlaying] = useState(false);
  const [mp3Busy,setMp3Busy] = useState(false);
  const [questionsBusy,setQuestionsBusy] = useState(false);
  const [notice, setNotice] = useState("");

  useEffect(()=>{
    const saved=sessionStorage.getItem(LISTENING_REOPEN_KEY);
    if(!saved)return;
    try{
      const draft=parseListeningDraft(saved);
      setTitle(draft.title);setGrade(draft.grade);setText(draft.text);setSpeed(draft.speed);
      setGender(draft.gender||"female");setVoiceURI("");setItems(draft.questions);
      setNotice("Arşivdeki sınavın ayrı bir düzenleme kopyası açıldı. Orijinal sınav değişmeyecek.");
      sessionStorage.removeItem(LISTENING_REOPEN_KEY);
    }catch{setNotice("Arşivden gelen dinleme taslağı açılamadı.");}
  },[]);
  const seconds = useMemo(() => estimateListeningSeconds(text, speed), [text, speed]);
  useEffect(() => {
    if (!("speechSynthesis" in window)) return;
    const update = () => {
      const turkish = window.speechSynthesis.getVoices().filter(v => v.lang.toLowerCase().startsWith("tr"));
      setVoices(turkish);
      setVoiceURI(current => current && turkish.some(v => v.voiceURI === current) ? current : pickVoice(turkish,gender)?.voiceURI || "");
    };
    update();
    window.speechSynthesis.addEventListener("voiceschanged", update);
    return () => {window.speechSynthesis.removeEventListener("voiceschanged", update);window.speechSynthesis.cancel();};
  }, [gender]);
  function speak() {
    if (!text.trim()) return setNotice("Önce dinleme metni ekleyin.");
    if (!("speechSynthesis" in window)) return setNotice("Bu tarayıcı seslendirmeyi desteklemiyor.");
    const selectedVoice = voices.find(v => v.voiceURI === voiceURI && voiceGenderFromName(v.name) === gender);
    if (!selectedVoice) return setNotice("Seçilen cinsiyette doğrulanabilir Türkçe ses bulunamadı. Cihazınıza uygun Türkçe konuşma sesi yükleyin.");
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
  async function generateAiQuestions() {
    if(!text.trim()) return setNotice("Önce metni girin.");
    if(items.length && !window.confirm("Mevcut soru taslaklarının yerine yapay zekâ önerileri yüklensin mi?")) return;
    setQuestionsBusy(true);setNotice("");
    try{
      const response=await fetch("/api/dinleme-soru",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({text,grade})});
      const data=await response.json();
      if(!response.ok)throw new Error(data.error||"Soru önerileri oluşturulamadı.");
      setItems(data.questions.map((q:ListeningQuestion)=>({...q,id:makeId()})));
      setNotice("Metindeki dayanaklara göre öneriler oluşturuldu. Soruları ve cevapları öğretmen olarak kontrol edin.");
    }catch(error){setNotice(error instanceof Error?error.message:"Sorular oluşturulamadı.");}
    finally{setQuestionsBusy(false);}
  }
  async function downloadMp3() {
    if(!text.trim()) return setNotice("Önce metin girin.");
    setMp3Busy(true);setNotice("");
    try {
      const response=await fetch("/api/dinleme-ses",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({text,gender,speed})});
      if(!response.ok){const result=await response.json();throw new Error(result.error || "MP3 oluşturulamadı.");}
      const url=URL.createObjectURL(await response.blob());
      const link=document.createElement("a");link.href=url;link.download="dinleme-sinavi.mp3";link.click();
      window.setTimeout(()=>URL.revokeObjectURL(url),30000);
      setNotice("MP3 dosyası oluşturuldu. İndirilenler klasörünü kontrol edin.");
    } catch(error) {setNotice(error instanceof Error?error.message:"MP3 oluşturulamadı.");}
    finally {setMp3Busy(false);}
  }
  async function loadFile(file?: File) {
    if (!file) return;
    if (file.size > 1024 * 1024) return setNotice("Metin dosyası 1 MB'dan küçük olmalı.");
    try {
      let extracted: string;
      if (/\\.txt$/i.test(file.name)) extracted = await file.text();
      else if (/\\.docx$/i.test(file.name)) {
        const mammoth = await import("mammoth");
        const result = await mammoth.extractRawText({arrayBuffer:await file.arrayBuffer()});
        extracted = result.value;
      } else return setNotice("TXT veya DOCX seçin. PDF içeriğini metin alanına yapıştırabilirsiniz.");
      if (!extracted.trim()) return setNotice("Seçilen dosyada okunabilir metin bulunamadı.");
      setText(extracted);setItems([]);setNotice("Metin yüklendi.");
    } catch {
      setNotice("Belge okunamadı. Dosyanın geçerli DOCX veya TXT olduğundan emin olun.");
    }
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
      setSpeed(draft.speed);setGender(draft.gender || "female");setVoiceURI(draft.voiceURI);setItems(draft.questions);
      setNotice("Taslak açıldı. Ses seçimini ve soruları kontrol edin.");
    } catch (error) {
      setNotice(error instanceof Error ? error.message : "Taslak açılamadı.");
    }
  }
  const update = (id: string, key: "question" | "answer" | "clue", value: string) =>
    setItems(current => current.map(q => q.id === id ? {...q, [key]: value} : q));
  function transferToExamCenter() {
    if (!questionsReadyForPrint(items) || !text.trim()) {
      setNotice("Aktarmadan önce metni, soruları ve cevapları tamamlayın.");
      return;
    }
    if (!window.confirm("Sorular mevcut Sınav Merkezi soru havuzuna onaysız taslak olarak aktarılacak. Devam edilsin mi?")) return;
    try {
      sessionStorage.setItem("ogretmen-asistani:listening-transfer:v1", JSON.stringify({title,grade,text,speed,gender,voiceURI,questions:items}));
      window.location.assign("/sinavlar/pool?listeningImport=1");
    } catch {
      setNotice("Aktarım hazırlanamadı. Tarayıcı oturum depolamasını kontrol edin.");
    }
  }
  const btn = "rounded-lg bg-indigo-700 px-4 py-2 font-semibold text-white disabled:opacity-40";
  return <main className="mx-auto max-w-5xl space-y-5 p-5 text-slate-900">
    <div className="print:hidden"><Link href="/sinavlar" className="text-indigo-700 underline">← Sınav Merkezi</Link></div>
    <header><h1 className="text-2xl font-bold">🎧 Dinleme Sınavı Oluştur</h1><p className="text-sm text-slate-600 print:hidden">Metni ekleyin, Türkçe seslendirmeyi dinleyin ve soruları mevcut Sınav Merkezi kâğıdına aktarın.</p></header>
    <section className="rounded-xl border bg-white p-4 print:hidden">
      <div className="grid gap-3 sm:grid-cols-2">
        <label className="text-sm">Sınav başlığı<input className="mt-1 w-full rounded border p-2" value={title} onChange={e=>setTitle(e.target.value)}/></label>
        <label className="text-sm">Sınıf<select className="mt-1 w-full rounded border p-2" value={grade} onChange={e=>setGrade(Number(e.target.value))}>{[5,6,7,8].map(n=><option key={n}>{n}</option>)}</select></label>
      </div>
      <label className="mt-3 block text-sm">Dinleme metni<textarea className="mt-1 w-full rounded border p-3" rows={10} value={text} onChange={e=>{setText(e.target.value);setItems([]);}} placeholder="Dinleme metnini buraya yazın veya yapıştırın."/></label>
      <div className="mt-2 grid gap-3 sm:grid-cols-2">
        <label className="block text-sm">Metin dosyası yükle (TXT / DOCX)<input type="file" accept=".txt,.docx,text/plain,application/vnd.openxmlformats-officedocument.wordprocessingml.document" className="mt-1 block" onChange={e=>void loadFile(e.target.files?.[0])}/></label>
        <label className="block text-sm">Kaydedilmiş taslağı aç (JSON)<input type="file" accept=".json,application/json" className="mt-1 block" onChange={e=>void restoreDraft(e.target.files?.[0])}/></label>
      </div>
      <div className="mt-4 grid gap-3 sm:grid-cols-2">
        <label className="text-sm">Ses seçimi <select className="mt-1 mb-2 w-full rounded border p-2" value={gender} onChange={e=>{const next=e.target.value as VoiceGender;setGender(next);setVoiceURI(pickVoice(voices,next)?.voiceURI||"");}}><option value="female">Kadın</option><option value="male">Erkek</option></select>Türkçe ses <select value={voiceURI} className="mt-1 w-full rounded border p-2" onChange={e=>setVoiceURI(e.target.value)}>{voices.filter(v=>voiceGenderFromName(v.name)===gender).length ? voices.filter(v=>voiceGenderFromName(v.name)===gender).map(v=><option key={v.voiceURI} value={v.voiceURI}>{v.name}</option>):<option value="">Uygun Türkçe ses bulunamadı</option>}</select></label>
        <label className="text-sm">Okuma hızı: {speed.toFixed(2)}x<input type="range" min=".75" max="1.25" step=".05" className="mt-3 w-full" value={speed} onChange={e=>setSpeed(Number(e.target.value))}/></label>
      </div>
      <p className="mt-2 text-sm">Tahmini süre: <strong>{Math.floor(seconds/60)} dk {seconds%60} sn</strong> · hedef 3–4 dakika {seconds > 0 && (seconds < 180 || seconds > 240) ? "· ⚠ Hedef aralığın dışında" : ""}</p>
      {!voices.length && <p role="alert" className="mt-2 text-sm text-amber-800">Bu cihazda kullanılabilir Türkçe ses yok. Sesli önizleme için işletim sisteminin Türkçe konuşma sesini yükleyin.</p>}
      <p className="mt-1 text-xs text-slate-600">Kadın ve erkek sesi seçilebilir. Tarayıcı cinsiyeti bildirmediğinden yalnızca adıyla belirlenebilen sesler gösterilir; tanınmayan sesler yanlış etiketlenmez. Tahmini süre gerçek seslendirmeden farklı olabilir. MP3 oluşturma, sunucuda ayrıca yapılandırılmış bir ses servisi gerektirir; metin bu servise gönderilir.</p>
      <div className="mt-3 flex flex-wrap gap-2"><button type="button" className={btn} disabled={!pickVoice(voices,gender,voiceURI)} onClick={speak}>▶ Seslendir</button><button type="button" className={btn} disabled={!playing} onClick={()=>{window.speechSynthesis.cancel();setPlaying(false);}}>■ Durdur</button><button type="button" className={btn} disabled={!text.trim()||mp3Busy} onClick={()=>void downloadMp3()}>{mp3Busy?"MP3 hazırlanıyor…":"MP3 indir (doğal ses)"}</button><button type="button" className={btn} disabled={!text.trim()} onClick={()=>{const pattern=proposeEvidenceQuestions(text);const draft=draftListeningQuestions(text);setItems([...pattern,...draft.filter(q=>q.type==="Kısa cevaplı").slice(0,Math.max(0,3-pattern.length)),...draft.filter(q=>q.type==="Sözcük anlamı")].map(q=>({...q,id:makeId()})));setNotice(pattern.length ? `${pattern.length} kısa cevaplı soru metindeki açık bilgilerden önerildi. Diğer soruları ve sözcük anlamlarını öğretmen kontrol etmelidir.` : "Metinde güvenilir otomatik soru kalıbı bulunamadı. Soru alanlarını öğretmen doldurmalıdır.");}}>Çevrimdışı soru taslağı oluştur</button><button type="button" className={btn} disabled={!text.trim()||questionsBusy} onClick={()=>void generateAiQuestions()}>{questionsBusy?"Sorular hazırlanıyor…":"Yapay zekâ ile soru öner"}</button></div>
    </section>
    {notice && <p role="status" className="rounded border border-amber-300 bg-amber-50 p-3 text-sm print:hidden">{notice}</p>}
    {items.length > 0 && <section className="rounded-xl border bg-white p-5 print:hidden">
      <h2 className="mb-2 text-lg font-bold">Sorular · {grade}. sınıf</h2>
      <p className="mb-4 text-sm text-slate-600">Burada yalnızca soruları düzenleyin. Sınav kâğıdı mevcut Sınav Merkezi üzerinden hazırlanır.</p>
      {items.map((item,i)=><div key={item.id} className="mb-5 rounded-lg border p-3">
        <div className="mb-2 flex justify-between gap-2"><strong>{i+1}. {item.type}</strong><button type="button" className="text-sm text-red-700" onClick={()=>setItems(current=>current.filter(q=>q.id!==item.id))}>Soruyu kaldır</button></div>
        {item.type === "Sözcük anlamı" && <div className="mb-3 space-y-3">
          <label className="block text-sm">Sözcük sorusu biçimi<select className="mt-1 w-full rounded border p-2" value={item.format==="crossword"?"crossword":"definition"} onChange={e=>setItems(current=>current.map(q=>q.id===item.id?{...q,format:e.target.value as "definition"|"crossword"}:q))}><option value="definition">Anlamları ver, sözcükleri yazdır</option><option value="crossword">Kesişen kare bulmaca</option></select></label>
          <p className="text-sm text-slate-600">Bu bölüm tek sorudur. 4 veya 5 sözcüğün anlamını verin; öğrenciler sözcükleri yazsın veya bulmacaya yerleştirsin.</p>
          {(item.words||[]).map((entry,j)=><div key={j} className="grid gap-2 rounded border p-2 sm:grid-cols-2">
            <label className="text-sm">{j+1}. Anlam / bulmaca ipucu<input className="mt-1 w-full rounded border p-2" value={entry.meaning} onChange={e=>setItems(current=>current.map(q=>q.id===item.id?{...q,words:(q.words||[]).map((w,k)=>k===j?{...w,meaning:e.target.value}:w)}:q))}/></label>
            <label className="text-sm">{j+1}. Doğru sözcük<input className="mt-1 w-full rounded border p-2" value={entry.word} onChange={e=>setItems(current=>current.map(q=>q.id===item.id?{...q,words:(q.words||[]).map((w,k)=>k===j?{...w,word:e.target.value}:w)}:q))}/></label>
          </div>)}
          <div className="flex flex-wrap gap-2">
            <button type="button" className={btn} disabled={(item.words?.length||0)>=5} onClick={()=>setItems(current=>current.map(q=>q.id===item.id?{...q,words:[...(q.words||[]),{meaning:"",word:""}]}:q))}>+ Beşinci sözcük</button>
            <button type="button" className={btn} disabled={(item.words?.length||0)<=4} onClick={()=>setItems(current=>current.map(q=>q.id===item.id?{...q,words:(q.words||[]).slice(0,4)}:q))}>5'ten 4'e indir</button>
          </div>
        </div>}
        <label className="block text-sm">Soru<textarea rows={2} className="mt-1 w-full rounded border p-2" value={item.question} onChange={e=>update(item.id,"question",e.target.value)}/></label>
        <p className="my-2 rounded bg-slate-50 p-2 text-xs"><strong>Metindeki dayanak:</strong> {item.evidence || "Öğretmen tarafından eklendi"}</p>
        {item.type !== "Sözcük anlamı" && <label className="block text-sm">Cevap<textarea rows={2} className="mt-1 w-full rounded border p-2" value={item.answer} onChange={e=>update(item.id,"answer",e.target.value)}/></label>}
      </div>)}
      <div className="flex flex-wrap gap-2">
        <button type="button" className={btn} onClick={()=>setItems(current=>[...current,{id:makeId(),type:"Kısa cevaplı",question:"",answer:"",evidence:""}])}>+ Soru ekle</button>
        <button type="button" className={btn} disabled={!questionsReadyForPrint(items)} onClick={transferToExamCenter}>Mevcut Sınav Merkezi'ne aktar →</button>
        <button type="button" className={btn} onClick={()=>{const blob=new Blob([JSON.stringify({title,grade,text,speed,gender,voiceURI,questions:items},null,2)],{type:"application/json"});const url=URL.createObjectURL(blob);const a=document.createElement("a");a.href=url;a.download="dinleme-sinavi-taslak.json";a.click();URL.revokeObjectURL(url);}}>Taslağı indir (JSON)</button>
      </div>
      <p className="mt-3 text-xs text-slate-600">Dört veya beş sözcük, tek bir anlam sorusu veya kesişen bulmaca olarak aktarılır. Kesişme sağlanamazsa aktarım uyarır. Sorular onaysız taslak olarak aktarılır; mevcut sınav hazırlama ve yazdırma akışı kullanılır.</p>
    </section>}
  </main>;
}
