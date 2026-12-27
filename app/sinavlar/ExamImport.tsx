"use client";
import {AppDisclosure,DisclosureTitle} from "../components/AppDisclosure";
import LocalAiNotice,{useLocalAiAvailable} from "./LocalAiNotice";

import {useEditExitGuard} from "./edit-exit-guard";
import { useState } from "react";
import {wordingIssue} from "./short-question-wording";
import ImportedQuestionBinding from "./ImportedQuestionBinding";
import QuestionMediaEditor from "./QuestionMediaEditor";
import { readWordMedia, readPdfMedia } from "./read-exam-media";
import { cleanImageMarkers, imageMarker, inferQuestionLayout } from "./question-layout";
import type { QuestionImage } from "./question-layout";
import type { Question, Scenario } from "./model";
import { splitQuestions } from "./importer";
import { outcomesFor } from "./meb-curriculum";
import {
  blocksToExamText,
  documentBlocks,
} from "./docx-extraction";

type Props = {
  scenarios: Scenario[];
  onSave: (questions: Question[]) => boolean;
};

type ClassificationResult = {
  codes?: string[];
  reason?: string;
  evidence?: string;
  needsReview?: boolean;
  error?: string;
};

const field =
  "w-full rounded-xl border border-slate-300 bg-white p-3 text-sm";

const button =
  "rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white disabled:opacity-40";

