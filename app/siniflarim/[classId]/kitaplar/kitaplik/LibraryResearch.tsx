"use client";

import { useRouter } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";
import { createClient } from "../../../../../utils/supabase/client";

type Book = { id: number; title: string; author: string | null; page_count: number | null; page_count_estimated?: boolean };
function validPageCount(value: number | null) {
  return value !== null && Number.isInteger(value) && value >= 1 && value <= 20000;
}
type OnlineCandidate = {
  id: string; title: string; authors: string[]; pageCount: number;
  publisher: string; publishedDate: string; isbn: string; source: string; autoSelect?: boolean;
};
type OnlineResult = {
  bookId: number; title: string; candidates: OnlineCandidate[]; selectedId: string; note: string;
};

export default function LibraryResearch({ books, classId }: { books: Book[]; classId: string }) {
  const router = useRouter();
  const supabase = useMemo(() => createClient(), []);
  const [saving, setSaving] = useState(false);
  const [researching, setResearching] = useState(false);
  const [message, setMessage] = useState("");
  const [researchProgress, setResearchProgress] = useState("");
  const [onlineResults, setOnlineResults] = useState<OnlineResult[]>([]);
  const researchController = useRef<AbortController | null>(null);
  const saveLock = useRef(false);
  useEffect(() => () => { researchController.current?.abort(); researchController.current = null; }, [classId]);
  const onlineSelected = onlineResults.filter((result) => result.candidates.some((candidate) => candidate.id === result.selectedId));
  async function researchMissingPages() {
    if (saving || researching || researchController.current && !researchController.current.signal.aborted) return;
    const targets = books.filter((book) => (!validPageCount(book.page_count) || book.page_count_estimated));
    if (!targets.length) {
      setMessage("Araştırılacak eksik sayfa sayısı yok.");
      return;
    }
    const controller = new AbortController();
    researchController.current = controller;
    setResearching(true);
    setOnlineResults([]);
    setMessage("");
    try {
      for (let index = 0; index < targets.length; index++) {
        if (controller.signal.aborted) break;
        const book = targets[index];
        setResearchProgress(`${index + 1} / ${targets.length}: ${book.title}`);
        let result: OnlineResult = { bookId: book.id, title: book.title, candidates: [], selectedId: "", note: "" };
        let quotaReached = false;
        try {
          const response = await fetch("/api/kitap-sayfalari", {
            method: "POST", headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ title: book.title, author: book.author }), signal: controller.signal,
          });
          const data = await response.json() as { candidates?: OnlineCandidate[]; note?: string; error?: string };
          if (!response.ok) {
            quotaReached = response.status === 429 || response.status === 503;
            throw new Error(data.error || "Arama başarısız oldu.");
          }
          const candidates = Array.isArray(data.candidates) ? data.candidates : [];
          result = { ...result, candidates,
            selectedId: candidates.length === 1 && candidates[0].autoSelect === true ? candidates[0].id : "",
            note: candidates.length > 1 ? "Birden fazla baskı bulundu; kullandığın baskıyı seç." : candidates.length === 1 && !candidates[0].autoSelect ? (data.note || "Yakın eşleşme bulundu; başlık ve yazarı kontrol ederek baskıyı seç.") : data.note ?? "",
          };
        } catch (error) {
          if (controller.signal.aborted) break;
          result.note = error instanceof Error ? error.message : "Arama başarısız oldu.";
        }
        if (controller.signal.aborted) break;
        setOnlineResults((current) => [...current, result]);
        if (quotaReached) {
          setMessage("Kaynak erişimi veya kota sorunu nedeniyle araştırma durdu. Aşağıdaki hata açıklamasını kontrol et.");
          break;
        }
      }
    } finally {
      if (researchController.current === controller) {
        researchController.current = null;
        setResearching(false);
        setResearchProgress(controller.signal.aborted ? "Araştırma durduruldu." : "Araştırma tamamlandı.");
      }
    }
  }

  async function saveOnlinePages() {
    if (researching || saving || saveLock.current || !onlineSelected.length) return;
    saveLock.current = true;
    setSaving(true);
    setMessage("");
    let saved = 0;
    let skipped = 0;
    const savedIds = new Set<number>();
    try {
      const { data: { user }, error: authError } = await supabase.auth.getUser();
      if (authError || !user) throw new Error("Oturum bulunamadı. Tekrar giriş yap.");
      for (const result of onlineSelected) {
        const original = books.find((book) => book.id === result.bookId);
        const candidate = result.candidates.find((item) => item.id === result.selectedId);
        if (!original || !candidate || !validPageCount(candidate.pageCount) || (validPageCount(original.page_count) && !original.page_count_estimated)) { skipped++; continue; }
        // Compare the current record to the one used for research before writing.
        const { data: current, error: readError } = await supabase.from("class_books")
          .select("id, title, author, page_count, page_count_estimated").eq("id", original.id).eq("class_id", classId).single();
        if (readError) throw new Error(`${original.title}: ${readError.message}`);
        if (!current || current.title !== original.title || current.author !== original.author || current.page_count !== original.page_count || current.page_count_estimated !== (original.page_count_estimated ?? false)) { skipped++; continue; }
        let query = supabase.from("class_books").update({ page_count: candidate.pageCount, page_count_estimated: false })
          .eq("id", original.id).eq("class_id", classId).eq("title", original.title).eq("page_count_estimated", original.page_count_estimated ?? false);
        query = original.author === null ? query.is("author", null) : query.eq("author", original.author);
        query = original.page_count === null ? query.is("page_count", null) : query.eq("page_count", original.page_count);
        const { data: updated, error } = await query.select("id");
        if (error) throw new Error(`${original.title}: ${error.message}`);
        if (!updated?.length) { skipped++; continue; }
        saved++;
        savedIds.add(original.id);
      }
      setMessage(`${saved} kitabın sayfa sayısı kaydedildi.${skipped ? ` ${skipped} dolu veya değişen kayıt atlandı; tekrar araştırabilirsin.` : ""}`);
    } catch (error) {
      setMessage(`${saved} kitap kaydedildi. ${error instanceof Error ? error.message : "Kayıt işlemi tamamlanamadı."}`);
    } finally {
      setOnlineResults((current) => current.filter((result) => !savedIds.has(result.bookId)));
      if (saved || skipped) router.refresh();
      saveLock.current = false;
      setSaving(false);
    }
  }

  return (
      <section aria-labelledby="online-heading" className="rounded-2xl border bg-white p-5 shadow-sm">
        <h2 id="online-heading" className="text-xl font-bold text-slate-900">🌐 İnternetten Sayfa Sayılarını Bul</h2>
        <p className="mt-2 text-sm text-slate-600">
          Sınıf kitaplığındaki kitap adı ve yazarla Google Books üzerinde arama yapılır; ayrıca kayıtlı yayınevi referans baskıları kontrol edilir.
          Önce başlık ve yazarla, sonuç yoksa yalnız başlıkla aranır. Tam eşleşen tek sonuç seçili gelir;
          yakın eşleşmelerde veya birden fazla baskıda seçim gerekir. Sayfa sayısı baskıya göre değişebilir.
        </p>
        {message && <p role="status" className="mt-3 text-sm text-blue-700">{message}</p>}
        <div className="mt-4 flex flex-wrap gap-2">
          <button type="button" onClick={() => void researchMissingPages()}
            disabled={saving || researching || !books.length}
            className="rounded-xl bg-blue-600 px-5 py-3 text-sm font-bold text-white disabled:opacity-40">
            {researching ? "İnternette araştırılıyor..." : "Eksik ve Tahmini Sayfa Sayılarını İnternetten Bul"}
          </button>
          {researching && <button type="button" onClick={() => researchController.current?.abort()}
            className="rounded-xl border px-4 py-3 text-sm">Durdur</button>}
        </div>
        <p role="status" className="mt-3 text-sm text-slate-600">{researchProgress}</p>
        {onlineResults.length > 0 && (
          <div className="mt-3 space-y-3">
            <p className="text-sm">İncelenen: {onlineResults.length} · Sonuç bulunan: {onlineResults.filter((row) => row.candidates.length > 0).length} · Seçilen: {onlineSelected.length}</p>
            {onlineResults.map((result) => (
              <div key={result.bookId} className="rounded-xl border p-3">
                <h3 className="font-semibold">{result.title}</h3>
                {result.note && <p className="mt-1 text-sm text-amber-700">{result.note}</p>}
                {result.candidates.length > 0 && (
                  <>
                    <label htmlFor={`edition-${result.bookId}`} className="mt-2 block text-sm">Baskı / sayfa sayısı</label>
                    <select id={`edition-${result.bookId}`} value={result.selectedId} disabled={saving || researching}
                      onChange={(event) => setOnlineResults((current) => current.map((row) => row.bookId === result.bookId ? { ...row, selectedId: event.target.value } : row))}
                      className="mt-1 w-full rounded-lg border p-2 text-sm">
                      <option value="">Uygulama / baskı seç</option>
                      {result.candidates.map((candidate) => (
                        <option key={candidate.id} value={candidate.id}>
                          {candidate.title} · {candidate.authors.join(", ") || "Yazar yok"} · {candidate.pageCount} sayfa · {candidate.publisher} · {candidate.publishedDate || "Tarih yok"} · ISBN: {candidate.isbn || "Yok"}
                        </option>
                      ))}
                    </select>
                    <div className="mt-2 flex flex-wrap gap-3 text-sm">
                      {result.candidates.map((candidate) => <a key={candidate.id} href={candidate.source} target="_blank" rel="noopener noreferrer" className="text-blue-700 underline">
                        Kaynak: {candidate.pageCount} sayfa ({candidate.publisher})
                      </a>)}
                    </div>
                  </>
                )}
              </div>
            ))}
            <button type="button" onClick={() => void saveOnlinePages()} disabled={saving || researching || !onlineSelected.length}
              className="rounded-xl bg-blue-600 px-5 py-3 text-sm font-bold text-white disabled:opacity-40">
              {saving ? "Kaydediliyor…" : "Seçilen Sayfa Sayılarını Kaydet"}
            </button>
            <p className="text-xs text-slate-500">Kaydet düğmesi seçilen sonuçları sınıf kitaplığına yazar. Dolu veya sonradan değiştirilen kitap bilgileri korunur.</p>
          </div>
        )}
      </section>

  );
}
