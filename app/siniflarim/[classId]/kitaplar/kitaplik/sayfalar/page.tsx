"use client";
import ReturnLink from "../../../../../components/ReturnLink";
import PageHeader from "../../../../../components/PageHeader";

import { AppDisclosure, DisclosureTitle } from "../../../../../components/AppDisclosure";


import { useParams } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";
import { createClient } from "../../../../../../utils/local-db/client";

type ClassBook = {
  id: number;
  class_id: string;
  title: string;
  author: string | null;
  page_count: number | null;
  page_count_estimated?: boolean;
};

type PageDraft = Record<number, string>;
type OnlineCandidate = {
  id: string; title: string; authors: string[]; pageCount: number;
  publisher: string; publishedDate: string; isbn: string; source: string; autoSelect?: boolean;
};
type OnlineResult = {
  bookId: number; title: string; candidates: OnlineCandidate[]; selectedId: string; note: string;
};

export default function BookPagesPage() {
  const params = useParams<{ classId: string }>();
  const classId = params.classId;

  const supabase = useMemo(() => createClient(), []);

  const [books, setBooks] = useState<ClassBook[]>([]);
  const [drafts, setDrafts] = useState<PageDraft>({});
  const [search, setSearch] = useState("");
  const [onlyMissing, setOnlyMissing] = useState(true);
  const [activeTab, setActiveTab] = useState<"list" | "online" | "bulk">("list");
  const [bulkText, setBulkText] = useState("");
  const bulkPreview = useMemo(() => previewBulkPages(bulkText, books), [bulkText, books]);
  const bulkMatches = bulkPreview.filter((row) => row.status === "matched");
  const bulkUnmatched = bulkPreview.filter((row) => row.status === "unmatched");
  const bulkInvalid = bulkPreview.filter((row) => row.status === "invalid");

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [researching, setResearching] = useState(false);
  const [researchProgress, setResearchProgress] = useState("");
  const [onlineResults, setOnlineResults] = useState<OnlineResult[]>([]);
  const researchController = useRef<AbortController | null>(null);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- abort and clear stale research after class switch; localized legacy state synchronization.
    setOnlineResults([]);
    setResearchProgress("");
    setResearching(false);
    return () => { researchController.current?.abort(); researchController.current = null; };
  }, [classId]);

  const onlineSelected = onlineResults.filter((result) =>
    result.candidates.some((candidate) => candidate.id === result.selectedId)
  );

  async function researchMissingPages() {
    if (saving || researching || researchController.current && !researchController.current.signal.aborted) return;
    const targets = books.filter((book) => parsePageCount(drafts[book.id]) === null);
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

  function applyOnlinePages() {
    if (saving || researching) return;
    setDrafts((current) => {
      const next = { ...current };
      for (const result of onlineSelected) {
        const candidate = result.candidates.find((item) => item.id === result.selectedId);
        if (candidate && books.some((book) => book.id === result.bookId) && parsePageCount(current[result.bookId]) === null) {
          next[result.bookId] = String(candidate.pageCount);
        }
      }
      return next;
    });
    setMessage("Seçilen sonuçlar yalnızca eksik alanlara uygulandı. Baskı bilgilerini kontrol edip Değişiklikleri Kaydet düğmesine bas.");
  }

  async function loadBooks() {
    setLoading(true);
    setMessage("");

    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      setMessage("Oturum bulunamadı.");
      setLoading(false);
      return;
    }

    const { data, error } = await supabase
      .from("class_books")
      .select("id, class_id, title, author, page_count, page_count_estimated")
      .eq("class_id", classId)
      .order("title", { ascending: true });

    if (error) {
      setMessage(error.message);
      setLoading(false);
      return;
    }

    const loaded = (data ?? []) as ClassBook[];

    setBooks(loaded);

    const nextDrafts: PageDraft = {};

    for (const book of loaded) {
      nextDrafts[book.id] =
        book.page_count !== null ? String(book.page_count) : "";
    }

    setDrafts(nextDrafts);
    setLoading(false);
  }

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- load books for the selected class; localized legacy state synchronization.
    void loadBooks();
  }, [classId, supabase]);

  const missingCount = useMemo(
    () =>
      books.filter(
        (book) =>
          book.page_count === null || book.page_count <= 0
      ).length,
    [books]
  );

  const completedCount = books.length - missingCount;

  const changedBooks = useMemo(() => {
    return books.filter((book) => {
      const raw = drafts[book.id]?.trim() ?? "";
      const original =
        book.page_count !== null ? String(book.page_count) : "";

      return raw !== original;
    });
  }, [books, drafts]);

  const invalidChangedBooks = useMemo(() => {
    return changedBooks.filter((book) => {
      const value = parsePageCount(drafts[book.id]);

      return value === null;
    });
  }, [changedBooks, drafts]);

  const filteredBooks = useMemo(() => {
    const query = normalize(search);

    return books.filter((book) => {
      if (
        onlyMissing &&
        book.page_count !== null &&
        book.page_count > 0
      ) {
        return false;
      }

      if (!query) return true;

      return normalize(
        `${book.title} ${book.author ?? ""}`
      ).includes(query);
    });
  }, [books, search, onlyMissing]);

  function updateDraft(id: number, value: string) {
    if (value && !/^\d{0,5}$/.test(value)) return;

    setDrafts((current) => ({
      ...current,
      [id]: value,
    }));

    setMessage("");
  }

  function applyBulkPages() {
    if (saving || researching || loading || !bulkMatches.length) return;

    setDrafts((current) => {
      const next = { ...current };
      for (const row of bulkMatches) {
        if (row.bookId !== null && row.pageCount !== null) {
          next[row.bookId] = String(row.pageCount);
        }
      }
      return next;
    });
    setMessage(`${bulkMatches.length} kitabın sayfa sayısı alanlara uygulandı. Veritabanına yazmak için Değişiklikleri Kaydet düğmesini kullan.`);
  }

  function resetChanges() {
    const nextDrafts: PageDraft = {};

    for (const book of books) {
      nextDrafts[book.id] =
        book.page_count !== null ? String(book.page_count) : "";
    }

    setDrafts(nextDrafts);
    setMessage("");
  }

  async function saveChanges() {
    if (saving || researching) return;

    if (!changedBooks.length) {
      setMessage("Kaydedilecek değişiklik yok.");
      return;
    }

    if (invalidChangedBooks.length) {
      setMessage(
        `${invalidChangedBooks.length} kitapta geçersiz sayfa sayısı var. Sayfa sayısı 1–20000 arasında olmalı.`
      );
      return;
    }

    const confirmed = window.confirm(
      `${changedBooks.length} kitabın sayfa sayısı güncellenecek. Devam edilsin mi?`
    );

    if (!confirmed) return;

    setSaving(true);
    setMessage("");

    try {
      const {
        data: { user },
      } = await supabase.auth.getUser();

      if (!user) {
        throw new Error("Oturum bulunamadı.");
      }

      let savedCount = 0;

      for (const book of changedBooks) {
        const pageCount = parsePageCount(drafts[book.id]);

        if (pageCount === null) {
          throw new Error(
            `${book.title}: geçerli bir sayfa sayısı girilmedi.`
          );
        }

        const { error } = await supabase
          .from("class_books")
          .update({
            page_count: pageCount,
            page_count_estimated: false,
          })
          .eq("id", book.id)
          .eq("class_id", classId);

        if (error) {
          throw new Error(
            `${book.title}: ${error.message}`
          );
        }

        savedCount++;
      }

      await loadBooks();

      setMessage(
        `✅ ${savedCount} kitabın sayfa sayısı başarıyla kaydedildi.`
      );
    } catch (error) {
      setMessage(
        error instanceof Error
          ? error.message
          : "Sayfa sayıları kaydedilemedi."
      );
    } finally {
      setSaving(false);
    }
  }

  if (loading) {
    return (
      <main className="mx-auto max-w-6xl p-6">
        <div className="rounded-2xl border bg-white p-8 shadow-sm">
          Sınıf kitaplığı yükleniyor...
        </div>
      </main>
    );
  }

  return (
    <main className="mx-auto w-full space-y-5 p-6">
      <PageHeader
        title="Sayfa Sayılarını Tamamla"
        icon="book"
        description="Sınıf kitaplığındaki eksik veya yanlış sayfa sayılarını topluca düzenleyin."
        actions={
          <ReturnLink
            fallbackHref={`/siniflarim/${classId}/kitaplar/kitaplik`}
            className="ui-button ui-button-secondary"
          >
            ← Sınıf Kitaplığı
          </ReturnLink>
        }
        corner={
          <div className="rounded-xl border border-blue-200 bg-blue-50 px-4 py-2 text-sm text-blue-800">
            Sınıf: <strong>{classId.toUpperCase()}</strong>
          </div>
        }
      />

      <section className="grid gap-4 sm:grid-cols-3">
        <SummaryCard
          label="Toplam Kitap"
          value={books.length}
          detail="Sınıf kitaplığında"
        />

        <SummaryCard
          label="Sayfa Sayısı Hazır"
          value={completedCount}
          detail="e-Okul aktarımına uygun"
        />

        <SummaryCard
          label="Eksik"
          value={missingCount}
          detail="Sayfa sayısı bekliyor"
          warning={missingCount > 0}
        />
      </section>

      {message && (
        <div
          className={`rounded-xl border px-4 py-3 text-sm ${
            message.startsWith("✅")
              ? "border-emerald-200 bg-emerald-50 text-emerald-800"
              : "border-blue-200 bg-blue-50 text-blue-800"
          }`}
        >
          {message}
        </div>
      )}

      <div className="ui-menu-tabs" role="tablist" aria-label="Sayfa sayısı araçları">
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === "list"}
          className={`ui-menu-tab${activeTab === "list" ? " is-active" : ""}`}
          onClick={() => setActiveTab("list")}
        >
          <span>Kitap Listesi</span>
          <span className="ui-menu-tab-count">{books.length}</span>
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === "online"}
          className={`ui-menu-tab${activeTab === "online" ? " is-active" : ""}`}
          onClick={() => setActiveTab("online")}
        >
          <span>İnternetten Bul</span>
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === "bulk"}
          className={`ui-menu-tab${activeTab === "bulk" ? " is-active" : ""}`}
          onClick={() => setActiveTab("bulk")}
        >
          <span>Toplu Metinden Aktar</span>
        </button>
      </div>

      {activeTab === "online" && (
      <section aria-labelledby="online-heading" className="rounded-2xl border bg-white p-5 shadow-sm">
        <h2 id="online-heading" className="text-xl font-bold text-slate-900">🌐 İnternetten Sayfa Sayılarını Bul</h2>
        <p className="mt-2 text-sm text-slate-600">
          Sınıf kitaplığındaki kitap adı ve yazarla Google Books üzerinde arama yapılır; ayrıca kayıtlı yayınevi referans baskıları kontrol edilir.
          Önce başlık ve yazarla, sonuç yoksa yalnız başlıkla aranır. Tam eşleşen tek sonuç seçili gelir;
          yakın eşleşmelerde veya birden fazla baskıda seçim gerekir. Sayfa sayısı baskıya göre değişebilir.
        </p>
        <div className="mt-4 flex flex-wrap gap-2">
          <button type="button" onClick={() => void researchMissingPages()}
            disabled={saving || researching || !books.length}
            className="rounded-xl bg-blue-600 px-5 py-3 text-sm font-bold text-white disabled:opacity-40">
            {researching ? "İnternette araştırılıyor..." : "Eksik Sayfa Sayılarını İnternetten Bul"}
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
            <button type="button" onClick={applyOnlinePages} disabled={saving || researching || !onlineSelected.length}
              className="rounded-xl bg-blue-600 px-5 py-3 text-sm font-bold text-white disabled:opacity-40">
              Seçilen Sayfa Sayılarını Alanlara Uygula
            </button>
            <p className="text-xs text-slate-500">Dolu alanlar korunur. Veritabanına yazmak için aşağıdaki Kaydet düğmesini kullan.</p>
          </div>
        )}
      </section>
      )}

      {activeTab === "bulk" && (
      <section aria-labelledby="bulk-pages-heading" className="rounded-2xl border bg-white p-5 shadow-sm">
        <h2 id="bulk-pages-heading" className="text-xl font-bold text-slate-900">
          📋 Toplu Sayfa Sayısı Aktar
        </h2>
        <p id="bulk-pages-help" className="mt-2 text-sm text-slate-600">
          Her satıra Kitap Adı | Sayfa Sayısı yaz. Sayfa sayısı 1–20000 arasında olmalı.
          Adlar Türkçe büyük/küçük harf ve boşluk düzenlenerek tam eşleştirilir.
          Tekrarlanan veya birden fazla kitaba eşleşen adlar uygulanmaz.
        </p>
        <label htmlFor="bulk-pages-text" className="mt-4 block text-sm font-semibold text-slate-700">
          Kitap adları ve sayfa sayıları
        </label>
        <textarea
          id="bulk-pages-text"
          aria-describedby="bulk-pages-help"
          value={bulkText}
          onChange={(event) => setBulkText(event.target.value)}
          disabled={saving || researching}
          rows={7}
          placeholder={"35 Kilo Tembel Teneke | 168\nAbartma Tozu | 160\nAkıllı Pireler | 104"}
          className="mt-2 w-full rounded-xl border px-4 py-3 outline-none focus:border-blue-400 disabled:opacity-40"
        />
        <div aria-live="polite" className="mt-3 flex flex-wrap gap-3 text-sm">
          <span className="text-emerald-700">Eşleşen: {bulkMatches.length}</span>
          <span className="text-amber-700">Eşleşmeyen: {bulkUnmatched.length}</span>
          <span className="text-red-700">Geçersiz / çakışma: {bulkInvalid.length}</span>
        </div>
        {bulkPreview.length > 0 && (
          <AppDisclosure className="mt-3 rounded-xl border p-3">
            <DisclosureTitle className="cursor-pointer text-sm font-semibold text-slate-700">Satır önizlemesi</DisclosureTitle>
            <ul className="mt-2 max-h-64 space-y-2 overflow-auto text-sm">
              {bulkPreview.map((row) => (
                <li key={row.lineNumber} className={row.status === "matched" ? "text-emerald-700" : row.status === "unmatched" ? "text-amber-700" : "text-red-700"}>
                  Satır {row.lineNumber}: {row.title || "(Kitap adı yok)"} — {row.reason}
                </li>
              ))}
            </ul>
          </AppDisclosure>
        )}
        {bulkUnmatched.length > 0 && (
          <p className="mt-3 break-words text-sm text-amber-700">
            Eşleşmeyen adlar: {bulkUnmatched.map((row) => row.title).join("; ")}
          </p>
        )}
        <div className="mt-4 flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={applyBulkPages}
            disabled={saving || researching || !bulkMatches.length}
            className="rounded-xl bg-blue-600 px-5 py-3 text-sm font-bold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-40"
          >
            Alanlara Uygula
          </button>
          <p className="text-xs text-slate-500">
            Yalnızca geçerli ve tekil eşleşmeler alanlara yazılır. Mevcut alan değerleri değişebilir.
            Veritabanına kaydetmek için aşağıdaki Kaydet düğmesini kullan.
          </p>
        </div>
      </section>
      )}
      {activeTab === "list" && (
      <section className="rounded-2xl border bg-white p-5 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-xl font-bold text-slate-900">
              Kitaplar
            </h2>

            <p className="mt-1 text-sm text-slate-500">
              Sayfa sayılarını yazdıktan sonra aşağıdaki
              düğmeyle topluca kaydedebilirsin.
            </p>
          </div>

          <label className="flex cursor-pointer items-center gap-2 rounded-xl border px-4 py-2 text-sm font-medium text-slate-700">
            <input
              type="checkbox"
              checked={onlyMissing}
              onChange={(event) =>
                setOnlyMissing(event.target.checked)
              }
              className="h-4 w-4"
            />
            Yalnızca eksikleri göster
          </label>
        </div>

        <input
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          placeholder="Kitap veya yazar ara..."
          className="mt-4 w-full rounded-xl border px-4 py-3 outline-none focus:border-blue-400"
        />

        <div className="mt-4 space-y-2">
          {filteredBooks.map((book) => {
            const draft = drafts[book.id] ?? "";
            const parsed = parsePageCount(draft);
            const original =
              book.page_count !== null
                ? String(book.page_count)
                : "";

            const changed = draft.trim() !== original;
            const invalid =
              changed &&
              draft.trim() !== "" &&
              parsed === null;

            return (
              <div
                key={book.id}
                className={`grid gap-4 rounded-xl border p-4 md:grid-cols-[1fr_170px] md:items-center ${
                  changed
                    ? "border-blue-300 bg-blue-50/40"
                    : "border-slate-200"
                }`}
              >
                <div className="min-w-0">
                  <div className="font-semibold text-slate-900">
                    {book.title}
                  </div>

                  <div className="mt-1 text-sm text-slate-500">
                    {book.author || "Yazar belirtilmemiş"}
                  </div>

                  {changed && (
                    <div className="mt-2 text-xs font-semibold text-blue-700">
                      ● Değiştirildi
                    </div>
                  )}
                </div>

                <div>
                  <label className="mb-1 block text-xs font-semibold uppercase tracking-wide text-slate-500">
                    Sayfa Sayısı
                  </label>

                  <input
                    type="text"
                    inputMode="numeric"
                    value={draft}
                    onChange={(event) =>
                      updateDraft(
                        book.id,
                        event.target.value
                      )
                    }
                    placeholder="Örn. 128"
                    className={`w-full rounded-xl border bg-white px-4 py-3 font-semibold outline-none ${
                      invalid
                        ? "border-red-400 focus:border-red-500"
                        : changed
                          ? "border-blue-300 focus:border-blue-500"
                          : "border-slate-200 focus:border-blue-400"
                    }`}
                  />

                  {invalid && (
                    <div className="mt-1 text-xs text-red-600">
                      1–20000 arası olmalı.
                    </div>
                  )}
                </div>
              </div>
            );
          })}

          {!filteredBooks.length && (
            <div className="rounded-xl border border-dashed py-12 text-center text-slate-500">
              {onlyMissing && missingCount === 0
                ? "🎉 Eksik sayfa sayısı kalmadı."
                : "Aramaya uygun kitap bulunamadı."}
            </div>
          )}
        </div>
      </section>
      )}

      <section className="sticky bottom-4 rounded-2xl border border-slate-200 bg-white/95 p-4 shadow-lg backdrop-blur">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <div className="font-semibold text-slate-900">
              {changedBooks.length
                ? `${changedBooks.length} kitapta değişiklik var`
                : "Kaydedilmemiş değişiklik yok"}
            </div>

            <div className="mt-1 text-xs text-slate-500">
              Kaydettiğinde sayfa sayıları doğrudan sınıf
              kitaplığına işlenecek.
            </div>
          </div>

          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={resetChanges}
              disabled={saving || researching || !changedBooks.length}
              className="rounded-xl border px-4 py-3 text-sm font-semibold text-slate-700 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
            >
              Değişiklikleri Geri Al
            </button>

            <button
              type="button"
              onClick={saveChanges}
              disabled={
                saving || researching ||
                !changedBooks.length ||
                invalidChangedBooks.length > 0
              }
              className="rounded-xl bg-blue-600 px-5 py-3 text-sm font-bold text-white shadow-sm transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-40"
            >
              {saving
                ? "Kaydediliyor..."
                : `💾 ${changedBooks.length} Değişikliği Kaydet`}
            </button>
          </div>
        </div>
      </section>
    </main>
  );
}

