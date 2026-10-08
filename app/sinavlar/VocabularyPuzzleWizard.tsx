"use client";
import { useState } from "react";
import type { Question } from "./model";
import type { PuzzleEntry, QuestionLayout } from "./question-layout";
import { crossword, puzzleError } from "./question-puzzle";
import { isVocabularyQuestion, puzzleKey, puzzlePrompt, puzzleSeeds } from "./vocabulary-puzzle";

export default function VocabularyPuzzleWizard({ question, disabled, onApply, onRemove }: {
  question: Question; disabled?: boolean; onApply: (patch: Partial<Question>) => void; onRemove?: () => void;
}) {
  const [open, setOpen] = useState(false);
  const [entries, setEntries] = useState<PuzzleEntry[]>(() => puzzleSeeds(question));
  const [direction, setDirection] = useState<"puzzle-rows" | "puzzle-columns" | "puzzle-crossword">(
    () => question.layout?.kind === "puzzle-columns" ? "puzzle-columns" : question.layout?.kind === "puzzle-crossword" ? "puzzle-crossword" : "puzzle-rows"
  );
  const [prompt, setPrompt] = useState(() => question.layout?.kind.startsWith("puzzle-") ? question.layout.prompt : puzzlePrompt(question));
  const [hideUnused, setHideUnused] = useState(question.layout?.hideUnusedPuzzleCells || false);
  const [clueSide, setClueSide] = useState<"left" | "right">(question.layout?.puzzleClueSide || "right");
  const [confirmed, setConfirmed] = useState(false);
  const [message, setMessage] = useState("");
  const [dictionary, setDictionary] = useState<Record<string,string[]>>({});
  const [loadingWord, setLoadingWord] = useState("");
  async function meaningsFor(word: string) {
    if (!word.trim() || loadingWord) return;
    setLoadingWord(word); setMessage("");
    try {
      const response = await fetch(`/api/tdk-sozluk?word=${encodeURIComponent(word.trim())}`, {signal:AbortSignal.timeout(15000)});
      const result = await response.json() as {meanings?:string[];error?:string};
      if (!response.ok || !Array.isArray(result.meanings) || !result.meanings.length) throw new Error(result.error || "TDK anlamı alınamadı.");
      setDictionary(previous=>({...previous,[word]:result.meanings!}));
      if (result.meanings.length === 1) {
        setEntries(previous=>previous.map(entry=>entry.answer===word ? {...entry,clue:result.meanings![0]} : entry));
        setConfirmed(false);
      } else setMessage("Bu sözcüğün birden fazla anlamı var. Metindeki kullanımına uygun anlamı seç.");
    } catch(error) {setMessage(error instanceof Error ? error.message : "TDK bağlantısı kurulamadı.");}
    finally {setLoadingWord("");}
  }
  if (!isVocabularyQuestion(question)) return null;
  const error = puzzleError(entries) || (!prompt.trim() ? "Bulmaca yönergesini doldur." : "") ||
    (direction === "puzzle-crossword" && !crossword(entries) ? "Bu sözcükler kesiştirilemedi. Soldan sağa veya yukarıdan aşağıya seç." : "") ||
    (!(question.points > 0) ? "Önce soru puanını belirle." : "");
  function update(index: number, patch: Partial<PuzzleEntry>) {
    setEntries(previous => previous.map((entry,i) => i===index ? { ...entry,...patch } : entry));
    setConfirmed(false); setMessage("");
  }
  function apply() {
    if (error || !confirmed || disabled) return;
    const layout: QuestionLayout = { ...question.layout, kind: direction, prompt, entries: [], hideUnusedPuzzleCells: hideUnused, puzzleClueSide: clueSide,
      imageLayout: question.layout?.imageLayout || "auto", puzzle: structuredClone(entries) };
    onApply({ layout, ...puzzleKey(entries,question.points), approved: question.approved });
    setMessage("Bulmaca bu sorunun cevap alanına yerleştirildi. Taslağı ön izleyebilirsin.");
  }
  return <div className="w-full rounded-xl border border-indigo-200 bg-indigo-50 p-3">
    <button type="button" disabled={disabled} className="font-semibold text-indigo-800" onClick={()=>setOpen(!open)}>
      {question.layout?.kind.startsWith("puzzle-") ? "Bulmacayı düzenle" : "Bu sözcük sorusu için bulmaca hazırla"} {open ? "▴" : "▾"}
    </button>
    {open && <fieldset disabled={disabled} className="mt-3 space-y-3">
      <p className="text-sm">Sözcükler ve varsa cevap anahtarındaki anlamları alındı. Boş kalan ipuçlarını veya cevapları tamamla. Bu işlem kazanımı değiştirmez.</p>
      <label className="block text-sm">Yerleşim
        <select className="ml-2 rounded border bg-white p-2" value={direction} onChange={e=>{setDirection(e.target.value as typeof direction);setConfirmed(false);}}>
          <option value="puzzle-rows">Soldan sağa</option>
          <option value="puzzle-columns">Yukarıdan aşağıya</option>
          <option value="puzzle-crossword">Çengel bulmaca — kesişen sözcükler</option>
        </select>
      </label>
      <label className="block text-sm">Anlamların konumu
        <select className="ml-2 rounded border bg-white p-2" value={clueSide} onChange={e=>{setClueSide(e.target.value as "left" | "right");setConfirmed(false);}}>
          <option value="left">Anlamlar solda, bulmaca sağda</option>
          <option value="right">Anlamlar sağda, bulmaca solda</option>
        </select>
      </label>
      <label className="block text-sm">Kâğıtta gösterilecek yönerge / okuma metni
        <textarea rows={3} className="mt-1 w-full rounded border bg-white p-2" value={prompt} onChange={e=>{setPrompt(e.target.value);setConfirmed(false);}} />
      </label>
      <label className="block text-sm"><input type="checkbox" checked={hideUnused} onChange={e=>{setHideUnused(e.target.checked);setConfirmed(false);}} /> Kullanılmayan kareleri gizle — cevap yazılacak kutular kalır</label>
      {entries.map((entry,index)=><div key={index} className="grid gap-2 rounded-lg border bg-white p-3 sm:grid-cols-2">
        <label className="text-sm">{index+1}. İpucu / anlam
          <input className="mt-1 w-full rounded border p-2" value={entry.clue} onChange={e=>update(index,{clue:e.target.value})} />
        </label>
        <label className="text-sm">Cevap sözcüğü — öğrenciye gösterilmez
          <input className="mt-1 w-full rounded border p-2" value={entry.answer} onChange={e=>update(index,{answer:e.target.value})} onBlur={()=>{if(entry.answer.trim() && !entry.clue.trim() && !dictionary[entry.answer])void meaningsFor(entry.answer);}} />
        </label>
        <div className="sm:col-span-2">
          <button type="button" disabled={!!loadingWord||!entry.answer.trim()} className="rounded border px-3 py-2 text-sm" onClick={()=>void meaningsFor(entry.answer)}>{loadingWord===entry.answer ? "TDK’den alınıyor…" : "TDK’den anlamları getir"}</button>
          {dictionary[entry.answer] && <select aria-label={`${index+1}. sözcüğün TDK anlamı`} className="mt-2 w-full rounded border p-2" value={dictionary[entry.answer].includes(entry.clue)?entry.clue:""} onChange={e=>{if(e.target.value)update(index,{clue:e.target.value});}}>
            <option value="">Metne uygun anlamı seç</option>
            {dictionary[entry.answer].map((meaning,i)=><option key={i} value={meaning}>{i+1}. {meaning}</option>)}
          </select>}
          {dictionary[entry.answer] && <a className="ml-2 text-sm underline" href="https://sozluk.gov.tr/" target="_blank" rel="noreferrer">Kaynak: TDK</a>}
        </div>
        <label className="text-sm">Verilecek harf konumları (örnek: 1,3)
          <input className="mt-1 w-full rounded border p-2" value={entry.revealed.join(",")} onChange={e=>update(index,{revealed:e.target.value.split(",").map(Number).filter(n=>Number.isInteger(n)&&n>0&&n<=18)})} />
        </label>
        <label className="text-sm"><input type="checkbox" checked={entry.revealed.length === 1}
          onChange={e=>{setEntries(previous=>previous.map((item,i)=>({...item, revealed:e.target.checked ? i===index ? [1] : [] : i===index ? [] : item.revealed})));setConfirmed(false);}} /> Bu sözcükte bir harf ipucu ver</label>
        <button type="button" className="text-sm text-red-700" onClick={()=>{setEntries(entries.filter((_,i)=>i!==index));setConfirmed(false);}}>Bu sözcüğü çıkar</button>
      </div>)}
      <button type="button" disabled={entries.length>=10} className="rounded border bg-white px-3 py-2 text-sm" onClick={()=>{setEntries([...entries,{clue:"",answer:"",revealed:[]}]);setConfirmed(false);}}>Sözcük ekle</button>
      {error && <p className="text-sm text-amber-800">{error}</p>}
      <label className="block text-sm"><input type="checkbox" checked={confirmed} onChange={e=>setConfirmed(e.target.checked)} /> İpuçlarını ve cevap sözcüklerini kontrol ettim.</label>
      <div className="flex flex-wrap gap-2">
        <button type="button" disabled={!!error||!confirmed} className="rounded-xl bg-indigo-600 px-4 py-2 font-semibold text-white disabled:opacity-40" onClick={apply}>Bulmacayı cevap alanına yerleştir</button>
        {onRemove && question.layout?.kind.startsWith("puzzle-") && <button type="button" className="rounded-xl border bg-white px-4 py-2" onClick={()=>{onRemove();setMessage("");}}>Asıl soruya dön</button>}
      </div>
      {message && <p role="status" className="text-sm text-indigo-800">{message}</p>}
    </fieldset>}
  </div>;
}
