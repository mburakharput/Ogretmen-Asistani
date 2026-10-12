"use client";

import { useEffect, useState } from "react";
import { createClient } from "../../utils/supabase/client";

export type PersonalTemplate = {
  id: string;
  agenda: string;
  speeches: string[];
  decision: string;
};

export default function OzelGundemHavuzu({
  documentType,
  agenda,
  initialSpeeches = [],
  initialDecision = "",
  onUse,
}: {
  documentType: string;
  agenda?: string;
  initialSpeeches?: string[];
  initialDecision?: string;
  onUse: (template: PersonalTemplate) => void;
}) {
  const [supabase] = useState(() => createClient());
  const [templates, setTemplates] = useState<PersonalTemplate[]>([]);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [editing, setEditing] = useState(false);
  const [speechTexts, setSpeechTexts] = useState(["", "", ""]);
  const [decision, setDecision] = useState("");
  const [message, setMessage] = useState("");

  useEffect(() => {
    let active = true;
    queueMicrotask(()=>{if(active){setLoading(true);setMessage("");}});

    async function load() {
      try {
        const { data, error } = await supabase
          .from("meeting_templates")
          .select("id, agenda, speeches, decision")
          .eq("document_type", documentType)
          .order("created_at", { ascending: false });

        if (error) throw error;
        if (active) setTemplates((data ?? []) as PersonalTemplate[]);
      } catch {
        if (active) setMessage("Özel gündemler yüklenemedi.");
      } finally {
        if (active) setLoading(false);
      }
    }

    void load();
    return () => {
      active = false;
    };
  }, [documentType, supabase]);

  async function saveTemplate() {
    const speeches = speechTexts.map((text) => text.trim()).filter(Boolean);
    const title = agenda?.trim() ?? "";

    if (title.length < 2 || !speeches.length || decision.trim().length < 2) {
      setMessage("En az bir konuşma ve karar metni girin.");
      return;
    }

    setBusy(true);
    setMessage("");

    try {
      const { data: auth, error: authError } =
        await supabase.auth.getUser();

      if (authError || !auth.user) {
        setMessage("Kaydetmek için hesabınıza giriş yapın.");
        return;
      }

      const { data, error } = await supabase
        .from("meeting_templates")
        .insert({
          user_id: auth.user.id,
          document_type: documentType,
          agenda: title,
          speeches,
          decision: decision.trim(),
        })
        .select("id, agenda, speeches, decision")
        .single();

      if (error) throw error;

      setTemplates((current) => [
        data as PersonalTemplate,
        ...current,
      ]);
      setEditing(false);
      setMessage("Taslak buluttaki kişisel havuzunuza kaydedildi.");
    } catch {
      setMessage("Taslak kaydedilemedi. Tekrar deneyin.");
    } finally {
      setBusy(false);
    }
  }

  const visible = agenda
    ? templates.filter(
        (template) =>
          template.agenda.trim().toLocaleLowerCase("tr-TR") ===
          agenda.trim().toLocaleLowerCase("tr-TR")
      )
    : templates;

  return (
    <div className="mt-4 rounded-xl border border-blue-200 bg-blue-50 p-4">
      <h4 className="font-semibold">
        {agenda ? "Bu gündemin kişisel taslakları" : "Özel gündem havuzum"}
      </h4>

      {loading ? (
        <p className="mt-2 text-sm">Yükleniyor…</p>
      ) : visible.length === 0 ? (
        <p className="mt-2 text-sm text-slate-600">
          Henüz kayıtlı taslak yok.
        </p>
      ) : (
        <ul className="mt-3 space-y-2">
          {visible.map((template, index) => (
            <li key={template.id}>
              <button
                type="button"
                disabled={busy}
                onClick={() => onUse(template)}
                className="rounded-lg border bg-white px-3 py-2 text-left text-sm"
              >
                {agenda
                  ? `Kayıtlı taslağı kullan (${index + 1})`
                  : `+ ${template.agenda}`}
              </button>
            </li>
          ))}
        </ul>
      )}

      {agenda && !editing && (
        <button
          type="button"
          disabled={busy}
          onClick={() => {
            setSpeechTexts([
              initialSpeeches[0] ?? "",
              initialSpeeches[1] ?? "",
              initialSpeeches[2] ?? "",
            ]);
            setDecision(initialDecision);
            setEditing(true);
            setMessage("");
          }}
          className="mt-3 rounded-lg bg-blue-600 px-4 py-2 text-white"
        >
          Havuzuma kaydet
        </button>
      )}

      {editing && (
        <div className="mt-4 space-y-3">
          <p className="text-sm">
            Konuşmaları kişi adı ve branş yazmadan kaydedin.
            Yeni toplantıda isimler otomatik eklenecek.
          </p>

          {speechTexts.map((text, index) => (
            <label key={index} className="block text-sm">
              {index + 1}. konuşma
              {index > 0 ? " (isteğe bağlı)" : ""}
              <textarea
                rows={3}
                maxLength={10000}
                value={text}
                disabled={busy}
                onChange={(event) =>
                  setSpeechTexts((current) =>
                    current.map((value, i) =>
                      i === index ? event.target.value : value
                    )
                  )
                }
                className="mt-1 block w-full rounded-lg border bg-white p-3"
              />
            </label>
          ))}

          <label className="block text-sm">
            Karar
            <textarea
              rows={3}
              maxLength={10000}
              value={decision}
              disabled={busy}
              onChange={(event) => setDecision(event.target.value)}
              className="mt-1 block w-full rounded-lg border bg-white p-3"
            />
          </label>

          <div className="flex gap-2">
            <button
              type="button"
              disabled={busy}
              onClick={() => void saveTemplate()}
              className="rounded-lg bg-blue-600 px-4 py-2 text-white disabled:opacity-40"
            >
              {busy ? "Kaydediliyor…" : "Taslağı buluta kaydet"}
            </button>
            <button
              type="button"
              disabled={busy}
              onClick={() => setEditing(false)}
              className="rounded-lg border px-4 py-2"
            >
              Vazgeç
            </button>
          </div>
        </div>
      )}

      <p role="status" className="mt-2 text-sm">{message}</p>
    </div>
  );
}