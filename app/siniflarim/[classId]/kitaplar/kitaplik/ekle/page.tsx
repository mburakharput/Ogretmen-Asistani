"use client";
import ReturnLink from "../../../../../components/ReturnLink";


import Link from "next/link";
import { FormEvent, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { createClient } from "../../../../../../utils/supabase/client";

export default function AddClassBookPage() {
  const params = useParams();
  const router = useRouter();

  const classId = String(params.classId);

  const [title, setTitle] = useState("");
  const [author, setAuthor] = useState("");
  const [pageCount, setPageCount] = useState("");

  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const libraryUrl = `/siniflarim/${classId}/kitaplar/kitaplik`;

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (saving) {
      return;
    }

    setError("");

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

      const { error: insertError } = await supabase
        .from("class_books")
        .insert({
          class_id: classId,
          title: cleanTitle,
          author: cleanAuthor || null,
          page_count: numericPageCount,
        });

      if (insertError) {
        console.error(insertError);

        setError(
          "Kitap kaydedilemedi. Lütfen tekrar deneyin."
        );
        return;
      }

      router.replace(libraryUrl);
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
      <div className="mx-auto max-w-3xl space-y-7 p-5 md:p-8">
        {/* GERİ DÖN */}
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

              <div>
                <p className="text-sm font-semibold text-amber-600">
                  Sınıf Kitaplığı
                </p>

                <h1 className="mt-1 text-2xl font-bold text-slate-900 md:text-3xl">
                  Yeni Kitap Ekle
                </h1>

                <p className="mt-2 text-sm text-slate-500">
                  Kitabı bir kez tanımlayın; daha sonra
                  öğrencilerin okuma kayıtlarında kullanın.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* FORM */}
        <form
          onSubmit={handleSubmit}
          className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm md:p-7"
        >
          <div>
            <h2 className="text-lg font-bold text-slate-900">
              Kitap Bilgileri
            </h2>

            <p className="mt-1 text-sm text-slate-500">
              Kitap adı zorunludur. Diğer bilgileri daha sonra
              da düzenleyebilirsiniz.
            </p>
          </div>

          <div className="mt-7 space-y-6">
            {/* KİTAP ADI */}
            <div>
              <label
                htmlFor="title"
                className="mb-2 block text-sm font-semibold text-slate-700"
              >
                Kitap Adı
                <span className="ml-1 text-red-500">*</span>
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
                className="w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-blue-500 focus:ring-4 focus:ring-blue-100 disabled:cursor-not-allowed disabled:bg-slate-50"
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
                className="w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-blue-500 focus:ring-4 focus:ring-blue-100 disabled:cursor-not-allowed disabled:bg-slate-50"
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
                inputMode="numeric"
                value={pageCount}
                onChange={(event) =>
                  setPageCount(event.target.value)
                }
                placeholder="Örn. 112"
                disabled={saving}
                className="w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-blue-500 focus:ring-4 focus:ring-blue-100 disabled:cursor-not-allowed disabled:bg-slate-50"
              />

              <p className="mt-2 text-xs text-slate-400">
                Sayfa sayısını bilmiyorsanız boş
                bırakabilirsiniz.
              </p>
            </div>
          </div>

          {/* HATA */}
          {error && (
            <div
              role="alert"
              className="mt-6 rounded-xl border border-red-200 bg-red-50 p-4 text-sm font-medium text-red-700"
            >
              {error}
            </div>
          )}

          {/* BUTONLAR */}
          <div className="mt-8 flex flex-col-reverse gap-3 border-t border-slate-100 pt-6 sm:flex-row sm:justify-end">
            <Link
              href={libraryUrl}
              className={`inline-flex items-center justify-center rounded-xl border border-slate-300 px-5 py-3 text-sm font-semibold text-slate-700 transition hover:bg-slate-50 ${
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
              className="inline-flex items-center justify-center rounded-xl bg-blue-600 px-6 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:bg-blue-300"
            >
              {saving ? (
                <>
                  <span className="mr-2">
                    ⏳
                  </span>
                  Kaydediliyor...
                </>
              ) : (
                <>
                  <span className="mr-2">
                    💾
                  </span>
                  Kitabı Kaydet
                </>
              )}
            </button>
          </div>
        </form>

        {/* BİLGİ */}
        <section className="rounded-2xl border border-blue-100 bg-blue-50 p-5">
          <div className="flex gap-3">
            <span className="text-xl">
              💡
            </span>

            <div>
              <p className="text-sm font-bold text-blue-950">
                Bir kez ekle, tekrar kullan
              </p>

              <p className="mt-1 text-sm leading-6 text-blue-800">
                Buraya eklenen kitaplar sınıf kitaplığında
                saklanacak. Sonraki aşamada öğrenciye kitap
                eklerken bu kitaplığı arayıp tek tıkla seçim
                yapabileceğiz.
              </p>
            </div>
          </div>
        </section>
      </div>
    </main>
  );
}