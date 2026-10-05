"use client";
import LocalAiNotice,{useLocalAiAvailable} from "./LocalAiNotice";

import { useEffect, useRef, useState } from "react";
import type { Question } from "./model";

type Props = {
  question: Question;
  disabled: boolean;
  onApply: (
    original: Question,
    patch: Pick<Question, "answer" | "rubric">
  ) => void;
};

export default function QuestionAnswerAssistant({
  question,
  disabled,
  onApply,
}: Props) {
  const localAi=useLocalAiAvailable();
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const latestQuestion = useRef(question);

  useEffect(() => {
    latestQuestion.current = question;
  }, [question]);

  async function generate() {
    if (!localAi || busy || disabled) return;

    const original = structuredClone(question);

    setBusy(true);
    setMessage("Cevap ve puanlama taslağı hazırlanıyor…");

    try {
      const response = await fetch("/api/soru-cevap-taslagi", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        signal: AbortSignal.timeout(130000),
        body: JSON.stringify({
          text: original.text,
          passage: original.sharedPassage?.text ?? "",
          points: original.points,
          grade: original.grade,
          subject: original.subject,
        }),
      });

      const result = (await response.json()) as {
        answer?: string;
        rubric?: string;
        needsContext?: boolean;
        note?: string;
        error?: string;
      };

      if (!response.ok) {
        throw new Error(
          result.error || "Taslak oluşturulamadı."
        );
      }

      if (
        JSON.stringify(latestQuestion.current) !==
        JSON.stringify(original)
      ) {
        setMessage(
          "İşlem sırasında soru veya alanları değişti. Taslak uygulanmadı; güncel soru için tekrar çalıştır."
        );
        return;
      }

      if (result.needsContext) {
        setMessage(
          result.note ||
            "Gerekli metin veya görsel eksik. Alanlar değiştirilmedi."
        );
        return;
      }

      if (
        typeof result.answer !== "string" ||
        !result.answer.trim() ||
        typeof result.rubric !== "string" ||
        !result.rubric.trim()
      ) {
        throw new Error("Taslak yanıtı eksik.");
      }

      onApply(original, {
        answer: result.answer,
        rubric: result.rubric,
      });

      setMessage(
        "Taslak alanlara yazıldı. Cevabı ve puan dağılımını kontrol edip soruyu onaylayarak kaydet."
      );
    } catch (error) {
      setMessage(
        error instanceof Error
          ? error.message
          : "Ollama bağlantısı kurulamadı."
      );
    } finally {
      setBusy(false);
    }
  }

  if(!localAi)return <LocalAiNotice feature="Cevap ve puanlama taslağı oluşturma" local={false}/>;
  return (
    <div className="my-4 rounded-xl border border-indigo-200 bg-indigo-50 p-4">
      <p className="text-sm text-indigo-900">
        Yerel model, soru ve azami puana göre taslak hazırlar.
        Çalıştırıldığında mevcut cevap ve ölçüt alanları
        yeni taslakla değiştirilir.
      </p>

      <button
        type="button"
        disabled={
          busy ||
          disabled ||
          question.text.trim().length < 10 ||
          !Number.isInteger(question.points) ||
          question.points < 1 ||
          question.points > 100
        }
        onClick={() => void generate()}
        className="mt-3 rounded-xl bg-indigo-600 px-5 py-3 text-sm font-bold text-white hover:bg-indigo-700 disabled:opacity-40"
      >
        {busy
          ? "Taslak hazırlanıyor…"
          : "✨ Cevap ve puanlama taslağı oluştur"}
      </button>

      {message && (
        <p
          role="status"
          className="mt-3 text-sm leading-6 text-indigo-900"
        >
          {message}
        </p>
      )}
    </div>
  );
}

