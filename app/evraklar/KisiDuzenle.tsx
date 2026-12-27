"use client";
import BransSecimi, { isOfficialBranch } from "./BransSecimi";

import { useState } from "react";
import { createClient } from "../../utils/local-db/client";

type Person = {
  id: string;
  full_name: string;
  branch: string;
  document_type: "zumre" | "sok" | null;
  role: "teacher" | "vice_principal" | "school_counselor";
};

export default function KisiDuzenle({
  person,
  onSaved,
}: {
  person: Person;
  onSaved: (person: Person) => void;
}) {
  const [supabase] = useState(() => createClient());
  const [editing, setEditing] = useState(false);
  const [name, setName] = useState(person.full_name);
  const [branch, setBranch] = useState(person.branch);
const [role, setRole] = useState(person.role);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");

  async function save() {
    if (busy) return;

    const fullName = name.trim();
    const newBranch = branch.trim();

    if (fullName.length < 2 || newBranch.length < 2) {
      setMessage("Ad soyad ve branş en az iki karakter olmalı.");
      return;
    }

    if (!isOfficialBranch(newBranch)) {
      setMessage("Listeden resmî bir öğretmenlik alanı seçin.");
      return;
    }

    setBusy(true);
    setMessage("");

    try {
      const { data, error } = await supabase
        .from("document_teachers")
        .update({ full_name: fullName, branch: newBranch, role })
        .eq("id", person.id)
        .select("id, full_name, branch, document_type, role")
        .single();

      if (error) throw error;

      onSaved(data);
      setEditing(false);
      setMessage("Bilgiler yerel veritabanında güncellendi.");
    } catch {
      setMessage("Güncelleme yapılamadı. Tekrar deneyin.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="rounded-lg border bg-white p-3">
      <div className="flex flex-wrap items-center gap-3">
        <span className="flex-1">
          {person.full_name} — {person.branch}
        </span>

        {!editing && (
          <button
            type="button"
            onClick={() => {
              setName(person.full_name);
setRole(person.role);
              setBranch(person.branch);
              setMessage("");
              setEditing(true);
            }}
            className="rounded-lg border px-3 py-2 text-sm"
          >
            Düzenle
          </button>
        )}
      </div>

      {editing && (
        <div className="mt-3 grid gap-3">
          <label className="text-sm">
            Ad soyad
            <input
              value={name}
              maxLength={120}
              disabled={busy}
              onChange={(event) => setName(event.target.value)}
              className="mt-1 block w-full rounded-lg border p-3"
            />
          </label>

          <label>Görevi<select value={role} disabled={busy} onChange={e => setRole(e.target.value as typeof role)} className="mt-1 block w-full rounded-lg border p-3"><option value="teacher">Öğretmen</option><option value="vice_principal">Müdür Yardımcısı</option><option value="school_counselor">Okul Rehber Öğretmeni</option></select></label><label className="text-sm">
            Branş
            <BransSecimi value={branch} onChange={setBranch} disabled={busy} />
          </label>

          <div className="flex gap-2">
            <button
              type="button"
              disabled={busy}
              onClick={() => void save()}
              className="rounded-lg bg-blue-600 px-4 py-2 text-white disabled:opacity-40"
            >
              {busy ? "Kaydediliyor…" : "Kaydet"}
            </button>
            <button
              type="button"
              disabled={busy}
              onClick={() => {
                setEditing(false);
                setMessage("");
              }}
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