function SummaryCard({
  label,
  value,
  detail,
  warning = false,
}: {
  label: string;
  value: number;
  detail: string;
  warning?: boolean;
}) {
  return (
    <div
      className={`rounded-2xl border p-5 shadow-sm ${
        warning
          ? "border-amber-200 bg-amber-50"
          : "border-slate-200 bg-white"
      }`}
    >
      <div className="text-sm font-medium text-slate-500">
        {label}
      </div>

      <div
        className={`mt-2 text-3xl font-bold ${
          warning ? "text-amber-700" : "text-slate-900"
        }`}
      >
        {value}
      </div>

      <div className="mt-1 text-xs text-slate-500">
        {detail}
      </div>
    </div>
  );
}

function parsePageCount(value: string | undefined) {
  const text = value?.trim() ?? "";

  if (!/^\d+$/.test(text)) return null;

  const number = Number(text);

  if (
    !Number.isInteger(number) ||
    number < 1 ||
    number > 20000
  ) {
    return null;
  }

  return number;
}

function normalize(value: string) {
  return value
    .normalize("NFKC")
    .toLocaleLowerCase("tr-TR")
    .replace(/\s+/g, " ")
    .trim();
}

type BulkPageRow = {
  lineNumber: number;
  title: string;
  pageCount: number | null;
  bookId: number | null;
  status: "matched" | "unmatched" | "invalid";
  reason: string;
};

