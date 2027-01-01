"use client";

import { useEffect, useRef, useState } from "react";
import { DEFAULT_VOICESTUDIO_MODEL, DEFAULT_VOICESTUDIO_VOICE } from "./voicestudio";

type StatusState = {
  available: boolean;
  url: string;
  models: string[];
  reason: string;
};

export default function VoiceStudioPanel({
  text,
  onNotice,
}: {
  text: string;
  onNotice?: (message: string) => void;
}) {
  const [status, setStatus] = useState<StatusState | null>(null);
  const [checking, setChecking] = useState(false);
  const [model, setModel] = useState(DEFAULT_VOICESTUDIO_MODEL);
  const [voice, setVoice] = useState(DEFAULT_VOICESTUDIO_VOICE);
  const [speed, setSpeed] = useState(1);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [audioUrl, setAudioUrl] = useState("");
  const [audioSig, setAudioSig] = useState("");
  const abortRef = useRef<AbortController | null>(null);
  const urlRef = useRef<string | null>(null);

  const signature = JSON.stringify({ text, model, voice, speed });

  async function refreshStatus() {
    setChecking(true);
    try {
      const res = await fetch("/api/dinleme-voicestudio", { cache: "no-store" });
      const data = (await res.json()) as StatusState;
      setStatus(data);
      if (data.available && data.models?.length && !data.models.includes(model)) {
        setModel(data.models[0]);
      }
    } catch {
      setStatus({
        available: false,
        url: "http://127.0.0.1:3900",
        models: [],
        reason: "VoiceStudio bağlantı durumu kontrol edilemedi.",
      });
    } finally {
      setChecking(false);
    }
  }

  useEffect(() => {
    void refreshStatus();
    return () => {
      abortRef.current?.abort();
      if (urlRef.current) URL.revokeObjectURL(urlRef.current);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function generate(format: "mp3" | "wav") {
    if (!text.trim()) {
      setMessage("Önce seslendirilecek dinleme metnini gir.");
      return;
    }
    const requestedSig = signature;
    const controller = new AbortController();
    abortRef.current = controller;
    setBusy(true);
    setMessage("Yerel VoiceStudio ses üretiyor…");

    try {
      const res = await fetch("/api/dinleme-voicestudio", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text, model, voice, speed, format }),
        signal: controller.signal,
      });
      if (!res.ok) {
        const err = (await res.json().catch(() => ({ error: "Ses üretilemedi." }))) as { error?: string };
        throw new Error(err.error || "Ses üretilemedi.");
      }
      const blob = await res.blob();
      if (urlRef.current) URL.revokeObjectURL(urlRef.current);
      const nextUrl = URL.createObjectURL(blob);
      urlRef.current = nextUrl;
      setAudioUrl(nextUrl);
      setAudioSig(requestedSig);
      const link = document.createElement("a");
      link.href = nextUrl;
      link.download = `dinleme-voicestudio.${format}`;
      link.click();
      const okMsg = `VoiceStudio ${format.toUpperCase()} hazır. Dinleyip telaffuzu kontrol edebilirsin.`;
      setMessage(okMsg);
      onNotice?.(okMsg);
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Ses üretilemedi.");
    } finally {
      if (abortRef.current === controller) abortRef.current = null;
      setBusy(false);
    }
  }

  return (
    <section
      className="mt-3 rounded-lg border border-sky-200 bg-sky-50/70 p-3 text-sm"
      aria-label="VoiceStudio yerel seslendirme"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h3 className="font-semibold text-slate-900">🎧 Yerel VoiceStudio (İsteğe bağlı)</h3>
        <span
          className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${
            status?.available ? "bg-emerald-100 text-emerald-800" : "bg-slate-200 text-slate-700"
          }`}
        >
          {checking ? "Kontrol ediliyor…" : status?.available ? "Bağlı" : "Kapalı"}
        </span>
      </div>

      <p className="mt-1 text-xs text-slate-600">
        {status?.reason || "Yerel VoiceStudio bağlantısı kontrol ediliyor…"}
      </p>

      <div className="mt-2 grid gap-2 sm:grid-cols-3">
        <label className="text-xs font-medium text-slate-700">
          Model
          <select
            className="mt-1 w-full rounded border border-slate-300 bg-white p-2 text-xs"
            value={model}
            onChange={(e) => setModel(e.target.value)}
            disabled={busy}
          >
            {(status?.models?.length ? status.models : [DEFAULT_VOICESTUDIO_MODEL]).map((m) => (
              <option key={m} value={m}>
                {m}
              </option>
            ))}
          </select>
        </label>

        <label className="text-xs font-medium text-slate-700">
          Ses adı
          <input
            type="text"
            className="mt-1 w-full rounded border border-slate-300 bg-white p-2 text-xs"
            value={voice}
            onChange={(e) => setVoice(e.target.value)}
            placeholder="default"
            disabled={busy}
          />
        </label>

        <label className="text-xs font-medium text-slate-700">
          Okuma hızı: {speed.toFixed(2)}×
          <input
            type="range"
            min="0.7"
            max="1.3"
            step="0.05"
            value={speed}
            onChange={(e) => setSpeed(Number(e.target.value))}
            className="mt-2 w-full"
            disabled={busy}
          />
        </label>
      </div>

      <div className="mt-2 flex flex-wrap gap-2">
        <button
          type="button"
          className="rounded-lg border border-sky-300 bg-white px-3 py-1.5 text-xs font-semibold text-sky-900 hover:bg-sky-100 disabled:opacity-45"
          disabled={!status?.available || busy || !text.trim()}
          onClick={() => void generate("mp3")}
        >
          MP3 üret ve indir
        </button>
        <button
          type="button"
          className="rounded-lg border border-sky-300 bg-white px-3 py-1.5 text-xs font-semibold text-sky-900 hover:bg-sky-100 disabled:opacity-45"
          disabled={!status?.available || busy || !text.trim()}
          onClick={() => void generate("wav")}
        >
          WAV üret ve dinle
        </button>
        <button
          type="button"
          className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-100 disabled:opacity-45"
          disabled={!busy}
          onClick={() => abortRef.current?.abort()}
        >
          İptal et
        </button>
        <button
          type="button"
          className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-100 disabled:opacity-45"
          disabled={checking}
          onClick={() => void refreshStatus()}
        >
          Bağlantıyı yenile
        </button>
      </div>

      {message && (
        <p role="status" className="mt-2 text-xs text-slate-700">
          {message}
        </p>
      )}
      {audioUrl && audioSig === signature && (
        <audio
          className="mt-2 w-full"
          controls
          src={audioUrl}
          preload="metadata"
          aria-label="VoiceStudio ses önizlemesi"
        />
      )}
      <p className="mt-2 text-[11px] text-slate-500">
        VoiceStudio ayrı bir yerel uygulama olarak çalışır (`127.0.0.1:3900`). Metin internete gönderilmez; kurulu değilse mevcut seslendirme seçenekleri etkilenmez.
      </p>
    </section>
  );
}