export default function ExamImport({ scenarios, onSave }: Props) {
  const localAi=useLocalAiAvailable();
  const [media, setMedia] = useState<Record<string, QuestionImage>>({});
  const [raw, setRaw] = useState("");
  const [source, setSource] = useState("");
  const [grade, setGrade] = useState(5);
  const [subject, setSubject] = useState("Türkçe");
  const [program, setProgram] = useState("2026–2027");

  const [items, setItems] = useState<Question[]>([]);
  const [hints, setHints] = useState<string[]>([]);
  const [busy, setBusy] = useState(false);
  const [note, setNote] = useState("");

  useEditExitGuard(!!raw.trim()||items.length>0||busy,()=>{setRaw("");setItems([]);setMedia({});},"import");
  const official =
    subject.trim() === "Türkçe"
      ? outcomesFor(grade, program)
      : [];

  const codes = [
    ...new Set([
      ...official.map((outcome) => outcome.code),
      ...scenarios
        .filter(
          (scenario) =>
            scenario.subject === subject &&
            scenario.grade === grade &&
            scenario.program === program
        )
        .flatMap((scenario) =>
          scenario.requirements.map((requirement) => requirement.outcome)
        ),
    ]),
  ];

  async function read(file?: File) {
    if (!file || busy) return;

    setBusy(true);
    setNote("Dosya okunuyor…");
    setItems([]);
    setHints([]);
    setRaw("");
    setSource(file.name);
    setMedia({});

    try {
      if (file.size > 25 * 1024 * 1024) {
        throw new Error("Dosya 25 MB sınırını aşıyor.");
      }

      const extension = file.name.toLowerCase().split(".").pop();
      let text = "";

      if (extension === "txt" || extension === "md" || extension === "rtf") {
        const rawText = await file.text();
        text = extension === "rtf" ? rawText.replace(/\\[a-z]+-?\d*\s?/gi, " ").replace(/[{}]/g, " ") : rawText;
      } else if (extension === "xlsx" || extension === "xls" || extension === "ods" || extension === "csv" || extension === "tsv") {
        const XLSX = await import("xlsx");
        const workbook = XLSX.read(await file.arrayBuffer(), { type: "array" });
        text = workbook.SheetNames.map((name) => {
          const rows = XLSX.utils.sheet_to_json<unknown[]>(workbook.Sheets[name], { header: 1, defval: "" });
          return rows.map((r) => r.map((v) => String(v ?? "").trim()).filter(Boolean).join(" | ")).filter(Boolean).join("\n");
        }).filter(Boolean).join("\n\n");
      } else if (extension === "docx" || extension === "pdf") {
        const document = extension === "docx" ? await readWordMedia(file) : await readPdfMedia(file);
        text = document.text;
        setMedia(document.images);
        setNote(document.note);
      } else {
        throw new Error(
          "DOCX, metin içeren PDF, Excel (XLSX/XLS/ODS), CSV, TSV, TXT, MD veya RTF seç."
        );
      }

      if (text.trim().length < 20) {
        throw new Error(
          "Okunabilir metin bulunamadı. Fotoğraf veya taranmış PDF okuma henüz eklenmedi."
        );
      }

      if (text.length > 200000) {
        throw new Error(
          "Belgede çok fazla metin var. Sınav bölümünü ayrı dosyayla yükle."
        );
      }

      setRaw(text);

      if (extension === "txt" || extension === "md" || extension === "rtf" || extension === "xlsx" || extension === "xls" || extension === "ods" || extension === "csv" || extension === "tsv") {
        setNote("Metin alındı. Şimdi soruları ayırabilirsin.");
      }
    } catch (error) {
      setNote(
        error instanceof Error
          ? error.message
          : "Dosya okunamadı."
      );
    } finally {
      setBusy(false);
    }
  }

  function extract() {
    if (busy) return;

    const extracted = splitQuestions(raw, codes);

    setItems(
      extracted.map((question) => ({
        id: crypto.randomUUID(),
        subject,
        grade,
        program,
        outcome: "",
        text: cleanImageMarkers(question.text),
        images: [...new Set([...question.text.matchAll(imageMarker)].map(m => m[1]))].map(id => media[id]).filter(Boolean).slice(0,4),
        layout: inferQuestionLayout(question.text),
                sourceQuestionNumber: question.sourceQuestionNumber,
        sharedPassage: question.sharedPassage
          ? {
              ...question.sharedPassage,
              image: [...question.sharedPassage.text.matchAll(imageMarker)].map(marker=>media[marker[1]]).find(Boolean),
              imagePosition: "side",
              text: cleanImageMarkers(question.sharedPassage.text),
              id: `${source || "uploaded"}:${question.sharedPassage.id}`,
            }
          : undefined,
        answer: "",
        rubric: "",
        points: question.points ?? 0,
        source: source || "Yüklenen sınav",
        approved: false,
      }))
    );

    setHints(
      extracted.map((question) =>
        question.outcome
          ? `Belgede ${question.outcome} yazıyor; henüz doğrulanmadı. Otomatik eşleştirmeyi çalıştır.`
          : question.hint
      )
    );

    setNote(
      extracted.length
        ? `${extracted.length} soru adayı ayrıldı. Ortak metinlerin ilgili sorularda bulunduğunu kontrol et. Ardından kazanımları otomatik belirleyebilirsin.`
        : "Soru başlıkları bulunamadı. Metni her sorudan önce yeni satırda “1. ”, “2. ” olacak şekilde düzenleyebilirsin."
    );
  }

  async function classify() {
    if (!localAi || !items.length || busy) return;

    if (!official.length) {
      setNote("Bu ders ve program için kazanım kataloğu bulunamadı.");
      return;
    }

    setBusy(true);

    try {
      for (let index = 0; index < items.length; index++) {
        const question = items[index];

        setNote(
          `Kazanımlar belirleniyor: ${index + 1} / ${items.length}. İlk soru, model açıldığı için daha uzun sürebilir.`
        );

        const response = await fetch("/api/sinav-kazanim", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          signal: AbortSignal.timeout(130000),
          body: JSON.stringify({
text: question.sharedPassage
  ? [
      "Okuma metni:",
      question.sharedPassage.text,
      "",
      "Soru yönergesi:",
      question.text,
    ].join("\n")
  : question.text,            grade: question.grade,
            program: question.program,
          }),
        });

        const result =
          (await response.json()) as ClassificationResult;

        if (!response.ok) {
          throw new Error(result.error || "Model yanıt vermedi.");
        }

        if (
          !Array.isArray(result.codes) ||
          result.codes.some(
            (code) =>
              !official.some((outcome) => outcome.code === code)
          )
        ) {
          throw new Error("Model geçerli bir katalog yanıtı vermedi.");
        }

        const suggestedCode =
          result.codes.length === 1 ? result.codes[0] : "";

        setItems((previous) =>
          previous.map((item) =>
            item.id === question.id
              ? {
                  ...item,
                  outcome: suggestedCode, skillIds: [], taskTemplateIds: undefined, name: undefined, questionType: undefined, expectedAnswerFormat: undefined,
                  approved: false,
                }
              : item
          )
        );

        const explanation = [
          result.reason,
          result.codes.length
            ? `Adaylar: ${result.codes.join(", ")}.`
            : "Uygun kazanım belirlenemedi; elle kontrol gerekli.",
          result.evidence
            ? `Sorudaki dayanak: “${result.evidence}”`
            : "",
          result.needsReview
            ? "İnceleme gerekli."
            : "Öğretmen onayı bekliyor.",
        ]
          .filter(Boolean)
          .join(" ");

        setHints((previous) =>
          previous.map((hint, hintIndex) =>
            hintIndex === index ? explanation : hint
          )
        );
      }

      setNote(
        "Kazanım önerileri tamamlandı. Önerileri kontrol edip soruları havuza ekleyebilirsin. Birden fazla kazanım adayı varsa kod alanı seçim yapman için boş bırakılır."
      );
    } catch (error) {
      setNote(
        (error instanceof Error
          ? error.message
          : "Model bağlantısı kurulamadı.") +
          " İşlenen sorular ve mevcut bilgiler korunuyor."
      );
    } finally {
      setBusy(false);
    }
  }

  function update(index: number, patch: Partial<Question>) {
    setItems((previous) =>
      previous.map((question, questionIndex) =>
        questionIndex === index
          ? { ...question, ...("outcome" in patch ? {skillIds:[],taskTemplateIds:undefined,name:undefined,questionType:undefined,expectedAnswerFormat:undefined}:{}), ...patch, approved: false }
          : patch.sharedPassage && previous[index]?.sharedPassage?.id && question.sharedPassage?.id===previous[index].sharedPassage?.id
            ? {...question,sharedPassage:structuredClone(patch.sharedPassage),approved:false}
            : question
      )
    );

    if ("text" in patch && !patch.sharedPassage) {
      setItems((previous) =>
        previous.map((question, questionIndex) =>
          questionIndex === index
            ? { ...question, outcome: "", skillIds: [], taskTemplateIds: undefined, name: undefined, questionType: undefined, expectedAnswerFormat: undefined }
            : question
        )
      );

      setHints((previous) =>
        previous.map((hint, hintIndex) =>
          hintIndex === index
            ? "Soru metni değişti. Kazanım eşleştirmesini yeniden çalıştır."
            : hint
        )
      );
    }
  }

  function remove(index: number) {
    setItems((previous) =>
      previous.filter((_, questionIndex) => questionIndex !== index)
    );

    setHints((previous) =>
      previous.filter((_, hintIndex) => hintIndex !== index)
    );
  }

  function save() {
    if (busy) return;

    if (!items.length) {
      setNote("Havuza eklenecek soru bulunamadı.");
      return;
    }

    if (items.some((question) => !question.text.trim())) {
      setNote("Boş soru metnini doldur veya ilgili adayı kaldır.");
      return;
    }

    const pendingQuestions = items.map((question) => ({
      ...question,
      text: question.text.trim(),
      outcome: question.outcome.trim(),
      answer: question.answer.trim(),
      rubric: question.rubric.trim(),
      points:
        Number.isInteger(question.points) &&
        question.points >= 1 &&
        question.points <= 100
          ? question.points
          : 0,
      approved: false,
    }));

    if (onSave(pendingQuestions)) {
      setRaw("");setSource("");setMedia({});
      setItems([]);
      setHints([]);
      setNote(
        "Sorular inceleme bekleyen kayıtlar olarak havuza eklendi. Eksik bilgileri havuzdan tamamlayıp onaylayabilirsin."
      );
    }
  }

  return (
    <section className="space-y-4 rounded-2xl border border-blue-200 bg-blue-50 p-5">
      <h2 className="text-lg font-bold">📄 Mevcut sınavı yükle</h2>

      <p className="text-sm text-slate-600">
        Word, metin içeren PDF veya TXT dosyasından soruları ayır.
        Yerel model, soruda ölçülen beceriyi MEB kataloğuyla karşılaştırır.
        Sorular dış yapay zekâ hizmetine gönderilmez.
        Kazanım önerileri kontrol ve onayını bekler.
      </p>

      <div className="grid gap-3 sm:grid-cols-3">
        <label className="text-sm">
          Ders
          <input
            className={field}
            value={subject}
            onChange={(event) => setSubject(event.target.value)}
            disabled={busy || items.length > 0}
          />
        </label>

        <label className="text-sm">
          Sınıf seviyesi
          <select
            className={field}
            value={grade}
            onChange={(event) => setGrade(Number(event.target.value))}
            disabled={busy || items.length > 0}
          >
            {[5, 6, 7, 8].map((number) => (
              <option key={number} value={number}>
                {number}
              </option>
            ))}
          </select>
        </label>

        <label className="text-sm">
          Program sürümü
          <input
            className={field}
            value={program}
            onChange={(event) => setProgram(event.target.value)}
            disabled={busy || items.length > 0}
          />
        </label>
      </div>

            <div className="rounded-xl border-2 border-dashed border-blue-300 bg-white p-5">
        <label
          className={`inline-flex cursor-pointer items-center gap-2 rounded-xl bg-blue-600 px-6 py-3 text-base font-bold text-white shadow-md transition hover:bg-blue-700 ${
            busy ? "pointer-events-none opacity-50" : ""
          }`}
        >
          <span aria-hidden="true">📂</span>
          {busy ? "İşlem sürüyor…" : "Sınav dosyası yükle"}

          <input
            type="file"
            className="sr-only"
            aria-label="Mevcut sınav dosyası"
            accept=".docx,.pdf,.txt,.xlsx,.xls,.ods,.csv,.tsv,.md,.rtf"
            disabled={busy}
            onChange={(event) => {
              void read(event.target.files?.[0]);
              event.target.value = "";
            }}
          />
        </label>

        <p className="mt-3 text-sm text-slate-600">
          Word (.docx), PDF, Excel (.xlsx/.xls/.ods), CSV, TSV, TXT, MD veya RTF · En fazla 25 MB
        </p>

        {source && (
          <p className="mt-2 break-words text-sm font-semibold text-blue-800">
            Seçilen dosya: {source}
          </p>
        )}
      </div>

      {note && (
        <p
          role="status"
          className="rounded-xl bg-white p-3 text-sm text-blue-900"
        >
          {note}
        </p>
      )}

      {raw && (
        <>
          <label className="block text-sm">
            Belgeden alınan metin (gerekirse düzelt)
            <textarea
              className={field}
              rows={10}
              value={raw}
              disabled={busy}
              onChange={(event) => setRaw(event.target.value)}
            />
          </label>

          <button
            type="button"
            className={button}
            disabled={busy}
            onClick={extract}
          >
            Soruları ayır / yeniden ayır
          </button>
        </>
      )}

      {items.length > 0 && (
        <div className="rounded-xl border border-indigo-200 bg-indigo-50 p-4">
          <p className="mb-3 text-sm text-indigo-900">
            {localAi?`${items.length} sorunun kazanımı, bilgisayarındaki yerel modelle sırayla belirlenecek.`:"Dosyadan soruları ayırabilir ve kazanımları elle seçebilirsin. Otomatik kazanım önerisi kişisel bilgisayar gerektirir."}
          </p>

          <button
            type="button"
            className={button}
            disabled={!localAi || busy || !official.length}
            onClick={() => void classify()}
          >
            {busy
              ? "İşlem sürüyor…"
              : "Kazanımları otomatik belirle"}
          </button>

          <LocalAiNotice feature="Kazanımları otomatik belirleme" local={localAi}/>
          {!official.length && (
            <p className="mt-2 text-sm text-amber-800">
              Seçilen ders ve program için katalog bulunamadı.
            </p>
          )}
        </div>
      )}

      {items.length > 0 && Object.keys(media).length > 0 && <AppDisclosure className="rounded-xl border bg-white p-4">
        <DisclosureTitle className="cursor-pointer font-bold">Belgedeki görselleri kontrol et / başka soruya taşı</DisclosureTitle>
        <p className="mt-2 text-sm">Otomatik bağlantıyı kontrol et. Bağlanmamış görselleri uygun soruya ekle.</p>
        <div className="mt-3 flex flex-wrap gap-4">{Object.values(media).map(image => <div className="rounded-lg border p-2" key={image.id}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={image.src} alt="Kaynak belgeden alınan görsel" className="h-24 max-w-48 object-contain" />
          <select disabled={busy} className="mt-2 block rounded border p-2 text-sm" value={items.find(q => q.images?.some(i => i.id === image.id))?.id || ""}
            onChange={e => { const target = e.target.value; setItems(previous => previous.map(q => ({ ...q, approved: false, images: [...(q.images || []).filter(i => i.id !== image.id), ...(q.id === target ? [image] : [])] }))); }}>
            <option value="">Bir soruya bağla…</option>
            {items.map((q,i) => <option value={q.id} key={q.id}>Soru {i+1}</option>)}
          </select>
        </div>)}</div>
      </AppDisclosure>}
      <fieldset disabled={busy} className="space-y-4">
        {items.map((question, index) => (
          <article
            key={question.id}
            className="space-y-3 rounded-xl border bg-white p-4"
          >
            <div className="flex items-center justify-between gap-3">
                            <div className="flex flex-wrap items-center gap-2">
                <h3 className="font-bold">
                  Soru adayı {index + 1}
                </h3>

                {question.sharedPassage && (
                  <span className="rounded-full border border-indigo-200 bg-indigo-50 px-3 py-1 text-xs font-semibold text-indigo-700">
                    📖{" "}
                    {items
                      .map((item, itemIndex) => ({
                        item,
                        number: itemIndex + 1,
                      }))
                      .filter(
                        ({ item }) =>
                          item.sharedPassage?.id ===
                          question.sharedPassage?.id
                      )
                      .map(({ number }) => number)
                      .join(", ")}
                    . soruların ortak metni
                  </span>
                )}
              </div>

              <button
                type="button"
                className="text-sm text-red-700"
                onClick={() => remove(index)}
              >
                Bu adayı kaldır
              </button>
            </div>

            {hints[index] && (
              <p className="text-sm text-amber-800">{hints[index]}</p>
            )}
            {question.sharedPassage && (
              <AppDisclosure className="rounded-xl border border-indigo-200 bg-indigo-50 p-3">
                <DisclosureTitle className="cursor-pointer text-sm font-semibold text-indigo-800">
                  Ortak metni görüntüle
                </DisclosureTitle>

                <p className="mt-3 whitespace-pre-wrap text-sm leading-6 text-slate-700">
                  {question.sharedPassage.text}
                </p>
              </AppDisclosure>
            )}
            <textarea
              aria-label={`Soru ${index + 1} metni`}
              className={field}
              rows={5}
              value={question.text}
              onChange={(event) =>
                update(index, { text: event.target.value })
              }
            />

            {question.grade===5&&wordingIssue(question.text)&&<p className="text-sm text-amber-800">{wordingIssue(question.text)}</p>}
            <ImportedQuestionBinding question={question} onChange={patch=>update(index,patch)}/>
            <QuestionMediaEditor question={question} disabled={busy} onChange={patch => update(index, patch)} />
            <div className="grid gap-3 sm:grid-cols-2">
                            <label className="text-sm">
                Kazanım / öğrenme çıktısı

                <input
                  className={field}
                  list="import-outcomes"
                  value={question.outcome}
                  placeholder="Kazanım kodu"
                  onChange={(event) =>
                    update(index, { outcome: event.target.value })
                  }
                />

                {question.outcome && (
                  <div className="mt-2 rounded-xl border border-blue-200 bg-blue-50 p-3">
                    <p className="font-bold text-blue-800">
                      {question.outcome}
                    </p>

                    <p className="mt-1 text-sm leading-6 text-slate-700">
                      {official.find(
                        (outcome) => outcome.code === question.outcome
                      )?.title ??
                        "Bu kodun açıklaması mevcut katalogda bulunamadı."}
                    </p>
                  </div>
                )}
              </label>

              <label className="text-sm">
                Azami puan
                <input
                  type="number"
                  min={1}
                  max={100}
                  className={field}
                  value={question.points || ""}
                  onChange={(event) =>
                    update(index, {
                      points: Number(event.target.value),
                    })
                  }
                />
              </label>

              <label className="text-sm">
                Cevap
                <textarea
                  className={field}
                  value={question.answer}
                  onChange={(event) =>
                    update(index, { answer: event.target.value })
                  }
                />
              </label>

              <label className="text-sm">
                Puanlama ölçütleri
                <textarea
                  className={field}
                  value={question.rubric}
                  onChange={(event) =>
                    update(index, { rubric: event.target.value })
                  }
                />
              </label>
            </div>
          </article>
        ))}
      </fieldset>

      <datalist id="import-outcomes">
        {codes.map((code) => (
          <option key={code} value={code}>
            {official.find((outcome) => outcome.code === code)?.title ??
              code}
          </option>
        ))}
      </datalist>

      {items.length > 0 && (
        <button
          type="button"
          className={button}
          disabled={busy}
          onClick={save}
        >
          {items.length} soruyu inceleme için havuza ekle
        </button>
      )}
    </section>
  );
}