function previewBulkPages(text: string, books: ClassBook[]): BulkPageRow[] {
  const booksByTitle = new Map<string, ClassBook[]>();
  for (const book of books) {
    const key = normalize(book.title);
    const matches = booksByTitle.get(key) ?? [];
    matches.push(book);
    booksByTitle.set(key, matches);
  }

  const lines = text.split(/\r\n|\n|\r/)
    .map((raw, index) => {
      const parts = raw.split("|");
      const title = parts[0].trim();
      return { raw, parts, title, key: normalize(title), lineNumber: index + 1 };
    })
    .filter((line) => line.raw.trim() !== "");

  // Count names before validating values: even an invalid duplicate blocks every occurrence.
  const occurrences = new Map<string, number>();
  for (const line of lines) {
    if (line.key) occurrences.set(line.key, (occurrences.get(line.key) ?? 0) + 1);
  }

  return lines.map((line): BulkPageRow => {
    const row: BulkPageRow = {
      lineNumber: line.lineNumber,
      title: line.title,
      pageCount: null,
      bookId: null,
      status: "invalid",
      reason: "",
    };
    if (line.key && (occurrences.get(line.key) ?? 0) > 1) {
      return { ...row, reason: "Çakışma: aynı kitap adı birden fazla satırda var; uygulanmayacak." };
    }
    if (line.parts.length !== 2 || !line.key) {
      return { ...row, reason: "Kitap Adı | Sayfa Sayısı biçiminde olmalı." };
    }
    const pageCount = parsePageCount(line.parts[1]);
    if (pageCount === null) {
      return { ...row, reason: "Sayfa sayısı 1–20000 arasında tam sayı olmalı." };
    }
    const matches = booksByTitle.get(line.key) ?? [];
    if (!matches.length) {
      return { ...row, pageCount, status: "unmatched", reason: "Kitaplıkta tam eşleşme bulunamadı." };
    }
    if (matches.length !== 1) {
      return { ...row, pageCount, reason: "Çakışma: kitaplıkta aynı ada sahip birden fazla kitap var; uygulanmayacak." };
    }
    return { ...row, pageCount, bookId: matches[0].id, status: "matched", reason: `${matches[0].title} | ${pageCount}` };
  });
}


