"use client";
import { AppDisclosure, DisclosureTitle } from "../../../../components/AppDisclosure";


import { useRouter } from "next/navigation";
import { useMemo, useRef, useState } from "react";
import type { FormEvent } from "react";
import { createClient } from "../../../../../utils/supabase/client";

type Book = {
  id: number;
  title: string;
  author: string | null;
  page_count: number | null;
  page_count_estimated?: boolean;
};

export default function BookEditor({ book, classId }: { book: Book; classId: string }) {
  const router = useRouter();
  const supabase = useMemo(() => createClient(), []);
  const detailsRef = useRef<HTMLDetailsElement>(null);
  const formRef = useRef<HTMLFormElement>(null);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [success, setSuccess] = useState(false);

  function cancel() {
    if (saving) return;
    formRef.current?.reset();
    setMessage("");
    if (detailsRef.current) detailsRef.current.open = false;
  }

  async function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (saving) return;
    const fields = new FormData(event.currentTarget);
    const title = String(fields.get("title") ?? "").trim();
    const author = String(fields.get("author") ?? "").trim();
    const rawPages = String(fields.get("page_count") ?? "").trim();
    const estimated = fields.get("estimated") === "on";
    const pages = rawPages === "" ? null : Number(rawPages);
    setSuccess(false);
    if (!title) {
      setMessage("Kitap adı boş bırakılamaz.");
      return;
    }
    if (pages !== null && (!/^\d+$/.test(rawPages) || !Number.isInteger(pages) || pages < 1 || pages > 20000)) {
      setMessage("Sayfa sayısı 1–20000 arasında tam sayı olmalı. Bilinmiyorsa boş bırakabilirsin.");
      return;
    }
    setSaving(true);
    setMessage("");
    try {
      const { data: { user }, error: authError } = await supabase.auth.getUser();
      if (authError || !user) throw new Error("Oturum bulunamadı. Tekrar giriş yap.");
      const { data, error } = await supabase.from("class_books")
        .update({ title, author: author || null, page_count: pages, page_count_estimated: pages !== null && estimated })
        .eq("id", book.id).eq("class_id", classId)
        .select("id").single();
      if (error || !data) throw new Error(error?.message || "Kitap güncellenemedi. Kaydı ve erişim yetkisini kontrol et.");
      setSuccess(true);
      setMessage("Kitap bilgileri kaydedildi.");
      if (detailsRef.current) detailsRef.current.open = false;
      router.refresh();
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Kitap bilgileri kaydedilemedi.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="text-left">
      <AppDisclosure ref={detailsRef} className="group">
        <DisclosureTitle
          onClick={(event) => { if (saving) event.preventDefault(); else { setMessage(""); setSuccess(false); } }}
          className="inline-flex cursor-pointer list-none rounded-lg border border-blue-200 bg-blue-50 px-3 py-2 text-sm font-semibold text-blue-700 hover:bg-blue-100 [&::-webkit-details-marker]:hidden"
        >
          ✏️ Düzenle
          <span className="sr-only">: {book.title}</span>
        </DisclosureTitle>
        <form ref={formRef} onSubmit={save}
          key={`${book.title}|${book.author ?? ""}|${book.page_count ?? ""}|${book.page_count_estimated ?? false}`}
          className="mt-3 min-w-56 space-y-3 rounded-xl border border-blue-100 bg-slate-50 p-4">
          {book.page_count_estimated && <p className="text-sm text-amber-800">Mevcut sayfa sayısı tahmini. Gerçek sayıyı girince aşağıdaki Tahmini işaretini kaldır.</p>}
          <fieldset disabled={saving} className="space-y-3 disabled:opacity-60">
            <label className="block text-sm font-medium text-slate-700">
              Kitap adı
              <input name="title" required defaultValue={book.title}
                className="mt-1 block w-full rounded-lg border bg-white px-3 py-2 outline-none focus:border-blue-400" />
            </label>
            <label className="block text-sm font-medium text-slate-700">
              Yazar
              <input name="author" defaultValue={book.author ?? ""}
                className="mt-1 block w-full rounded-lg border bg-white px-3 py-2 outline-none focus:border-blue-400" />
            </label>
            <label className="block text-sm font-medium text-slate-700">
              Sayfa sayısı
              <input name="page_count" type="number" min={1} max={20000} step={1}
                defaultValue={book.page_count ?? ""} placeholder="Örn. 128"
                onChange={() => {
                  const checkbox = formRef.current?.elements.namedItem("estimated");
                  if (checkbox instanceof HTMLInputElement) checkbox.checked = false;
                }}
                className="mt-1 block w-full rounded-lg border bg-white px-3 py-2 outline-none focus:border-blue-400" />
            </label>
            <label className="flex items-center gap-2 text-sm text-slate-700">
              <input type="checkbox" name="estimated" defaultChecked={book.page_count_estimated ?? false} />
              Sayfa sayısı tahmini
            </label>
            <p className="text-xs text-slate-500">Sayfa sayısı bilinmiyorsa boş bırakabilirsin.</p>
            <div className="flex flex-wrap gap-2">
              <button type="submit" className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700">
                {saving ? "Kaydediliyor…" : "Kaydet"}
              </button>
              <button type="button" onClick={cancel} className="rounded-lg border bg-white px-4 py-2 text-sm font-semibold text-slate-600">Vazgeç</button>
            </div>
          </fieldset>
        </form>
      </AppDisclosure>
      {message && <p role={success ? "status" : "alert"}
        className={`mt-2 max-w-sm text-sm ${success ? "text-emerald-700" : "text-red-700"}`}>{message}</p>}
    </div>
  );
}

