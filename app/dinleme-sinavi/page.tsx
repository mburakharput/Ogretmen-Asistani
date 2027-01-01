"use client";

import { useEffect, useMemo, useRef, useState, type DragEvent } from "react";
import Link from "../components/OriginLink";
import {parseListeningDraft} from "./listening-draft";
import {LOCAL_LISTENING_DRAFTS_KEY,readListeningDrafts,upsertListeningDraft,type SavedListeningDraft} from "./local-drafts";
import {applyPronunciationRules,parsePronunciationRules,speechChunks} from "./speech-playback";
import {LISTENING_REOPEN_KEY} from "./listening-reopen";
import {LISTENING_WORKSPACE_KEY,parseListeningWorkspace} from "./listening-workspace";
import {proposeEvidenceQuestions} from "./evidence-questions";
import TurkishLanguageAudit from "./TurkishLanguageAudit";
import QuestionStemAssistant from "./QuestionStemAssistant";
import {pickVoice,voiceGenderFromName,type VoiceGender} from "./voice-choice";
import {PILOT_VOICES,type PilotVoice} from "./voxcpm2-pilot";
import VoiceStudioPanel from "./VoiceStudioPanel";
import PageHeader from "../components/PageHeader";
import { StepFlowBar, StepNavFooter } from "../components/StepFlow";

import {draftListeningQuestions,estimateListeningSeconds,questionsReadyForPrint,type ListeningQuestion} from "./listening-questions";

