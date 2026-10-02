"use client";

import { useRouter } from "next/navigation";
import { useMemo, useRef, useState } from "react";
import { createClient } from "../../../../../utils/supabase/client";

type Book = { id: number; title: string; author: string | null; page_count: number | null };

export default function EstimatedPages({ books, classId }: { books: Book[]; classId: string }) {
  const router = useRouter();
  const supabase = useMemo(() => createClient(), []);
  const [value, setValue] = useState("128");
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const lock = useRef(false);
  const missing = books.filter((book) => book.page_count === null || book.page_count <= 0);
  const number = Number(value);
  const valid = /^\d+$/.test(value) && Number.isInteger(number) && number >= 1 && number <= 20000;

  async function saveEstimates() {
    if (!valid || saving || lock.current || !missing.length) return;
    lock.current = true;
    setSaving(true);
    setMessage("");
    let saved = 0;
    let skipped = 0;
    try {
      const { data: { user }, error: authError } = await supabase.auth.getUser();
      if (authError || !user) throw new Error("Oturum bulunamadı. Tekrar giriş yap.");
      for (const book of missing) {
        let query = supabase.from("class_books")
          .update({ page_count: number, page_count_estimated: true })
          .eq("id", book.id).eq("class_id", classId).eq("title", book.title);
        query = book.author === null ? query.is("author", null) : query.eq("author", book.author);
        query = book.page_count === null ? query.is("page_count", null) : query.eq("page_count", book.page_count);
        const { data, error } = await query.select("id");
        if (error) throw new Error(`${book.title}: ${error.message}`);
        if (data?.length) saved++; else skipped++;
      }
      setMessage(`${saved} kitaba ${number} tahmini sayfa kaydedildi.${skipped ? ` ${skipped} değişmiş veya erişilemeyen kayıt atlandı.` : ""}`);
    } catch (error) {
      setMessage(`${saved} kitap kaydedildi. ${error instanceof Error ? error.message : "İşlem tamamlanamadı."}`);
    } finally {
      if (saved || skipped) router.refresh();
      setSaving(false);
      lock.current = false;
    }
  }

  return (
    <section className="rounded-3xl border border-amber-200 bg-amber-50 p-5 md:p-6">
      <h2 className="text-xl font-bold text-slate-900">Eksiklere Tahmini Sayfa Sayısı Ata</h2>
      <p className="mt-2 text-sm text-slate-700">
        {missing.length} kitabın sayfa sayısı eksik. Seçtiğin sayı yalnızca bu kitaplara kaydedilir ve Tahmini olarak işaretlenir.
        Gerçek sayfa sayısını öğrendiğinde Düzenle bölümünden güncelleyebilirsin.
      </p>
      <div className="mt-4 flex flex-wrap items-end gap-3">
        <label className="block text-sm font-semibold text-slate-700">
          Tahmini sayfa sayısı
          <input type="number" min={1} max={20000} step={1} value={value}
            disabled={saving} onChange={(event) => setValue(event.target.value)}
            className="mt-1 block w-40 rounded-xl border bg-white px-3 py-2" />
        </label>
        <button type="button" onClick={() => void saveEstimates()} disabled={saving || !valid || !missing.length}
          className="rounded-xl bg-amber-600 px-5 py-3 text-sm font-bold text-white hover:bg-amber-700 disabled:opacity-40">
          {saving ? "Kaydediliyor…" : `${missing.length} Kitaba Tahmini Sayı Kaydet`}
        </button>
      </div>
      {!valid && <p className="mt-2 text-sm text-red-700">1–20000 arasında bir tam sayı gir.</p>}
      <p className="mt-3 text-sm text-amber-900">Bu sayı gerçek baskı bilgisi değildir. e-Okul aktarımından önce tahmini kayıtları kontrol et.</p>
      {message && <p role="status" className="mt-3 text-sm font-semibold text-slate-800">{message}</p>}
    </section>
  );
}
