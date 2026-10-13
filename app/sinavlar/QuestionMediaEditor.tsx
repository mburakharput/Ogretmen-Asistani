"use client";
import PassageMediaEditor from "./PassageMediaEditor";
import VocabularyPuzzleWizard from "./VocabularyPuzzleWizard";

import { useState } from "react";
import type { Question } from "./model";
import { inferQuestionLayout, makeQuestionImage } from "./question-layout";
import type { QuestionLayout } from "./question-layout";
import { crossword, puzzleError } from "./question-puzzle";
import {availableQuestionVariations} from "./question-variations";

type Props = { question: Question; onChange: (patch: Partial<Question>) => void; disabled?: boolean };

export default function QuestionMediaEditor({ question, onChange, disabled }: Props) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const layout = question.layout || inferQuestionLayout(question.text) || {
    kind: "standard", prompt: question.text, entries: [], imageLayout: "auto",
  } satisfies QuestionLayout;
  const images = question.images || [];
  const variations=availableQuestionVariations(question);
  const selectedVariation=variations.find(v=>v.id===question.questionVariationId)?.id||"standard";
  function update(patch: Partial<QuestionLayout>) {
    onChange({ layout: { ...layout, ...patch }, approved: false });
  }
  async function upload(file?: File) {
    if (!file) return;
    setBusy(true); setError("");
    try {
      if (!/^image\/(png|jpeg|webp)$/.test(file.type) || file.size > 8 * 1024 * 1024) {
        throw new Error("En fazla 8 MB PNG, JPG veya WEBP seç.");
      }
      if (images.length >= 4) throw new Error("Bir soruya en fazla 4 görsel ekle.");
      const image = await makeQuestionImage(file, file.name);
      onChange({ images: [...images, image], approved: false });
    } catch (e) { setError(e instanceof Error ? e.message : "Görsel okunamadı."); }
    finally { setBusy(false); }
  }
  return <fieldset disabled={disabled || busy} className="space-y-3 rounded-xl border border-violet-200 bg-violet-50 p-4">
    <legend className="px-1 font-semibold">Soru görünümü ve görseller</legend>
    <PassageMediaEditor key={question.id || "reading"} question={question} disabled={disabled || busy} onApply={onChange} />
    {variations.some(v=>v.id.startsWith("puzzle-"))&&question.text&&<VocabularyPuzzleWizard question={question} disabled={disabled || busy} onApply={patch=>onChange({...patch,approved:false})} />}
    <label className="block text-sm">Soru varyasyonu · isteğe bağlı
      <select className="mt-1 w-full rounded-lg border bg-white p-2" value={selectedVariation} disabled={disabled||busy||!variations.length}
        onChange={e => onChange({questionVariationId:e.target.value as Question["questionVariationId"],layout:undefined,approved:false})}>
        {!variations.length&&<option value="standard">Önce alt bileşen ve kurgu seç…</option>}
        {variations.map(variation=><option key={variation.id} value={variation.id}>{variation.name}</option>)}
      </select>
    </label>
    <p className="text-xs text-slate-600">{variations.find(v=>v.id===selectedVariation)?.instruction} Varyasyon hedef beceriyi değiştirmez. Metin gerekli örnekleri içermiyorsa üretim yapılmaz.</p>
    {layout.kind !== "standard" && <>
      <label className="block text-sm">Kâğıtta gösterilecek yönerge
        <textarea className="mt-1 w-full rounded-lg border bg-white p-2" rows={2} value={layout.prompt}
          onChange={e => update({ prompt: e.target.value })} />
      </label>
      {!layout.kind.startsWith("puzzle-") && <label className="block text-sm">{layout.kind === "text-types" ? "Metinler: her iki metin arasına tek satırda --- koy" : "Verilen sözcükler veya anlamlar: her satıra bir tane"}
        <textarea className="mt-1 w-full rounded-lg border bg-white p-2" rows={5}
          value={layout.entries.join(layout.kind === "text-types" ? "\n---\n" : "\n")}
          onChange={e => update({ entries: e.target.value.split(layout.kind === "text-types" ? /\n\s*---\s*\n/ : /\n/ ) })} />
      </label>}
      {layout.kind.startsWith("puzzle-") && <label className="block text-sm">Anlamların konumu
        <select className="ml-2 rounded border bg-white p-2" value={layout.puzzleClueSide || "right"} onChange={e=>update({puzzleClueSide:e.target.value as "left" | "right"})}>
          <option value="left">Anlamlar solda, bulmaca sağda</option>
          <option value="right">Anlamlar sağda, bulmaca solda</option>
        </select>
      </label>}
      {layout.kind.startsWith("puzzle-") && <label className="block text-sm"><input type="checkbox" checked={!!layout.hideUnusedPuzzleCells} onChange={e=>update({hideUnusedPuzzleCells:e.target.checked})} /> Kullanılmayan kareleri gizle</label>}
      {layout.kind.startsWith("puzzle-") && <label className="block text-sm">
        Her satır: İpucu | Cevap sözcüğü | Verilen harflerin konumları (isteğe bağlı)
        <textarea className="mt-1 w-full rounded-lg border bg-white p-2" rows={5}
          placeholder={'“Hürriyet” kelimesinin eş anlamlısı | özgürlük | 1\n“Önce” kelimesinin zıt anlamlısı | sonra | 3'}
          value={(layout.puzzle || []).map(e => `${e.clue} | ${e.answer} | ${e.revealed.join(",")}`).join("\n")}
          onChange={e => update({ puzzle: e.target.value.split("\n").map(line => {
            const [clue = "", answer = "", positions = ""] = line.split("|");
            return { clue: clue.trim(), answer: answer.trim(), revealed: positions.split(",").map(Number).filter(n => Number.isInteger(n) && n > 0 && n <= 18) };
          }) })} />
        <span className="mt-2 block text-xs text-amber-800">{puzzleError(layout.puzzle || []) || (layout.kind === "puzzle-crossword" && !crossword(layout.puzzle || []) ? "Bu sözcüklerle tüm cevaplar kesiştirilemedi. Sözcükleri değiştir veya soldan sağa düzenini seç." : "Cevaplar öğrenci çıktısında gizlenir.")}</span>
      </label>}
      <p className="text-xs text-slate-600">Soru metni havuzda korunur; bu alanlar basılı düzen içindir. Cevapları burada verme.</p>
    </>}
    <label className="inline-block cursor-pointer rounded-xl bg-violet-700 px-4 py-2 text-sm font-bold text-white">
      {busy ? "Görsel hazırlanıyor…" : "Görsel ekle"}
      <input type="file" accept="image/png,image/jpeg,image/webp" className="sr-only"
        onChange={e => { void upload(e.target.files?.[0]); e.target.value = ""; }} />
    </label>
    {images.length > 0 && <>
      <label className="block text-sm">Görsel ve cevap alanı
        <select className="ml-2 rounded-lg border bg-white p-2" value={layout.imageLayout}
          onChange={e => update({ imageLayout: e.target.value as QuestionLayout["imageLayout"] })}>
          <option value="auto">Otomatik yerleşim</option>
          <option value="side">Görsel solda, cevap sağda</option>
          <option value="below">Görsel üstte, cevap altta</option>
        </select>
      </label>
      <label className="block text-sm">Görsel genişliği (mm; boş bırakınca otomatik)
        <input type="number" min={25} max={160} className="ml-2 w-24 rounded-lg border bg-white p-2"
          value={layout.imageWidth || ""} onChange={e => update({ imageWidth: e.target.value ? Math.max(25,Math.min(160,Number(e.target.value))) : undefined })} />
      </label>
      <div className="flex flex-wrap gap-3">{images.map(image => <div key={image.id} className="rounded-lg border bg-white p-2">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={image.src} alt={image.name} className="h-28 max-w-56 object-contain" />
        <button type="button" className="mt-2 text-sm text-red-700"
          onClick={() => onChange({ images: images.filter(i => i.id !== image.id), approved: false })}>Bu görseli kaldır</button>
      </div>)}</div>
    </>}
    {error && <p role="alert" className="text-sm text-red-700">{error}</p>}
  </fieldset>;
}