const makeId = () => crypto.randomUUID();
export default function ListeningExamPage() {
  const [title, setTitle] = useState("Dinleme Sınavı");
  const [textTitle, setTextTitle] = useState("");
  const [grade, setGrade] = useState(5);
  const [text, setText] = useState("");
  const [speed, setSpeed] = useState(1);
  const [voiceURI, setVoiceURI] = useState("");
  const [gender,setGender] = useState<VoiceGender>("female");
  const [voices, setVoices] = useState<SpeechSynthesisVoice[]>([]);
  const [items, setItems] = useState<ListeningQuestion[]>([]);
  const [step,setStep] = useState<1|2>(1);
  const [subStep,setSubStep] = useState<"text"|"audio">("text");
  const [audioTab,setAudioTab] = useState<"browser"|"neural"|"vox"|"voicestudio">("browser");
  const [workspaceLoaded,setWorkspaceLoaded] = useState(false);
  useEffect(()=>{window.scrollTo({top:0,behavior:"instant"});},[step,subStep]);
  const activeStepIndex = step === 2 ? 2 : subStep === "audio" ? 1 : 0;
  const setStepIndex = (idx: number) => {
    if (idx === 0) { setStep(1); setSubStep("text"); }
    else if (idx === 1) { setStep(1); setSubStep("audio"); }
    else if (idx === 2) { setStep(2); }
  };
  const [playing, setPlaying] = useState(false);
  const [mp3Busy,setMp3Busy] = useState(false);
  const [voxStatus,setVoxStatus]=useState<{desktop:boolean;available:boolean;mp3:boolean;reason:string}|null>(null);
  const [voxVoice,setVoxVoice]=useState<PilotVoice>("belgesel_hanim");
  const [voxBusy,setVoxBusy]=useState(false);
  const [voxProgress,setVoxProgress]=useState("");
  const voxAbort=useRef<AbortController|null>(null);
  const [voxAudio,setVoxAudio]=useState("");
  const [voxAudioSignature,setVoxAudioSignature]=useState("");
  const [pauseMs,setPauseMs] = useState(350);
  const voxSignature=JSON.stringify({text,voxVoice,pauseMs});
  const voxUrl=useRef<string|null>(null);
  const [pitch,setPitch] = useState(0);
  const [neuralPreview,setNeuralPreview] = useState("");
  const [previewSignature,setPreviewSignature] = useState("");
  const previewObjectUrl=useRef<string | null>(null);
  const [services,setServices] = useState<{aiQuestions:boolean;neuralAudio:boolean}|null>(null);
  const [serviceNotice,setServiceNotice] = useState("");
  const [localAi,setLocalAi]=useState<{desktop:boolean;available:boolean;reason:string}|null>(null);
  const [localAiLoading,setLocalAiLoading]=useState(false);
  async function refreshLocalAi() {
    setLocalAiLoading(true);
    try{
      const response=await fetch("/api/dinleme-soru-yerel",{cache:"no-store"});
      const result=await response.json() as {desktop?:boolean;available?:boolean;reason?:string};
      setLocalAi({desktop:result.desktop===true,available:result.available===true,reason:result.reason||""});
    }catch{setLocalAi({desktop:false,available:false,reason:"Yerel yapay zekâ durumu okunamadı."});}
    finally{setLocalAiLoading(false);}
  }
  // eslint-disable-next-line react-hooks/set-state-in-effect -- load runtime status from local desktop API; localized legacy state synchronization.
  useEffect(()=>{void refreshLocalAi();},[]);
  useEffect(()=>{
    let active=true;
    void fetch("/api/dinleme-vox",{cache:"no-store"}).then(r=>r.json()).then(result=>{if(active)setVoxStatus(result);}).catch(()=>{});
    return ()=>{active=false;};
  },[]);
  useEffect(()=>()=>{voxAbort.current?.abort();if(voxUrl.current)URL.revokeObjectURL(voxUrl.current);},[]);
  useEffect(()=>{
    let active=true;
    void fetch("/api/dinleme-servis-durumu",{cache:"no-store"}).then(async response=>{
      if(!response.ok)throw new Error(response.status===401?"Yapay zekâ ve nöral ses hizmetleri için giriş yapın.":"Servis durumu okunamadı.");
      return response.json() as Promise<{aiQuestions:boolean;neuralAudio:boolean}>;
    }).then(result=>{if(active)setServices(result);}).catch(error=>{if(active)setServiceNotice(error instanceof Error?error.message:"Servis durumu alınamadı.");});
    return ()=>{active=false;};
  },[]);
  useEffect(()=>()=>{if(previewObjectUrl.current)URL.revokeObjectURL(previewObjectUrl.current);},[]);
  const [questionsBusy,setQuestionsBusy] = useState(false);
  const [notice, setNotice] = useState("");
  const [savedDrafts,setSavedDrafts]=useState<SavedListeningDraft[]>([]);
  const [dragActive,setDragActive]=useState(false);
  const textFileInput=useRef<HTMLInputElement>(null);
  const draftFileInput=useRef<HTMLInputElement>(null);
  const draftsPanel=useRef<HTMLDetailsElement>(null);
  const [draftId,setDraftId]=useState("");
  const [draftName,setDraftName]=useState("");
  const [draftSaveStatus,setDraftSaveStatus]=useState<{ok:boolean;message:string}|null>(null);
  const [selectedDraftId,setSelectedDraftId]=useState("");
  // eslint-disable-next-line react-hooks/set-state-in-effect -- read saved browser-only listening drafts; localized legacy state synchronization.
  useEffect(()=>{try{setSavedDrafts(readListeningDrafts(localStorage.getItem(LOCAL_LISTENING_DRAFTS_KEY)));}catch{setNotice("Yerel taslak listesi okunamadı.");}},[]);
  const [pronunciationRules,setPronunciationRules] = useState("");
  const audioSignature=JSON.stringify({text,gender,speed,pauseMs,pitch,pronunciationRules});
  const currentAudioPreview=previewSignature===audioSignature?neuralPreview:"";
  const playback = useRef({generation:0,chunks:[] as string[],index:0,voice:null as SpeechSynthesisVoice|null});
  const [speechProgress,setSpeechProgress] = useState("");

  // Return from paper preferences/preview must restore the unsaved text and all answers.
  // Explicit archive reopen wins over the previous workspace.
  useEffect(()=>{
    let active=true;
    queueMicrotask(()=>{
      if(!active)return;
      try{
      const archived=sessionStorage.getItem(LISTENING_REOPEN_KEY);
      if(archived){
        const draft=parseListeningDraft(archived);
        setTitle(draft.title);setTextTitle(draft.textTitle||"");setDraftId("");setDraftName("");setGrade(draft.grade);setText(draft.text);setSpeed(draft.speed);
        setGender(draft.gender||"female");setVoiceURI(draft.voiceURI);setItems(draft.questions);setStep(2);
        setNotice("Arşivdeki sınavın ayrı bir düzenleme kopyası açıldı. Orijinal sınav değişmeyecek.");
        sessionStorage.removeItem(LISTENING_REOPEN_KEY);
      }else{
        const saved=parseListeningWorkspace(sessionStorage.getItem(LISTENING_WORKSPACE_KEY));
        if(saved){
          const {draft}=saved;
          setTitle(draft.title);setTextTitle(draft.textTitle||"");setGrade(draft.grade);setText(draft.text);setSpeed(draft.speed);
          setGender(draft.gender||"female");setVoiceURI(draft.voiceURI);setItems(draft.questions);setStep(saved.step);
          setPauseMs(saved.pauseMs);setPitch(saved.pitch);setPronunciationRules(saved.pronunciationRules);
          setDraftId(saved.draftId);setDraftName(saved.draftName);
        }
      }
    }catch{setNotice("Önceki çalışma okunamadı. Taslaklarım bölümünden kayıtlı çalışmayı açabilirsiniz.");}
      finally{if(active)setWorkspaceLoaded(true);}
    });
    return ()=>{active=false;};
  },[]);
  useEffect(()=>{
    if(!workspaceLoaded)return;
    try{
      sessionStorage.setItem(LISTENING_WORKSPACE_KEY,JSON.stringify({
        draft:{title,textTitle,grade,text,speed,gender,voiceURI,questions:items},
        step,pauseMs,pitch,pronunciationRules,draftId,draftName
      }));
    }catch{ /* Storage may be disabled; explicit JSON export remains available. */ }
  },[workspaceLoaded,title,textTitle,grade,text,speed,gender,voiceURI,items,step,pauseMs,pitch,pronunciationRules,draftId,draftName]);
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
  function stopSpeaking() {
    playback.current.generation++;
    window.speechSynthesis?.cancel();
    setPlaying(false);
    setSpeechProgress("");
  }
  function speakChunk(index:number,rate:number) {
    const state=playback.current;
    if(index>=state.chunks.length){setPlaying(false);setSpeechProgress("");return;}
    state.index=index;
    const generation=++state.generation;
    const utterance=new SpeechSynthesisUtterance(state.chunks[index]);
    utterance.lang="tr-TR";
    utterance.rate=rate;
    utterance.voice=state.voice;
    utterance.onend=()=>{
      if(playback.current.generation===generation)speakChunk(index+1,rate);
    };
    utterance.onerror=event=>{
      if(playback.current.generation!==generation || event.error==="canceled" || event.error==="interrupted")return;
      setPlaying(false);
      setNotice("Seslendirme tamamlanamadı. Türkçe ses paketini ve bağlantıyı kontrol edin.");
    };
    setSpeechProgress(`${index+1} / ${state.chunks.length} bölüm`);
    window.speechSynthesis.speak(utterance);
  }
  function changeSpeed(next:number) {
    setSpeed(next);
    if(!playing || !playback.current.chunks.length)return;
    const index=playback.current.index;
    playback.current.generation++;
    window.speechSynthesis.cancel();
    // Restart just the current sentence, not the whole listening text.
    speakChunk(index,next);
    setNotice("Yeni hız uygulandı. Geçerli cümle başından yeniden okunuyor.");
  }
  function speak() {
    if(!text.trim())return setNotice("Önce dinleme metni ekleyin.");
    if(!("speechSynthesis" in window))return setNotice("Bu tarayıcı seslendirmeyi desteklemiyor.");
    const voice=voices.find(v=>v.voiceURI===voiceURI && voiceGenderFromName(v.name)===gender);
    if(!voice)return setNotice("Seçilen cinsiyette uygun Türkçe ses bulunamadı.");
    try {
      const chunks=speechChunks(applyPronunciationRules(text,parsePronunciationRules(pronunciationRules)));
      if(!chunks.length)return setNotice("Okunacak metin bulunamadı.");
      stopSpeaking();
      playback.current.chunks=chunks;
      playback.current.voice=voice;
      setNotice("");
      setPlaying(true);
      speakChunk(0,speed);
    }catch(error){setNotice(error instanceof Error?error.message:"Okunuş düzeltmeleri geçersiz.");}
  }
  function newManualQuestions(includeVocabulary = true) {
    if (items.length && !window.confirm("Mevcut soruların yerine boş, düzenlenebilir beş soru açılsın mı?")) return;
    setItems([
      ...Array.from({length:includeVocabulary?4:5},()=>({id:makeId(),type:"Kısa cevaplı" as const,question:"",answer:"",evidence:""})),
      ...(includeVocabulary?[{id:makeId(),type:"Sözcük anlamı" as const,question:"Anlamları verilen sözcükleri dinlediğiniz metinden bularak yazınız.",answer:"",evidence:"",format:"definition" as const,words:Array.from({length:4},()=>({meaning:"",word:""}))}]:[])
    ]);
    setStep(2);
    setNotice(includeVocabulary?"Dört kısa cevaplı ve bir sözcük sorusunu düzenleyin. Soru sırasını değiştirebilirsiniz.":"Beş kısa cevaplı soru düzenlemeye hazır.");
  }
  async function generateAiQuestions() {
    if(!text.trim()) return setNotice("Önce metni girin.");
    if(items.length && !window.confirm("Mevcut soru taslaklarının yerine yapay zekâ önerileri yüklensin mi?")) return;
    setQuestionsBusy(true);setNotice("");
    try{
      const endpoint=localAi?.desktop?"/api/dinleme-soru-yerel":"/api/dinleme-soru";
      const response=await fetch(endpoint,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({text,grade})});
      const data=await response.json().catch(()=>({error:"Soru servisi yanıtı okunamadı."}));
      if(!response.ok)throw new Error(data.error||"Soru önerileri oluşturulamadı.");
      if(!Array.isArray(data.questions) || data.questions.length!==5)throw new Error("Servis beş soru döndürmedi. Çevrimdışı taslak veya elle soru hazırlama seçeneğini kullanın.");
      setItems(data.questions.map((q:ListeningQuestion)=>({...q,id:makeId()})));
      setStep(2);
      setNotice(localAi?.desktop?"Ücretsiz yerel Qwen3 soruları hazırlandı. Türkçe denetimi ve cevapları öğretmen olarak kontrol edin.":"Metindeki dayanaklara göre öneriler oluşturuldu. Soruları ve cevapları öğretmen olarak kontrol edin.");
    }catch(error){setNotice(`${error instanceof Error?error.message:"Sorular oluşturulamadı."} Elle soru hazırlayabilir veya çevrimdışı taslak oluşturabilirsiniz.`);}
    finally{setQuestionsBusy(false);}
  }
  async function prepareNeuralAudio(download=false) {
    if(!text.trim())return setNotice("Önce metin girin.");
    setMp3Busy(true);setNotice("");
    try {
      let url=currentAudioPreview;
      if(!url){
        const response=await fetch("/api/dinleme-ses",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({text,gender,speed,pauseMs,pitch,pronunciationRules})});
        if(!response.ok){
          const result=await response.json().catch(()=>({error:"Ses servisi yanıtı alınamadı."}));
          throw new Error(result.error||"Doğal ses oluşturulamadı.");
        }
        const blob=await response.blob();
        if(!blob.size)throw new Error("Ses servisi boş dosya döndürdü.");
        if(previewObjectUrl.current)URL.revokeObjectURL(previewObjectUrl.current);
        url=URL.createObjectURL(blob);
        previewObjectUrl.current=url;
        setNeuralPreview(url);
        setPreviewSignature(audioSignature);
      }
      if(download){
        const link=document.createElement("a");link.href=url;link.download="dinleme-sinavi.mp3";link.click();
        setNotice("Doğal ses MP3 dosyası indirmeye hazırlandı.");
      } else setNotice("Doğal ses hazır. Dinleyip ardından indirebilirsiniz.");
    }catch(error){setNotice(error instanceof Error?error.message:"MP3 oluşturulamadı.");}
    finally{setMp3Busy(false);}
  }
  async function makeVoxAudio(format:"wav"|"mp3") {
    if(!text.trim())return setNotice("Önce dinleme metni ekleyin.");
    const requestedSignature=voxSignature;
    const controller=new AbortController();voxAbort.current=controller;
    setVoxBusy(true);setVoxProgress("Yerel ses motoru çalışıyor. İlk üretim birkaç dakika sürebilir.");setNotice("");
    try{
      const response=await fetch("/api/dinleme-vox",{method:"POST",headers:{"Content-Type":"application/json"},signal:controller.signal,
        body:JSON.stringify({text,voice:voxVoice,pauseMs,format})});
      if(!response.ok){const error=await response.json().catch(()=>({error:"Ses motorundan yanıt alınamadı."}));throw Error(error.error||"VoxCPM2 ses üretemedi.");}
      const blob=await response.blob();if(!blob.size)throw Error("Boş ses dosyası döndürüldü.");
      if(voxUrl.current)URL.revokeObjectURL(voxUrl.current);
      const url=URL.createObjectURL(blob);voxUrl.current=url;setVoxAudio(url);setVoxAudioSignature(requestedSignature);
      const link=document.createElement("a");link.href=url;link.download=`dinleme-vox.${format}`;link.click();
      setNotice(`VoxCPM2 ${format.toUpperCase()} hazır. Dinleyip telaffuzu öğretmen olarak kontrol edin.`);
    }catch(error){if(!controller.signal.aborted)setNotice(error instanceof Error?error.message:"Yerel ses üretilemedi.");}
    finally{if(voxAbort.current===controller)voxAbort.current=null;setVoxBusy(false);setVoxProgress("");}
  }
  async function loadFile(file?: File) {
    if (!file) return;
    const allowed = /\.(txt|md|markdown|docx|pdf)$/i;
    if (!allowed.test(file.name)) return setNotice("Desteklenen metin dosyaları: TXT, DOCX, PDF, MD. Eski .doc belgelerini Word ile DOCX olarak kaydedin.");
    const limit = /\.pdf$/i.test(file.name) ? 10 * 1024 * 1024 : 3 * 1024 * 1024;
    if (file.size > limit) return setNotice(`Dosya çok büyük (sınır: ${limit / 1024 / 1024} MB).`);
    try {
      let extracted: string;
      if (/\.(txt|md|markdown)$/i.test(file.name)) {
        extracted = await file.text();
      } else if (/\.docx$/i.test(file.name)) {
        const mammoth = await import("mammoth");
        const result = await mammoth.extractRawText({arrayBuffer:await file.arrayBuffer()});
        extracted = result.value;
      } else {
        const pdfjs = await import("pdfjs-dist");
        pdfjs.GlobalWorkerOptions.workerSrc = "/exam-pdf.worker.min.mjs";
        const task = pdfjs.getDocument({data:new Uint8Array(await file.arrayBuffer())});
        const pdf = await task.promise;
        try {
          if(pdf.numPages>30)throw new Error("PDF en fazla 30 sayfa olabilir.");
          const pages:string[]=[];
          for(let i=1;i<=pdf.numPages;i++){
            const content=await (await pdf.getPage(i)).getTextContent();
            pages.push(content.items.map(item=>"str" in item ? item.str + (item.hasEOL ? "\n" : " ") : "").join(""));
          }
          extracted=pages.join("\n\n");
        } finally {await task.destroy();}
      }
      const normalized=extracted.replace(/\r\n?/g,"\n").trim();
      if (!normalized) return setNotice("Belgede seçilebilir metin bulunamadı. Taranmış PDF için önce OCR ile metne dönüştürün.");
      if (normalized.length > 12000) return setNotice("Metin 12.000 karakter sınırını aşıyor. Kısaltıp yeniden deneyin; mevcut metin korunuyor.");
      if ((text.trim() || items.length) && !window.confirm("Mevcut dinleme metni ve sorular yerine yeni dosya yüklensin mi? Kaydedilmemiş değişiklikler kaybolur."))return;
      stopSpeaking();setText(normalized);setItems([]);
      setNotice(`“${file.name}” dosyasından ${normalized.length} karakter yüklendi. Soruları yeniden oluşturabilirsiniz.`);
    } catch (error) {
      setNotice(error instanceof Error ? `Dosya okunamadı: ${error.message}` : "Dosya okunamadı. TXT, DOCX veya metin içeren PDF deneyin.");
    }
  }
  function handleTextDrop(event:DragEvent<HTMLDivElement>){
    event.preventDefault();setDragActive(false);
    const dropped=event.dataTransfer.files[0];
    if(dropped){void loadFile(dropped);return;}
    const droppedText=event.dataTransfer.getData("text/plain");
    if(droppedText){
      if(droppedText.length>12000)return setNotice("Metin 12.000 karakter sınırını aşıyor.");
      if((text.trim()||items.length)&&!window.confirm("Mevcut dinleme metni ve sorular değiştirilsin mi?"))return;
      setText(droppedText);setItems([]);setNotice("Metin eklendi.");
    }
  }
  function currentDraft(){return {title,textTitle,grade,text,speed,gender,voiceURI,questions:items};}
  function saveLocalDraft(){
    setDraftSaveStatus(null);
    try {
      const draft=parseListeningDraft(JSON.stringify(currentDraft()));
      const name=(draftName.trim()||textTitle.trim()||title.trim()).slice(0,200);
      if(!name){setDraftSaveStatus({ok:false,message:"Taslağa bir ad verin."});return;}
      const id=draftId||crypto.randomUUID();
      const next=upsertListeningDraft(readListeningDrafts(localStorage.getItem(LOCAL_LISTENING_DRAFTS_KEY)),{id,name,updatedAt:new Date().toISOString(),draft});
      localStorage.setItem(LOCAL_LISTENING_DRAFTS_KEY,JSON.stringify(next));
      // Do not report success unless the browser actually retained the record.
      const verified=readListeningDrafts(localStorage.getItem(LOCAL_LISTENING_DRAFTS_KEY));
      if(!verified.some(item=>item.id===id))throw new Error("Taslak kaydedildiği doğrulanamadı. Tarayıcı depolama ayarlarını kontrol edin.");
      const wasUpdate=Boolean(draftId);
      setSavedDrafts(verified);setDraftId(id);setSelectedDraftId(id);setDraftName(name);
      const savedTime=new Date().toLocaleTimeString("tr-TR",{hour:"2-digit",minute:"2-digit"});
      setDraftSaveStatus({ok:true,message:`✓ “${name}” ${wasUpdate?"güncellendi":"kaydedildi"} · ${savedTime}. Taslaklarım bölümünden yeniden açabilirsiniz.`});
      setNotice("");
    }catch(error){setDraftSaveStatus({ok:false,message:`Kaydedilemedi: ${error instanceof Error?error.message:"Tarayıcı depolama alanını kontrol edin."}`});}
  }
  function openLocalDraft(){
    const selected=savedDrafts.find(d=>d.id===selectedDraftId);
    if(!selected)return setNotice("Açmak için bir taslak seçin.");
    if((text.trim()||items.length)&&!window.confirm("Mevcut çalışmanın yerine seçili taslak açılsın mı? Kaydedilmemiş değişiklikler kaybolur."))return;
    try {
      const draft=parseListeningDraft(JSON.stringify(selected.draft));
      stopSpeaking();setTitle(draft.title);setTextTitle(draft.textTitle||"");setGrade(draft.grade);
      setText(draft.text);setSpeed(draft.speed);setGender(draft.gender||"female");setVoiceURI(draft.voiceURI);setItems(draft.questions);
      setDraftId(selected.id);setDraftName(selected.name);setStep(2);
      setNotice("Taslak açıldı. Kaldığınız yerden düzenlemeye devam edebilirsiniz.");
    }catch(error){setNotice(error instanceof Error?error.message:"Taslak açılamadı.");}
  }
  function deleteLocalDraft(){
    const selected=savedDrafts.find(d=>d.id===selectedDraftId);
    if(!selected||!window.confirm(`“${selected.name}” taslağı bu cihazdan silinsin mi?`))return;
    try {
      const next=savedDrafts.filter(item=>item.id!==selected.id);
      localStorage.setItem(LOCAL_LISTENING_DRAFTS_KEY,JSON.stringify(next));
      setSavedDrafts(next);setSelectedDraftId("");if(draftId===selected.id)setDraftId("");
      setNotice("Taslak bu cihazdan silindi.");
    }catch{setNotice("Taslak silinemedi.");}
  }
  async function restoreDraft(file?: File) {
    if (!file) return;
    if (file.size > 1024 * 1024) return setNotice("Taslak dosyası 1 MB sınırını aşıyor.");
    try {
      const draft = parseListeningDraft(await file.text());
      if ((text.trim() || items.length) && !window.confirm("Mevcut çalışmanın yerine yüklenen taslak açılsın mı?")) return;
      window.speechSynthesis?.cancel();
      setPlaying(false);
      setTitle(draft.title);setTextTitle(draft.textTitle || "");setDraftId("");setDraftName("");setGrade(draft.grade);setText(draft.text);
      setSpeed(draft.speed);setGender(draft.gender || "female");setVoiceURI(draft.voiceURI);setItems(draft.questions);setStep(2);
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
    if (!window.confirm("Beş soru kaydedilmeden Sınav Merkezi kâğıt ön izlemesinde açılacak. Devam edilsin mi?")) return;
    try {
      // Save synchronously before the full page navigation, even if an effect has not run yet.
      sessionStorage.setItem(LISTENING_WORKSPACE_KEY,JSON.stringify({
        draft:currentDraft(),step:2,pauseMs,pitch,pronunciationRules,draftId,draftName
      }));
      sessionStorage.setItem("ogretmen-asistani:listening-transfer:v1", JSON.stringify(currentDraft()));
      window.location.assign("/dinleme-sinavi/kagit");
    } catch {
      setNotice("Aktarım hazırlanamadı. Tarayıcı oturum depolamasını kontrol edin.");
    }
  }
  const btn = "ui-button ui-button-primary";
  const btnSecondary = "ui-button ui-button-secondary";
  const btnDanger = "ui-button ui-button-danger";
  const wizardSteps = [
    { id: "text", title: "Metin & dosya", description: "Başlık, sınıf ve taslak" },
    { id: "audio", title: "Seslendirme", description: "Tarayıcı, nöral veya yerel ses" },
    { id: "questions", title: "Sorular", description: items.length ? `${items.length} soru hazır` : "Üret veya elle yaz" },
    { id: "paper", title: "Kâğıt düzeni", description: "Sınav kâğıdı ön izleme" },
  ];
  return <main className="mx-auto w-full space-y-5 p-5 text-slate-900">
    <PageHeader
      title="Dinleme Sınavı Oluştur"
      icon="guidance"
      description="Metni ekleyin, seslendirme motorunu seçin ve soruları adım adım Sınav Merkezi kâğıdına aktarın."
      actions={
        <>
          <Link href="/sinavlar" className={btnSecondary}>← Sınav Merkezi</Link>
          <button type="button" className={btnSecondary} onClick={()=>{draftsPanel.current?.setAttribute("open", "");draftsPanel.current?.scrollIntoView({behavior:"smooth",block:"start"});}}>Taslaklarım ({savedDrafts.length})</button>
        </>
      }
    />
    <div className="print:hidden">
      <StepFlowBar
        steps={wizardSteps}
        currentIndex={activeStepIndex}
        onSelect={(idx) => {
          if (idx === 3) {
            if (questionsReadyForPrint(items) && text.trim()) transferToExamCenter();
            else setNotice("Kâğıt düzenine geçmek için önce metni ve soruları tamamlayın.");
          } else {
            setStepIndex(idx);
          }
        }}
        ariaLabel="Dinleme sınavı hazırlama adımları"
      />
    </div>
    {notice && <p role="status" className="rounded-xl border border-amber-300 bg-amber-50 p-3 text-sm print:hidden">{notice}</p>}
    {step===1 && subStep==="text" && <section className="ui-panel space-y-4 print:hidden">
      <details ref={draftsPanel} id="dinleme-taslaklarim" className="ui-disclosure scroll-mt-4 print:hidden">
        <summary className="ui-disclosure-title">Taslaklarım · {savedDrafts.length} kayıt</summary>
        <div className="space-y-3">
          <p className="text-xs text-slate-600">Bu kayıtlar yalnızca bu tarayıcıda tutulur; başka cihazda görünmez. Başka bilgisayara taşımak için JSON indirme/yükleme seçeneğini kullanın.</p>
          <div className="flex flex-wrap gap-2">
            <select aria-label="Kaydedilmiş dinleme sınavı taslağı" className="min-w-64 flex-1 border p-2 text-sm" value={selectedDraftId} onChange={e=>setSelectedDraftId(e.target.value)}><option value="">Taslak seçiniz</option>{savedDrafts.map(item=><option key={item.id} value={item.id}>{item.name} · {new Date(item.updatedAt).toLocaleString("tr-TR")}</option>)}</select>
            <button type="button" className={btnSecondary} disabled={!selectedDraftId} onClick={openLocalDraft}>Seçili taslağı aç</button>
            <button type="button" className={btnDanger} disabled={!selectedDraftId} onClick={deleteLocalDraft}>Taslağı sil</button>
          </div>
        </div>
      </details>
      {items.length>0 && <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-indigo-200 bg-indigo-50 p-3"><span className="text-sm text-indigo-900">{items.length} soru, cevap ve düzenlemeniz korunuyor.</span><button type="button" className={btn} onClick={()=>setStep(2)}>Soruları düzenlemeye dön →</button></div>}
      <div className="grid gap-3 sm:grid-cols-3">
        <label className="text-sm font-medium">Sınav başlığı<input className="mt-1 w-full border p-2 text-sm" value={title} onChange={e=>setTitle(e.target.value)}/></label>
        <label className="text-sm font-medium">Dinleme metninin başlığı<input className="mt-1 w-full border p-2 text-sm" value={textTitle} onChange={e=>setTextTitle(e.target.value)} placeholder="Örneğin: Sorumluluk Bilinci"/></label>
        <label className="text-sm font-medium">Sınıf<select className="mt-1 w-full border p-2 text-sm" value={grade} onChange={e=>setGrade(Number(e.target.value))}>{[5,6,7,8].map(n=><option key={n}>{n}</option>)}</select></label>
      </div>
      <div className={`rounded-xl border-2 border-dashed p-3 transition-colors ${dragActive ? "border-indigo-600 bg-indigo-50" : "border-slate-300 bg-slate-50/50"}`}
        onDragEnter={e=>{e.preventDefault();setDragActive(true);}}
        onDragOver={e=>{e.preventDefault();e.dataTransfer.dropEffect="copy";setDragActive(true);}}
        onDragLeave={e=>{e.preventDefault();if(!e.currentTarget.contains(e.relatedTarget as Node))setDragActive(false);}}
        onDrop={handleTextDrop}>
        <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
          <label htmlFor="listening-text" className="text-sm font-semibold">Dinleme metni</label>
          <div className="flex flex-wrap gap-2">
            <button type="button" className={btnSecondary} onClick={()=>textFileInput.current?.click()}>Dosyadan metin ekle</button>
            <button type="button" className={btnSecondary} onClick={()=>draftFileInput.current?.click()}>JSON taslağı içe aktar</button>
          </div>
        </div>
        <textarea id="listening-text" className="w-full border border-slate-300 bg-white p-3 text-sm focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-200" rows={10} value={text} onChange={e=>{setText(e.target.value);if(items.length)setNotice("Metin değişti. Mevcut sorular ve cevaplar korundu; kaynak dayanaklarını yeniden kontrol edin.");}} placeholder="Metni buraya yazın, yapıştırın veya bir dosyayı bu alana sürükleyin."/>
        <p className="mt-2 text-xs text-slate-600">TXT, Word (DOCX), PDF ve Markdown (MD) dosyalarını buraya sürükleyip bırakabilirsiniz. Tahmini okuma süresi: <strong>{Math.floor(seconds/60)} dk {seconds%60} sn</strong> · hedef 3–4 dakika {seconds > 0 && (seconds < 180 || seconds > 240) ? "· Hedef aralığın dışında" : ""}</p>
        <input ref={textFileInput} aria-label="Dinleme metni dosyası seç" type="file" accept=".txt,.docx,.pdf,.md,.markdown,text/plain,application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document" className="sr-only" onChange={e=>{void loadFile(e.target.files?.[0]);e.target.value="";}}/>
        <input ref={draftFileInput} aria-label="JSON dinleme taslağı seç" type="file" accept=".json,application/json" className="sr-only" onChange={e=>{void restoreDraft(e.target.files?.[0]);e.target.value="";}}/>
      </div>
      <TurkishLanguageAudit value={text} label="Dinleme metni" onApply={updated=>{setText(updated);if(items.length)setNotice("Metin düzeltildi. Sorular ve cevaplar korundu; dayanakları kontrol edin.");}}/>
      <StepNavFooter
        currentIndex={0}
        totalSteps={4}
        onPrev={() => {}}
        onNext={() => setSubStep("audio")}
        nextLabel="Seslendirmeye geç →"
        center={<span>Tahmini süre: <strong>{Math.floor(seconds/60)} dk {seconds%60} sn</strong></span>}
      />
    </section>}
    {step===1 && subStep==="audio" && <section className="ui-panel space-y-4 print:hidden">
      <div className="ui-menu-tabs" role="tablist" aria-label="Seslendirme motorları">
        <button type="button" role="tab" aria-selected={audioTab==="browser"} className={`ui-menu-tab${audioTab==="browser"?" is-active":""}`} onClick={()=>setAudioTab("browser")}>Tarayıcı Sesi</button>
        <button type="button" role="tab" aria-selected={audioTab==="neural"} className={`ui-menu-tab${audioTab==="neural"?" is-active":""}`} onClick={()=>setAudioTab("neural")}>Nöral MP3</button>
        {voxStatus?.desktop && <button type="button" role="tab" aria-selected={audioTab==="vox"} className={`ui-menu-tab${audioTab==="vox"?" is-active":""}`} onClick={()=>setAudioTab("vox")}>Yerel VoxCPM2</button>}
        <button type="button" role="tab" aria-selected={audioTab==="voicestudio"} className={`ui-menu-tab${audioTab==="voicestudio"?" is-active":""}`} onClick={()=>setAudioTab("voicestudio")}>Yerel VoiceStudio</button>
      </div>
      {audioTab==="browser" && <div className="space-y-4">
        <div className="grid gap-3 sm:grid-cols-3">
          <label className="text-sm font-medium">Ses cinsiyeti
            <select className="mt-1 w-full border p-2 text-sm" value={gender} onChange={e=>{const next=e.target.value as VoiceGender;setGender(next);setVoiceURI(pickVoice(voices,next)?.voiceURI||"");}}><option value="female">Kadın</option><option value="male">Erkek</option></select>
          </label>
          <label className="text-sm font-medium">Türkçe ses
            <select value={voiceURI} className="mt-1 w-full border p-2 text-sm" onChange={e=>setVoiceURI(e.target.value)}>{voices.filter(v=>voiceGenderFromName(v.name)===gender).length ? voices.filter(v=>voiceGenderFromName(v.name)===gender).map(v=><option key={v.voiceURI} value={v.voiceURI}>{v.name}</option>):<option value="">Uygun Türkçe ses bulunamadı</option>}</select>
          </label>
          <label className="text-sm font-medium">Okuma hızı: {speed.toFixed(2)}x
            <input type="range" min=".75" max="1.25" step=".05" className="mt-3 w-full" value={speed} onChange={e=>changeSpeed(Number(e.target.value))}/>
          </label>
        </div>
        <p className="text-sm">Tahmini süre: <strong>{Math.floor(seconds/60)} dk {seconds%60} sn</strong> · hedef 3–4 dakika {seconds > 0 && (seconds < 180 || seconds > 240) ? "· Hedef aralığın dışında" : ""}</p>
        {!voices.length && <p role="alert" className="text-sm text-amber-800">Bu cihazda kullanılabilir Türkçe ses yok. Sesli önizleme için işletim sisteminin Türkçe konuşma sesini yükleyin.</p>}
        <details className="ui-disclosure text-sm">
          <summary className="ui-disclosure-title">Yanlış okunan sözcüklerin telaffuzunu düzelt (isteğe bağlı)</summary>
          <div className="space-y-2">
            <p className="text-xs text-slate-600">Her satıra yazılış = okunuş yazın. Örnek: Ziyâ = Ziya. Sadece seslendirmede uygulanır; yazılı metin ve sınav soruları değişmez.</p>
            <textarea rows={3} className="w-full border p-2 text-sm" aria-label="Okunuş düzeltmeleri" placeholder="Ziyâ = Ziya" value={pronunciationRules} onChange={e=>setPronunciationRules(e.target.value)}/>
          </div>
        </details>
        {playing && <p role="status" className="text-xs text-slate-600">Seslendirme: {speechProgress}. Hız değişince geçerli cümle yeniden başlayacak.</p>}
        <div className="flex flex-wrap gap-2">
          <button type="button" className={btn} disabled={!pickVoice(voices,gender,voiceURI)} onClick={speak}>▶ Seslendir</button>
          <button type="button" className={btnSecondary} disabled={!playing} onClick={stopSpeaking}>■ Durdur</button>
        </div>
      </div>}
      {audioTab==="neural" && <div className="space-y-4">
        <div className="grid gap-3 rounded-xl border border-indigo-100 bg-indigo-50 p-4 sm:grid-cols-2">
          <label className="text-sm font-medium">Cümleler arası duraklama: {pauseMs} ms
            <input type="range" min="0" max="1000" step="50" value={pauseMs} onChange={e=>setPauseMs(Number(e.target.value))} className="mt-2 w-full"/>
          </label>
          <label className="text-sm font-medium">Nöral ses perdesi: {pitch>0?"+":""}{pitch}%
            <input type="range" min="-10" max="10" step="1" value={pitch} onChange={e=>setPitch(Number(e.target.value))} className="mt-2 w-full"/>
          </label>
          <p className="sm:col-span-2 text-xs text-slate-600">Bu ayarlar nöral MP3 için geçerlidir. Metin yalnız ses hazırlanırken sunucu üzerinden ses servisine iletilir.</p>
        </div>
        {serviceNotice&&<p role="status" className="text-xs text-amber-700">{serviceNotice}</p>}
        {services&&<p role="status" className="text-xs text-slate-600">Servis durumu: Nöral ses {services.neuralAudio?"yapılandırılmış":"henüz yapılandırılmamış"}.</p>}
        {currentAudioPreview&&<div className="rounded-xl border bg-white p-3"><p className="mb-2 text-sm font-semibold">Nöral ses önizlemesi</p><audio controls preload="metadata" className="w-full" src={currentAudioPreview}>Tarayıcınız ses önizlemesini desteklemiyor.</audio></div>}
        <div className="flex flex-wrap gap-2">
          <button type="button" className={btnSecondary} disabled={!text.trim()||mp3Busy} onClick={()=>void prepareNeuralAudio(false)}>{mp3Busy?"Hazırlanıyor…":"Doğal sesi hazırla ve dinle"}</button>
          <button type="button" className={btn} disabled={!text.trim()||mp3Busy} onClick={()=>void prepareNeuralAudio(true)}>{mp3Busy?"MP3 hazırlanıyor…":"MP3 indir (doğal ses)"}</button>
        </div>
      </div>}
      {audioTab==="vox" && voxStatus?.desktop && <section className="rounded-xl border border-violet-200 bg-violet-50 p-4 text-sm" aria-label="VoxCPM2 yerel seslendirme pilotu">
        <h3 className="font-semibold">Yerel VoxCPM2 — Deneysel seslendirme</h3>
        <p className="my-1 text-xs text-slate-600">Metin yalnızca bilgisayarınızdaki yerel motora gönderilir. Oluşturulan sesi yayımlamadan önce dinleyin.</p>
        <p role="status" className={voxStatus.available?"text-emerald-800":"text-amber-800"}>{voxStatus.reason}</p>
        <label className="mt-2 block font-medium">Anlatıcı sesi
          <select className="mt-1 w-full border bg-white p-2 text-sm" value={voxVoice} onChange={e=>setVoxVoice(e.target.value as PilotVoice)}>
            {Object.entries(PILOT_VOICES).map(([key,name])=><option key={key} value={key}>{name}</option>)}
          </select>
        </label>
        <p className="mt-2 text-xs text-slate-600">Cümle arası duraklama: {pauseMs} ms. Motor sayıların yazıyla yazılmasını ister.</p>
        <div className="mt-3 flex flex-wrap gap-2">
          <button type="button" className={btnSecondary} disabled={!voxStatus.available||voxBusy||!text.trim()} onClick={()=>void makeVoxAudio("wav")}>WAV üret ve dinle</button>
          <button type="button" className={btn} disabled={!voxStatus.mp3||voxBusy||!text.trim()} onClick={()=>void makeVoxAudio("mp3")}>MP3 üret ve indir</button>
          <button type="button" className={btnSecondary} disabled={!voxBusy} onClick={()=>voxAbort.current?.abort()}>İptal et</button>
        </div>
        {voxProgress&&<p role="status" className="mt-2">{voxProgress}</p>}
        {!voxStatus.mp3&&<p className="mt-2 text-xs text-amber-800">MP3 için FFmpeg yolu ayrıca tanımlanmalıdır; WAV ön izlemesi kullanılabilir.</p>}
        {voxAudio&&voxAudioSignature===voxSignature&&<audio className="mt-2 w-full" controls src={voxAudio} preload="metadata" aria-label="VoxCPM2 ses önizlemesi"/>}
      </section>}
      {audioTab==="voicestudio" && <VoiceStudioPanel text={text} onNotice={setNotice} />}
      <StepNavFooter
        currentIndex={1}
        totalSteps={4}
        onPrev={() => setSubStep("text")}
        onNext={() => setStep(2)}
        prevLabel="← Metne dön"
        nextLabel="Sorulara geç →"
      />
    </section>}
    {step===2 && <section className="ui-panel space-y-4 print:hidden" id="dinleme-sorular">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="text-lg font-bold">3. Soruları oluştur ve düzenle · {grade}. sınıf</h2>
        <div className="flex flex-wrap gap-2">
          <button type="button" className={btnSecondary} disabled={!text.trim()} onClick={()=>{const pattern=proposeEvidenceQuestions(text).slice(0,4);const draft=draftListeningQuestions(text);setItems([...pattern,...Array.from({length:Math.max(0,4-pattern.length)},(_,i)=>draft.filter(q=>q.type==="Kısa cevaplı")[i]||{id:`empty-${i}`,type:"Kısa cevaplı" as const,question:"",answer:"",evidence:""}),...draft.filter(q=>q.type==="Sözcük anlamı")].map(q=>({...q,id:makeId()})));setNotice(pattern.length ? `${pattern.length} kısa cevaplı soru metindeki açık bilgilerden önerildi. Diğer soruları ve sözcük anlamlarını öğretmen kontrol etmelidir.` : "Metinde güvenilir otomatik soru kalıbı bulunamadı. Soru alanlarını öğretmen doldurmalıdır.");}}>Çevrimdışı taslak üret</button>
          <button type="button" className={btnSecondary} onClick={()=>newManualQuestions(true)}>Elle soru hazırla</button>
          <button type="button" className={btn} disabled={!text.trim()||questionsBusy||(!localAi?.desktop&&services?.aiQuestions===false)} onClick={()=>void generateAiQuestions()}>{questionsBusy?"Sorular hazırlanıyor…":localAi?.desktop?"Ücretsiz Qwen3 ile soru öner":"Yapay zekâ ile soru öner"}</button>
        </div>
      </div>
      {localAi?.desktop&&<div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-sm">
        <span><strong>Yerel Qwen3 4B:</strong> {localAi.reason}</span>
        <button type="button" className={btnSecondary} disabled={localAiLoading} onClick={()=>void refreshLocalAi()}>{localAiLoading?"Kontrol ediliyor…":"Bağlantıyı kontrol et"}</button>
      </div>}
      <p className="text-sm text-slate-600">Dört kısa cevaplı ve bir adet dört-beş sözcüklü anlam/bulmaca sorusu hazırlayın.</p>
      {!items.length && <button type="button" className={btn} onClick={()=>newManualQuestions()}>+ Beş soruyu elle hazırla</button>}
      <p className="mb-4 text-sm text-slate-600">Burada yalnızca soruları düzenleyin. Sınav kâğıdı mevcut Sınav Merkezi üzerinden hazırlanır.</p>
      {items.map((item,i)=><div key={item.id} className="mb-5 rounded-lg border p-3">
        <div className="mb-2 flex justify-between gap-2"><strong>{i+1}. {item.type}</strong><div className="flex flex-wrap gap-2"><button type="button" aria-label={`${i+1}. soruyu yukarı taşı`} disabled={i===0} className={btnSecondary} onClick={()=>setItems(current=>{const next=[...current];[next[i-1],next[i]]=[next[i],next[i-1]];return next;})}>↑ Yukarı</button><button type="button" aria-label={`${i+1}. soruyu aşağı taşı`} disabled={i===items.length-1} className={btnSecondary} onClick={()=>setItems(current=>{const next=[...current];[next[i],next[i+1]]=[next[i+1],next[i]];return next;})}>↓ Aşağı</button><button type="button" className={btnDanger} onClick={()=>setItems(current=>current.filter(q=>q.id!==item.id))}>Soruyu kaldır</button></div></div>
        {item.type === "Sözcük anlamı" && <div className="mb-3 space-y-3">
          <label className="block text-sm">Sözcük sorusu biçimi<select className="mt-1 w-full rounded border p-2" value={item.format==="crossword"?"crossword":"definition"} onChange={e=>setItems(current=>current.map(q=>q.id===item.id?{...q,format:e.target.value as "definition"|"crossword"}:q))}><option value="definition">Anlamları ver, sözcükleri yazdır</option><option value="crossword">Kesişen kare bulmaca</option></select></label>
          <p className="text-sm text-slate-600">Bu bölüm tek sorudur. 4 veya 5 sözcüğün anlamını verin; öğrenciler sözcükleri yazsın veya bulmacaya yerleştirsin.</p>
          {(item.words||[]).map((entry,j)=><div key={j} className="grid gap-2 rounded border p-2 sm:grid-cols-2">
            <div className="space-y-2"><label className="block text-sm">{j+1}. Anlam / bulmaca ipucu<input className="mt-1 w-full rounded border p-2" value={entry.meaning} onChange={e=>setItems(current=>current.map(q=>q.id===item.id?{...q,words:(q.words||[]).map((w,k)=>k===j?{...w,meaning:e.target.value}:w)}:q))}/></label>
            <TurkishLanguageAudit value={entry.meaning} label={`${j+1}. sözcüğün anlamı`} onApply={updated=>setItems(current=>current.map(q=>q.id===item.id?{...q,words:(q.words||[]).map((w,k)=>k===j?{...w,meaning:updated}:w)}:q))}/></div>
            <label className="text-sm">{j+1}. Doğru sözcük<input className="mt-1 w-full rounded border p-2" value={entry.word} onChange={e=>setItems(current=>current.map(q=>q.id===item.id?{...q,words:(q.words||[]).map((w,k)=>k===j?{...w,word:e.target.value}:w)}:q))}/></label>
          </div>)}
          <div className="flex flex-wrap gap-2">
            <button type="button" className={btnSecondary} disabled={(item.words?.length||0)>=5} onClick={()=>setItems(current=>current.map(q=>q.id===item.id?{...q,words:[...(q.words||[]),{meaning:"",word:""}]}:q))}>+ Beşinci sözcük</button>
            <button type="button" className={btnSecondary} disabled={(item.words?.length||0)<=4} onClick={()=>setItems(current=>current.map(q=>q.id===item.id?{...q,words:(q.words||[]).slice(0,4)}:q))}>5&apos;ten 4&apos;e indir</button>
          </div>
        </div>}
        <label className="block text-sm">Soru<textarea rows={2} className={`mt-1 w-full rounded border p-2 ${item.questionBold ? "font-bold" : ""}`} value={item.question} onChange={e=>update(item.id,"question",e.target.value)}/></label>
        <label className="mt-2 inline-flex cursor-pointer items-center gap-2 rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-sm"><input type="checkbox" checked={item.questionBold === true} onChange={e=>setItems(current=>current.map(q=>q.id===item.id?{...q,questionBold:e.target.checked}:q))}/><strong>Kalın (B)</strong> — Soru cümlesini kâğıtta kalın yaz</label>
        <TurkishLanguageAudit value={item.question} label="Soru kökü" mode="question" grade={grade} onApply={updated=>update(item.id,"question",updated)}/>
        {item.type === "Kısa cevaplı" && <QuestionStemAssistant question={item.question} answer={item.answer} evidence={item.evidence} text={text} grade={grade} enabled={localAi?.desktop===true&&localAi.available===true} onApply={updated=>update(item.id,"question",updated)}/>}
        <p className="my-2 rounded bg-slate-50 p-2 text-xs"><strong>Metindeki dayanak:</strong> {item.evidence || "Öğretmen tarafından eklendi"}</p>
        {item.type !== "Sözcük anlamı" && <label className="block text-sm">Cevap<textarea rows={2} className="mt-1 w-full rounded border p-2" value={item.answer} onChange={e=>update(item.id,"answer",e.target.value)}/></label>}
      </div>)}
      <div className="mb-4 flex flex-wrap items-end gap-2 rounded-xl border border-indigo-100 bg-indigo-50 p-3">
        <label className="min-w-48 flex-1 text-sm">Taslak adı<input className="mt-1 w-full rounded border p-2" value={draftName} onChange={e=>setDraftName(e.target.value)} placeholder="Örneğin: 5/A Ziyâ Paşa dinleme"/></label>
        <button type="button" className={btn} onClick={saveLocalDraft}>💾 Taslağı kaydet</button>
        {draftSaveStatus && <p role="status" aria-live="polite" className={`w-full rounded-lg border px-3 py-2 text-sm font-semibold ${draftSaveStatus.ok?"border-emerald-300 bg-emerald-50 text-emerald-900":"border-red-300 bg-red-50 text-red-900"}`}>{draftSaveStatus.message}</p>}
        <span className="w-full text-xs text-slate-600">Sorular ve cevaplar henüz tamamlanmamış olsa da kaydedebilirsiniz. Aynı taslağı tekrar kaydederseniz güncellenir.</span>
      </div>
      <div className="flex flex-wrap gap-2">
        <button type="button" className={btnSecondary} disabled={items.length>=5} onClick={()=>setItems(current=>[...current,{id:makeId(),type:"Kısa cevaplı",question:"",answer:"",evidence:""}])}>+ Kısa cevaplı soru ekle</button>
        <button type="button" className={btnSecondary} onClick={()=>newManualQuestions(true)}>4 kısa cevap + 1 sözcük şablonu</button>
        <button type="button" className={btnSecondary} onClick={()=>newManualQuestions(false)}>5 kısa cevaplı şablon</button>
        <button type="button" className={btn} disabled={!questionsReadyForPrint(items)} onClick={transferToExamCenter}>3. Kâğıt düzenine geç →</button>
        <button type="button" className={btnSecondary} onClick={()=>{const blob=new Blob([JSON.stringify(currentDraft(),null,2)],{type:"application/json"});const url=URL.createObjectURL(blob);const a=document.createElement("a");a.href=url;a.download="dinleme-sinavi-taslak.json";a.click();URL.revokeObjectURL(url);}}>Taslağı indir (JSON)</button>
      </div>
      <p className="mt-3 text-xs text-slate-600">Dört veya beş sözcük, tek bir anlam sorusu veya kesişen bulmaca olarak aktarılır. Kesişme sağlanamazsa aktarım uyarır. Sorular onaysız taslak olarak aktarılır; mevcut sınav hazırlama ve yazdırma akışı kullanılır.</p>
      <StepNavFooter
        currentIndex={2}
        totalSteps={4}
        onPrev={() => { setStep(1); setSubStep("audio"); }}
        onNext={transferToExamCenter}
        prevLabel="← Seslendirmeye dön"
        nextLabel="Kâğıt düzenine geç →"
        nextDisabled={!questionsReadyForPrint(items)}
      />
    </section>}
  </main>;
}
