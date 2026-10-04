"use client";
import ReturnLink from "../../../../../components/ReturnLink";


import Link from "next/link";
import { FormEvent, useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { createClient } from "../../../../../../utils/supabase/client";

type ClassBook = {
  id: number;
  class_id: string;
  title: string;
  author: string | null;
  page_count: number | null;
  created_at: string;
};

export default function ClassBookDetailPage() {
  const params = useParams();
  const router = useRouter();

  const classId = String(params.classId);
  const bookId = String(params.bookId);

  const libraryUrl = `/siniflarim/${classId}/kitaplar/kitaplik`;

  const [book, setBook] = useState<ClassBook | null>(null);

  const [title, setTitle] = useState("");
  const [author, setAuthor] = useState("");
  const [pageCount, setPageCount] = useState("");

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const busy = loading || saving || deleting;

  useEffect(() => {
    async function loadBook() {
      setLoading(true);
      setError("");

      try {
        const supabase = createClient();

        const {
          data: { user },
          error: authError,
        } = await supabase.auth.getUser();

        if (authError || !user) {
          setError(
            "Oturum bilgisi alınamadı. Lütfen tekrar giriş yapın."
          );
          return;
        }

        const { data, error: loadError } = await supabase
          .from("class_books")
          .select(
            "id, class_id, title, author, page_count, created_at"
          )
          .eq("id", bookId)
          .eq("class_id", classId)
          .maybeSingle();

        if (loadError) {
          console.error(loadError);
          setError("Kitap bilgileri yüklenemedi.");
          return;
        }

        if (!data) {
          setError("Kitap bulunamadı.");
          return;
        }

        const loadedBook = data as ClassBook;

        setBook(loadedBook);
        setTitle(loadedBook.title);
        setAuthor(loadedBook.author ?? "");
        setPageCount(
          loadedBook.page_count !== null
            ? String(loadedBook.page_count)
            : ""
        );
      } catch (err) {
        console.error(err);
        setError("Beklenmeyen bir hata oluştu.");
      } finally {
        setLoading(false);
      }
    }

    void loadBook();
  }, [bookId, classId]);

  async function handleSubmit(
    event: FormEvent<HTMLFormElement>
  ) {
    event.preventDefault();

    if (saving || deleting || !book) {
      return;
    }

    setError("");
    setSuccess("");

    const cleanTitle = title.trim();
    const cleanAuthor = author.trim();
    const cleanPageCount = pageCount.trim();

    if (!cleanTitle) {
      setError("Kitap adı zorunludur.");
      return;
    }

    let numericPageCount: number | null = null;

    if (cleanPageCount) {
      const parsedPageCount = Number(cleanPageCount);

      if (
        !Number.isInteger(parsedPageCount) ||
        parsedPageCount <= 0
      ) {
        setError(
          "Sayfa sayısı 0'dan büyük bir tam sayı olmalıdır."
        );
        return;
      }

      numericPageCount = parsedPageCount;
    }

    setSaving(true);

    try {
      const supabase = createClient();

      const {
        data: { user },
        error: authError,
      } = await supabase.auth.getUser();

      if (authError || !user) {
        setError(
          "Oturum bilgisi alınamadı. Lütfen tekrar giriş yapın."
        );
        return;
      }

      const { data, error: updateError } = await supabase
        .from("class_books")
        .update({
          title: cleanTitle,
          author: cleanAuthor || null,
          page_count: numericPageCount,
        })
        .eq("id", bookId)
        .eq("class_id", classId)
        .select(
          "id, class_id, title, author, page_count, created_at"
        )
        .maybeSingle();

      if (updateError) {
        console.error(updateError);
        setError("Kitap güncellenemedi.");
        return;
      }

      if (!data) {
        setError("Güncellenecek kitap bulunamadı.");
        return;
      }

      const updatedBook = data as ClassBook;

      setBook(updatedBook);
      setTitle(updatedBook.title);
      setAuthor(updatedBook.author ?? "");
      setPageCount(
        updatedBook.page_count !== null
          ? String(updatedBook.page_count)
          : ""
      );

      setSuccess("Kitap bilgileri başarıyla güncellendi.");

      router.refresh();
    } catch (err) {
      console.error(err);
      setError("Beklenmeyen bir hata oluştu.");
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete() {
    if (deleting || saving || !book) {
      return;
    }

    const confirmed = window.confirm(
      `"${book.title}" kitabını sınıf kitaplığından silmek istediğinize emin misiniz?\n\nBu işlem geri alınamaz.`
    );

    if (!confirmed) {
      return;
    }

    setDeleting(true);
    setError("");
    setSuccess("");

    try {
      const supabase = createClient();

      const {
        data: { user },
        error: authError,
      } = await supabase.auth.getUser();

      if (authError || !user) {
        setError(
          "Oturum bilgisi alınamadı. Lütfen tekrar giriş yapın."
        );
        return;
      }

      const { data, error: deleteError } = await supabase
        .from("class_books")
        .delete()
        .eq("id", bookId)
        .eq("class_id", classId)
        .select("id");

      if (deleteError) {
        console.error(deleteError);
        setError("Kitap silinemedi.");
        return;
      }

      if (!data || data.length === 0) {
        setError("Silinecek kitap bulunamadı.");
        return;
      }

      router.replace(libraryUrl);
      router.refresh();
    } catch (err) {
      console.error(err);
      setError("Beklenmeyen bir hata oluştu.");
    } finally {
      setDeleting(false);
    }
  }

  return (
    <main className="min-h-screen bg-slate-50">
      <div className="mx-auto max-w-3xl space-y-7 p-5 md:p-8">
        <ReturnLink
          fallbackHref={libraryUrl}
          className="inline-flex text-sm font-semibold text-blue-600 transition hover:text-blue-700"
        >
          ← Sınıf Kitaplığına dön
        </ReturnLink>

        {/* BAŞLIK */}
        <section className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm ui-page-header">
          <div className="bg-gradient-to-r from-amber-50 via-white to-white p-6 md:p-7">
            <div className="flex items-center gap-4">
              <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-amber-500 text-3xl text-white shadow-sm">
                📖
              </div>

              <div className="min-w-0">
                <p className="text-sm font-semibold text-amber-600">
                  Sınıf Kitaplığı
                </p>

                <h1 className="mt-1 truncate text-2xl font-bold text-slate-900 md:text-3xl">
                  {loading
                    ? "Kitap yükleniyor..."
                    : book?.title ?? "Kitap Detayı"}
                </h1>

                <p className="mt-2 text-sm text-slate-500">
                  Kitap bilgilerini düzenleyebilir veya kaydı
                  silebilirsiniz.
                </p>
              </div>
            </div>
          </div>
        </section>

        {loading ? (
          <section className="rounded-3xl border border-slate-200 bg-white p-10 text-center shadow-sm">
            <div className="text-4xl">⏳</div>

            <p className="mt-4 text-sm font-medium text-slate-500">
              Kitap bilgileri yükleniyor...
            </p>
          </section>
        ) : !book ? (
          <section className="rounded-3xl border border-red-200 bg-red-50 p-6">
            <h2 className="font-bold text-red-800">
              Kitap açılamadı
            </h2>

            <p className="mt-2 text-sm text-red-700">
              {error || "Kitap bulunamadı."}
            </p>

            <ReturnLink
              fallbackHref={libraryUrl}
              className="mt-5 inline-flex rounded-xl bg-white px-4 py-2 text-sm font-semibold text-red-700 shadow-sm"
            >
              ← Kitaplığa dön
            </ReturnLink>
          </section>
        ) : (
          <>
            {/* DÜZENLEME FORMU */}
            <form
              onSubmit={handleSubmit}
              className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm md:p-7"
            >
              <div>
                <h2 className="text-lg font-bold text-slate-900">
                  Kitap Bilgileri
                </h2>

                <p className="mt-1 text-sm text-slate-500">
                  Değişiklik yaptıktan sonra kaydetmeyi
                  unutmayın.
                </p>
              </div>

              <div className="mt-7 space-y-6">
                <div>
                  <label
                    htmlFor="title"
                    className="mb-2 block text-sm font-semibold text-slate-700"
                  >
                    Kitap Adı
                    <span className="ml-1 text-red-500">
                      *
                    </span>
                  </label>

                  <input
                    id="title"
                    type="text"
                    value={title}
                    onChange={(event) =>
                      setTitle(event.target.value)
                    }
                    disabled={busy}
                    className="w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-blue-500 focus:ring-4 focus:ring-blue-100 disabled:cursor-not-allowed disabled:bg-slate-50"
                  />
                </div>

                <div>
                  <label
                    htmlFor="author"
                    className="mb-2 block text-sm font-semibold text-slate-700"
                  >
                    Yazar
                  </label>

                  <input
                    id="author"
                    type="text"
                    value={author}
                    onChange={(event) =>
                      setAuthor(event.target.value)
                    }
                    disabled={busy}
                    placeholder="Yazar belirtilmedi"
                    className="w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-blue-500 focus:ring-4 focus:ring-blue-100 disabled:cursor-not-allowed disabled:bg-slate-50"
                  />
                </div>

                <div>
                  <label
                    htmlFor="pageCount"
                    className="mb-2 block text-sm font-semibold text-slate-700"
                  >
                    Sayfa Sayısı
                  </label>

                  <input
                    id="pageCount"
                    type="number"
                    min="1"
                    step="1"
                    inputMode="numeric"
                    value={pageCount}
                    onChange={(event) =>
                      setPageCount(event.target.value)
                    }
                    disabled={busy}
                    placeholder="Sayfa sayısı"
                    className="w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-blue-500 focus:ring-4 focus:ring-blue-100 disabled:cursor-not-allowed disabled:bg-slate-50"
                  />
                </div>
              </div>

              {error && (
                <div
                  role="alert"
                  className="mt-6 rounded-xl border border-red-200 bg-red-50 p-4 text-sm font-medium text-red-700"
                >
                  {error}
                </div>
              )}

              {success && (
                <div
                  role="status"
                  className="mt-6 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm font-medium text-emerald-700"
                >
                  ✅ {success}
                </div>
              )}

              <div className="mt-8 flex flex-col-reverse gap-3 border-t border-slate-100 pt-6 sm:flex-row sm:justify-end">
                <Link
                  href={libraryUrl}
                  className={`inline-flex items-center justify-center rounded-xl border border-slate-300 px-5 py-3 text-sm font-semibold text-slate-700 transition hover:bg-slate-50 ${
                    saving || deleting
                      ? "pointer-events-none opacity-50"
                      : ""
                  }`}
                >
                  İptal
                </Link>

                <button
                  type="submit"
                  disabled={busy}
                  className="inline-flex items-center justify-center rounded-xl bg-blue-600 px-6 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:bg-blue-300"
                >
                  {saving ? (
                    <>
                      <span className="mr-2">⏳</span>
                      Kaydediliyor...
                    </>
                  ) : (
                    <>
                      <span className="mr-2">💾</span>
                      Değişiklikleri Kaydet
                    </>
                  )}
                </button>
              </div>
            </form>

            {/* KAYIT BİLGİSİ */}
            <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
              <p className="text-xs font-semibold uppercase tracking-wide text-slate-400">
                Kayıt Bilgisi
              </p>

              <div className="mt-3 flex flex-wrap gap-3 text-sm text-slate-600">
                <span className="rounded-lg bg-slate-50 px-3 py-2">
                  Kitap No:{" "}
                  <strong className="text-slate-800">
                    {book.id}
                  </strong>
                </span>

                <span className="rounded-lg bg-slate-50 px-3 py-2">
                  Eklenme:{" "}
                  <strong className="text-slate-800">
                    {formatDate(book.created_at)}
                  </strong>
                </span>
              </div>
            </section>

            {/* TEHLİKELİ ALAN */}
            <section className="rounded-3xl border border-red-200 bg-red-50 p-6">
              <h2 className="font-bold text-red-900">
                🗑️ Kitabı Sil
              </h2>

              <p className="mt-2 text-sm leading-6 text-red-700">
                Bu işlem kitabı sınıf kitaplığından kalıcı
                olarak kaldırır. Öğrencilerin mevcut okuma
                kayıtları ayrı tutulduğu için bu işlem yalnızca
                sınıf kitaplığı kaydını siler.
              </p>

              <button
                type="button"
                onClick={handleDelete}
                disabled={busy}
                className="mt-5 inline-flex items-center justify-center rounded-xl border border-red-300 bg-white px-5 py-3 text-sm font-semibold text-red-700 transition hover:bg-red-100 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {deleting
                  ? "⏳ Siliniyor..."
                  : "🗑️ Kitabı Sınıf Kitaplığından Sil"}
              </button>
            </section>
          </>
        )}
      </div>
    </main>
  );
}

function formatDate(value: string) {
  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return "—";
  }

  return new Intl.DateTimeFormat("tr-TR", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  }).format(date);
}