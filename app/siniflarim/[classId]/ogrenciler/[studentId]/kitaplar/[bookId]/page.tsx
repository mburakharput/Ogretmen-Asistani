"use client";
import DateInput from "../../../../../../components/DateInput";
import ReturnLink from "../../../../../../components/ReturnLink";


import Link from "next/link";
import { FormEvent, useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { createClient } from "../../../../../../../utils/supabase/client";

type BookStatus = "reading" | "completed" | "abandoned";

type Book = {
  id: number;
  student_id: number;
  class_id: string;
  title: string;
  author: string | null;
  page_count: number | null;
  status: BookStatus;
  started_at: string | null;
  finished_at: string | null;
};

export default function BookDetailPage() {
  const params = useParams<{
    classId: string;
    studentId: string;
    bookId: string;
  }>();

  const router = useRouter();

  const classId = params.classId;
  const studentId = params.studentId;
  const bookId = params.bookId;

  const booksUrl =
    `/siniflarim/${classId}/ogrenciler/${studentId}/kitaplar`;

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const [book, setBook] = useState<Book | null>(null);

  const [title, setTitle] = useState("");
  const [author, setAuthor] = useState("");
  const [pageCount, setPageCount] = useState("");
  const [status, setStatus] = useState<BookStatus>("reading");
  const [startedAt, setStartedAt] = useState("");
  const [finishedAt, setFinishedAt] = useState("");

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const busy = saving || deleting;

  useEffect(() => {
    async function loadBook() {
      setLoading(true);
      setError("");

      try {
        const supabase = createClient();

        const { data, error: loadError } = await supabase
          .from("student_books")
          .select(
            "id, student_id, class_id, title, author, page_count, status, started_at, finished_at"
          )
          .eq("id", bookId)
          .eq("student_id", studentId)
          .eq("class_id", classId)
          .maybeSingle();

        if (loadError) {
          setError(
            `Kitap bilgileri yüklenemedi: ${loadError.message}`
          );
          return;
        }

        if (!data) {
          setError("Kitap kaydı bulunamadı.");
          return;
        }

        const loadedBook = data as Book;

        setBook(loadedBook);
        setTitle(loadedBook.title);
        setAuthor(loadedBook.author ?? "");
        setPageCount(
          loadedBook.page_count
            ? String(loadedBook.page_count)
            : ""
        );
        setStatus(loadedBook.status);
        setStartedAt(loadedBook.started_at ?? "");
        setFinishedAt(loadedBook.finished_at ?? "");
      } catch (err) {
        console.error(err);
        setError("Beklenmeyen bir hata oluştu.");
      } finally {
        setLoading(false);
      }
    }

    loadBook();
  }, [bookId, studentId, classId]);

  async function handleSubmit(
    event: FormEvent<HTMLFormElement>
  ) {
    event.preventDefault();

    setError("");
    setSuccess("");

    const cleanTitle = title.trim();
    const cleanAuthor = author.trim();

    if (!cleanTitle) {
      setError("Kitap adı zorunludur.");
      return;
    }

    let numericPageCount: number | null = null;

    if (pageCount.trim()) {
      numericPageCount = Number(pageCount);

      if (
        !Number.isInteger(numericPageCount) ||
        numericPageCount <= 0
      ) {
        setError(
          "Sayfa sayısı 0'dan büyük bir tam sayı olmalıdır."
        );
        return;
      }
    }

    if (
      startedAt &&
      finishedAt &&
      finishedAt < startedAt
    ) {
      setError(
        "Bitiş tarihi başlangıç tarihinden önce olamaz."
      );
      return;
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
          "Oturum bilgisi alınamadı. Lütfen yeniden giriş yapın."
        );
        return;
      }

      const { data, error: updateError } = await supabase
        .from("student_books")
        .update({
          title: cleanTitle,
          author: cleanAuthor || null,
          page_count: numericPageCount,
          status,
          started_at: startedAt || null,
          finished_at:
            status === "completed"
              ? finishedAt || null
              : null,
        })
        .eq("id", bookId)
        .eq("student_id", studentId)
        .eq("class_id", classId)
        .select(
          "id, student_id, class_id, title, author, page_count, status, started_at, finished_at"
        )
        .maybeSingle();

      if (updateError) {
        setError(
          `Kitap güncellenemedi: ${updateError.message}`
        );
        return;
      }

      if (!data) {
        setError(
          "Güncellenecek kitap kaydı bulunamadı."
        );
        return;
      }

      setBook(data as Book);
      setFinishedAt(data.finished_at ?? "");
      setSuccess("Kitap bilgileri başarıyla güncellendi.");

      router.refresh();
    } catch (err) {
      console.error(err);

      setError(
        "Beklenmeyen bir hata oluştu. Lütfen tekrar deneyin."
      );
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete() {
    if (!book) {
      return;
    }

    const confirmed = window.confirm(
      `"${book.title}" kitabını silmek istediğine emin misin?\n\nBu işlem geri alınamaz.`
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
          "Oturum bilgisi alınamadı. Lütfen yeniden giriş yapın."
        );
        return;
      }

      const { data, error: deleteError } = await supabase
        .from("student_books")
        .delete()
        .eq("id", bookId)
        .eq("student_id", studentId)
        .eq("class_id", classId)
        .select("id");

      if (deleteError) {
        setError(
          `Kitap silinemedi: ${deleteError.message}`
        );
        return;
      }

      if (!data || data.length === 0) {
        setError(
          "Silinecek kitap kaydı bulunamadı."
        );
        return;
      }

      router.replace(booksUrl);
      router.refresh();
    } catch (err) {
      console.error(err);

      setError(
        "Silme sırasında beklenmeyen bir hata oluştu."
      );
    } finally {
      setDeleting(false);
    }
  }

  function handleStatusChange(
    newStatus: BookStatus
  ) {
    setStatus(newStatus);
    setSuccess("");

    if (newStatus !== "completed") {
      setFinishedAt("");
    }
  }

  if (loading) {
    return (
      <main className="min-h-screen bg-slate-50">
        <div className="mx-auto max-w-3xl p-5 md:p-8">
          <div className="rounded-3xl border border-slate-200 bg-white p-10 text-center shadow-sm">
            <div className="text-4xl">📚</div>

            <p className="mt-4 font-semibold text-slate-700">
              Kitap bilgileri yükleniyor...
            </p>
          </div>
        </div>
      </main>
    );
  }

  if (!book) {
    return (
      <main className="min-h-screen bg-slate-50">
        <div className="mx-auto max-w-3xl p-5 md:p-8">
          <ReturnLink
            fallbackHref={booksUrl}
            className="text-sm font-semibold text-blue-600 hover:text-blue-700"
          >
            ← Kitaplara dön
          </ReturnLink>

          <div className="mt-6 rounded-2xl border border-red-200 bg-red-50 p-5 text-sm font-medium text-red-700">
            {error || "Kitap kaydı bulunamadı."}
          </div>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-slate-50">
      <div className="mx-auto max-w-3xl space-y-6 p-5 md:p-8">
        {/* ÜST NAVİGASYON */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <ReturnLink
            fallbackHref={booksUrl}
            className="text-sm font-semibold text-blue-600 transition hover:text-blue-700"
          >
            ← Kitap & Okuma sayfasına dön
          </ReturnLink>

          <span className="text-xs font-medium text-slate-400">
            Kitap Detayı
          </span>
        </div>

        {/* BAŞLIK */}
        <section className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm ui-page-header">
          <div className="bg-gradient-to-r from-blue-50 via-white to-white p-6 md:p-7">
            <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex min-w-0 items-center gap-4">
                <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-blue-600 text-2xl text-white shadow-sm">
                  📘
                </div>

                <div className="min-w-0">
                  <p className="text-sm font-semibold text-blue-600">
                    Kitap Detayı
                  </p>

                  <h1 className="mt-1 truncate text-2xl font-bold text-slate-900">
                    {book.title}
                  </h1>

                  <p className="mt-1 text-sm text-slate-500">
                    {book.author || "Yazar belirtilmedi"}
                  </p>
                </div>
              </div>

              <StatusBadge status={status} />
            </div>
          </div>
        </section>

        {/* HIZLI DURUM DEĞİŞTİRME */}
        <section className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
          <h2 className="font-bold text-slate-900">
            Okuma Durumu
          </h2>

          <p className="mt-1 text-sm text-slate-500">
            Kitabın öğrencideki güncel durumunu seç.
          </p>

          <div className="mt-4 grid gap-3 sm:grid-cols-3">
            <StatusButton
              active={status === "reading"}
              disabled={busy}
              onClick={() =>
                handleStatusChange("reading")
              }
              icon="📖"
              title="Okuyor"
            />

            <StatusButton
              active={status === "completed"}
              disabled={busy}
              onClick={() =>
                handleStatusChange("completed")
              }
              icon="✅"
              title="Tamamlandı"
            />

            <StatusButton
              active={status === "abandoned"}
              disabled={busy}
              onClick={() =>
                handleStatusChange("abandoned")
              }
              icon="⏹️"
              title="Bıraktı"
            />
          </div>

          <p className="mt-4 text-xs text-slate-400">
            Durumu değiştirdikten sonra aşağıdaki
            &quot;Değişiklikleri Kaydet&quot; butonuna bas.
          </p>
        </section>

        {/* DÜZENLEME FORMU */}
        <form
          onSubmit={handleSubmit}
          className="space-y-6 rounded-3xl border border-slate-200 bg-white p-6 shadow-sm md:p-7"
        >
          <div>
            <h2 className="text-lg font-bold text-slate-900">
              Kitap Bilgileri
            </h2>

            <p className="mt-1 text-sm text-slate-500">
              Kitabın kayıtlı bilgilerini buradan
              düzenleyebilirsin.
            </p>
          </div>

          {/* KİTAP ADI */}
          <div>
            <label
              htmlFor="title"
              className="mb-2 block text-sm font-semibold text-slate-700"
            >
              Kitap Adı *
            </label>

            <input
              id="title"
              type="text"
              value={title}
              onChange={(event) => {
                setTitle(event.target.value);
                setSuccess("");
              }}
              disabled={busy}
              className="w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-slate-900 outline-none transition focus:border-blue-500 focus:ring-4 focus:ring-blue-100 disabled:bg-slate-100"
            />
          </div>

          {/* YAZAR */}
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
              onChange={(event) => {
                setAuthor(event.target.value);
                setSuccess("");
              }}
              disabled={busy}
              className="w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-slate-900 outline-none transition focus:border-blue-500 focus:ring-4 focus:ring-blue-100 disabled:bg-slate-100"
            />
          </div>

          {/* SAYFA SAYISI */}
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
              value={pageCount}
              onChange={(event) => {
                setPageCount(event.target.value);
                setSuccess("");
              }}
              disabled={busy}
              className="w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-slate-900 outline-none transition focus:border-blue-500 focus:ring-4 focus:ring-blue-100 disabled:bg-slate-100"
            />
          </div>

          {/* TARİHLER */}
          <div className="grid gap-5 sm:grid-cols-2">
            <div>
              <label
                htmlFor="startedAt"
                className="mb-2 block text-sm font-semibold text-slate-700"
              >
                Başlangıç Tarihi
              </label>

              <DateInput
                id="startedAt"
                type="date"
                value={startedAt}
                onChange={(event) => {
                  setStartedAt(event.target.value);
                  setSuccess("");
                }}
                disabled={busy}
                className="w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-slate-900 outline-none transition focus:border-blue-500 focus:ring-4 focus:ring-blue-100 disabled:bg-slate-100"
              />
            </div>

            <div>
              <label
                htmlFor="finishedAt"
                className="mb-2 block text-sm font-semibold text-slate-700"
              >
                Bitiş Tarihi
              </label>

              <DateInput
                id="finishedAt"
                type="date"
                value={finishedAt}
                onChange={(event) => {
                  setFinishedAt(event.target.value);
                  setSuccess("");
                }}
                disabled={
                  busy || status !== "completed"
                }
                className="w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-slate-900 outline-none transition focus:border-blue-500 focus:ring-4 focus:ring-blue-100 disabled:cursor-not-allowed disabled:bg-slate-100 disabled:text-slate-400"
              />

              {status !== "completed" && (
                <p className="mt-2 text-xs text-slate-400">
                  Bitiş tarihi yalnızca tamamlanan kitaplar
                  için kullanılabilir.
                </p>
              )}
            </div>
          </div>

          {/* HATA */}
          {error && (
            <div
              role="alert"
              className="rounded-2xl border border-red-200 bg-red-50 p-4 text-sm font-medium text-red-700"
            >
              {error}
            </div>
          )}

          {/* BAŞARI */}
          {success && (
            <div
              role="status"
              className="rounded-2xl border border-emerald-200 bg-emerald-50 p-4 text-sm font-medium text-emerald-700"
            >
              ✅ {success}
            </div>
          )}

          {/* KAYDET */}
          <div className="flex flex-col-reverse gap-3 border-t border-slate-100 pt-6 sm:flex-row sm:justify-end">
            <Link
              href={booksUrl}
              className={`inline-flex items-center justify-center rounded-xl border border-slate-300 bg-white px-5 py-3 text-sm font-semibold text-slate-700 transition hover:bg-slate-50 ${
                busy
                  ? "pointer-events-none opacity-50"
                  : ""
              }`}
            >
              İptal
            </Link>

            <button
              type="submit"
              disabled={busy}
              className="inline-flex items-center justify-center rounded-xl bg-blue-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:bg-blue-300"
            >
              {saving
                ? "Kaydediliyor..."
                : "💾 Değişiklikleri Kaydet"}
            </button>
          </div>
        </form>

        {/* TEHLİKELİ ALAN */}
        <section className="rounded-3xl border border-red-200 bg-white p-6 shadow-sm">
          <h2 className="font-bold text-red-700">
            Kitap Kaydını Sil
          </h2>

          <p className="mt-2 text-sm leading-6 text-slate-500">
            Bu kitabı öğrencinin okuma geçmişinden tamamen
            kaldırır. Bu işlem geri alınamaz.
          </p>

          <button
            type="button"
            onClick={handleDelete}
            disabled={busy}
            className="mt-5 inline-flex items-center justify-center rounded-xl border border-red-200 bg-red-50 px-4 py-2.5 text-sm font-semibold text-red-700 transition hover:bg-red-100 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {deleting
              ? "Siliniyor..."
              : "🗑️ Kitap Kaydını Sil"}
          </button>
        </section>
      </div>
    </main>
  );
}

