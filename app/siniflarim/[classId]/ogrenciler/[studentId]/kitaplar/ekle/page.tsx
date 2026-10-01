"use client";

import Link from "next/link";
import { FormEvent, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { createClient } from "../../../../../../../utils/supabase/client";

type BookStatus = "reading" | "completed" | "abandoned";

export default function AddBookPage() {
  const params = useParams<{
    classId: string;
    studentId: string;
  }>();

  const router = useRouter();

  const classId = params.classId;
  const studentId = params.studentId;

  const [title, setTitle] = useState("");
  const [author, setAuthor] = useState("");
  const [pageCount, setPageCount] = useState("");
  const [status, setStatus] = useState<BookStatus>("reading");
  const [startedAt, setStartedAt] = useState("");
  const [finishedAt, setFinishedAt] = useState("");

  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const booksUrl =
    `/siniflarim/${classId}/ogrenciler/${studentId}/kitaplar`;

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    setError("");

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
        setError("Sayfa sayısı 0'dan büyük bir tam sayı olmalıdır.");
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

      const { data: student, error: studentError } =
        await supabase
          .from("students")
          .select("id, class_id")
          .eq("id", studentId)
          .eq("class_id", classId)
          .maybeSingle();

      if (studentError) {
        setError("Öğrenci bilgileri kontrol edilemedi.");
        return;
      }

      if (!student) {
        setError(
          "Öğrenci bulunamadı veya bu sınıfa ait değil."
        );
        return;
      }

      const { error: insertError } = await supabase
        .from("student_books")
        .insert({
          student_id: student.id,
          class_id: classId,
          title: cleanTitle,
          author: cleanAuthor || null,
          page_count: numericPageCount,
          status,
          started_at: startedAt || null,
          finished_at:
            status === "completed"
              ? finishedAt || null
              : null,
        });

      if (insertError) {
        console.error(insertError);

        setError(
          `Kitap kaydedilemedi: ${insertError.message}`
        );
        return;
      }

      router.replace(booksUrl);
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

  return (
    <main className="min-h-screen bg-slate-50">
      <div className="mx-auto max-w-3xl space-y-6 p-5 md:p-8">
        {/* GERİ DÖN */}
        <div>
          <Link
            href={booksUrl}
            className="text-sm font-semibold text-blue-600 transition hover:text-blue-700"
          >
            ← Kitap & Okuma sayfasına dön
          </Link>
        </div>

        {/* BAŞLIK */}
        <section className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm">
          <div className="bg-gradient-to-r from-blue-50 via-white to-white p-6 md:p-7">
            <div className="flex items-center gap-4">
              <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-blue-600 text-2xl text-white shadow-sm">
                📚
              </div>

              <div>
                <p className="text-sm font-semibold text-blue-600">
                  Kitap & Okuma
                </p>

                <h1 className="mt-1 text-2xl font-bold text-slate-900">
                  Yeni Kitap Ekle
                </h1>

                <p className="mt-1 text-sm text-slate-500">
                  Öğrencinin okuma kaydına yeni bir kitap ekle.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* FORM */}
        <form
          onSubmit={handleSubmit}
          className="space-y-6 rounded-3xl border border-slate-200 bg-white p-6 shadow-sm md:p-7"
        >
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
              onChange={(event) =>
                setTitle(event.target.value)
              }
              placeholder="Örn. Küçük Prens"
              disabled={saving}
              autoFocus
              className="w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-blue-500 focus:ring-4 focus:ring-blue-100 disabled:bg-slate-100"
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
              onChange={(event) =>
                setAuthor(event.target.value)
              }
              placeholder="Örn. Antoine de Saint-Exupéry"
              disabled={saving}
              className="w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-blue-500 focus:ring-4 focus:ring-blue-100 disabled:bg-slate-100"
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
              onChange={(event) =>
                setPageCount(event.target.value)
              }
              placeholder="Örn. 112"
              disabled={saving}
              className="w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-blue-500 focus:ring-4 focus:ring-blue-100 disabled:bg-slate-100"
            />
          </div>

          {/* DURUM */}
          <div>
            <label
              htmlFor="status"
              className="mb-2 block text-sm font-semibold text-slate-700"
            >
              Okuma Durumu *
            </label>

            <select
              id="status"
              value={status}
              onChange={(event) => {
                const newStatus =
                  event.target.value as BookStatus;

                setStatus(newStatus);

                if (newStatus !== "completed") {
                  setFinishedAt("");
                }
              }}
              disabled={saving}
              className="w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-slate-900 outline-none transition focus:border-blue-500 focus:ring-4 focus:ring-blue-100 disabled:bg-slate-100"
            >
              <option value="reading">
                📖 Okuyor
              </option>

              <option value="completed">
                ✅ Tamamlandı
              </option>

              <option value="abandoned">
                ⏹️ Bıraktı
              </option>
            </select>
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

              <input
                id="startedAt"
                type="date"
                value={startedAt}
                onChange={(event) =>
                  setStartedAt(event.target.value)
                }
                disabled={saving}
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

              <input
                id="finishedAt"
                type="date"
                value={finishedAt}
                onChange={(event) =>
                  setFinishedAt(event.target.value)
                }
                disabled={
                  saving || status !== "completed"
                }
                className="w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-slate-900 outline-none transition focus:border-blue-500 focus:ring-4 focus:ring-blue-100 disabled:cursor-not-allowed disabled:bg-slate-100 disabled:text-slate-400"
              />

              {status !== "completed" && (
                <p className="mt-2 text-xs text-slate-400">
                  Bitiş tarihi için önce durumu
                  &quot;Tamamlandı&quot; seç.
                </p>
              )}
            </div>
          </div>

          {/* BİLGİ */}
          <div className="rounded-2xl border border-blue-100 bg-blue-50 p-4">
            <div className="flex gap-3">
              <span className="text-xl">
                💡
              </span>

              <div>
                <p className="text-sm font-semibold text-blue-900">
                  Okuma takibi
                </p>

                <p className="mt-1 text-sm leading-6 text-blue-700">
                  Kitabı öğrenci henüz bitirmediyse
                  &quot;Okuyor&quot; olarak ekleyebilirsin.
                  Bitirdiğinde durumunu daha sonra
                  &quot;Tamamlandı&quot; olarak değiştireceğiz.
                </p>
              </div>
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

          {/* BUTONLAR */}
          <div className="flex flex-col-reverse gap-3 border-t border-slate-100 pt-6 sm:flex-row sm:justify-end">
            <Link
              href={booksUrl}
              className={`inline-flex items-center justify-center rounded-xl border border-slate-300 bg-white px-5 py-3 text-sm font-semibold text-slate-700 transition hover:bg-slate-50 ${
                saving
                  ? "pointer-events-none opacity-50"
                  : ""
              }`}
            >
              İptal
            </Link>

            <button
              type="submit"
              disabled={saving}
              className="inline-flex items-center justify-center rounded-xl bg-blue-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:bg-blue-300"
            >
              {saving
                ? "Kaydediliyor..."
                : "📚 Kitabı Kaydet"}
            </button>
          </div>
        </form>
      </div>
    </main>
  );
}