function StatusBadge({
  status,
}: {
  status: BookStatus;
}) {
  if (status === "completed") {
    return (
      <span className="self-start rounded-full bg-emerald-100 px-3 py-1.5 text-xs font-semibold text-emerald-700">
        ✅ Tamamlandı
      </span>
    );
  }

  if (status === "abandoned") {
    return (
      <span className="self-start rounded-full bg-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-700">
        ⏹️ Bıraktı
      </span>
    );
  }

  return (
    <span className="self-start rounded-full bg-blue-100 px-3 py-1.5 text-xs font-semibold text-blue-700">
      📖 Okuyor
    </span>
  );
}

function StatusButton({
  active,
  disabled,
  onClick,
  icon,
  title,
}: {
  active: boolean;
  disabled: boolean;
  onClick: () => void;
  icon: string;
  title: string;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      className={`rounded-2xl border p-4 text-left transition ${
        active
          ? "border-blue-500 bg-blue-50 ring-2 ring-blue-100"
          : "border-slate-200 bg-white hover:border-blue-200 hover:bg-slate-50"
      } disabled:cursor-not-allowed disabled:opacity-50`}
    >
      <div className="text-2xl">
        {icon}
      </div>

      <div
        className={`mt-2 text-sm font-bold ${
          active
            ? "text-blue-700"
            : "text-slate-700"
        }`}
      >
        {title}
      </div>

      {active && (
        <div className="mt-1 text-xs font-semibold text-blue-500">
          Seçili
        </div>
      )}
    </button>
  );
}