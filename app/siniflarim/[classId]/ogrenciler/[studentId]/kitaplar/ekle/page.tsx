"use client";
import DateInput from "../../../../../../components/DateInput";
import ReturnLink from "../../../../../../components/ReturnLink";
import { StepFlowBar, StepNavFooter } from "../../../../../../components/StepFlow";


import Link from "next/link";
import {
  FormEvent,
  useEffect,
  useMemo,
  useState,
} from "react";
import { useParams, useRouter } from "next/navigation";
import { createClient } from "../../../../../../../utils/local-db/client";

type BookStatus = "reading" | "completed" | "abandoned";

type ClassBook = {
  id: number;
  class_id: string;
  title: string;
  author: string | null;
  page_count: number | null;
  created_at: string;
};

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

  const [status, setStatus] =
    useState<BookStatus>("reading");

  const [startedAt, setStartedAt] = useState("");
  const [step, setStep] = useState(0);
  const [finishedAt, setFinishedAt] = useState("");

  const [classBooks, setClassBooks] = useState<ClassBook[]>(
    []
  );

  const [selectedClassBookId, setSelectedClassBookId] =
    useState("");

  const [librarySearch, setLibrarySearch] = useState("");

  const [loadingLibrary, setLoadingLibrary] =
    useState(true);

  const [libraryError, setLibraryError] = useState("");

  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const booksUrl =
    `/siniflarim/${classId}/ogrenciler/${studentId}/kitaplar`;

  const classLibraryUrl =
    `/siniflarim/${classId}/kitaplar/kitaplik`;

  useEffect(() => {
    async function loadClassLibrary() {
      setLoadingLibrary(true);
      setLibraryError("");

      try {
        const supabase = createClient();

        const {
          data: { user },
          error: authError,
        } = await supabase.auth.getUser();

        if (authError || !user) {
          setLibraryError(
            "Sınıf kitaplığı yüklenemedi. Oturum bilgisi alınamadı."
          );
          return;
        }

        const { data, error: loadError } = await supabase
          .from("class_books")
          .select(
            "id, class_id, title, author, page_count, created_at"
          )
          .eq("class_id", classId)
          .order("title", { ascending: true });

        if (loadError) {
          console.error(loadError);

          setLibraryError(
            "Sınıf kitaplığı yüklenirken bir hata oluştu."
          );

          return;
        }

        setClassBooks((data ?? []) as ClassBook[]);
      } catch (err) {
        console.error(err);

        setLibraryError(
          "Sınıf kitaplığı yüklenirken beklenmeyen bir hata oluştu."
        );
      } finally {
        setLoadingLibrary(false);
      }
    }

    void loadClassLibrary();
  }, [classId]);

  const filteredClassBooks = useMemo(() => {
    const search = librarySearch
      .trim()
      .toLocaleLowerCase("tr-TR");

    if (!search) {
      return classBooks;
    }

    return classBooks.filter((book) => {
      const titleText = book.title.toLocaleLowerCase("tr-TR");

      const authorText = (book.author ?? "")
        .toLocaleLowerCase("tr-TR");

      return (
        titleText.includes(search) ||
        authorText.includes(search)
      );
    });
  }, [classBooks, librarySearch]);

  function selectClassBook(book: ClassBook) {
    setSelectedClassBookId(String(book.id));

    setTitle(book.title);
    setAuthor(book.author ?? "");

    setPageCount(
      book.page_count !== null
        ? String(book.page_count)
        : ""
    );

    setError("");
  }

  function clearClassBookSelection() {
    setSelectedClassBookId("");
    setTitle("");
    setAuthor("");
    setPageCount("");
    setError("");
  }

  async function handleSubmit(
    event: FormEvent<HTMLFormElement>
  ) {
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

      const { data: student, error: studentError } =
        await supabase
          .from("students")
          .select("id, class_id")
          .eq("id", studentId)
          .eq("class_id", classId)
          .maybeSingle();

      if (studentError) {
        setError(
          "Öğrenci bilgileri kontrol edilemedi."
        );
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
      <div className="mx-auto max-w-4xl space-y-6 p-5 md:p-8">
        {/* GERİ DÖN */}
        <div>
          <ReturnLink
            fallbackHref={booksUrl}
            className="text-sm font-semibold text-blue-600 transition hover:text-blue-700"
          >
            ← Kitap & Okuma sayfasına dön
          </ReturnLink>
        </div>

        {/* BAŞLIK */}
        <section className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm ui-page-header">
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
                  Sınıf kitaplığından bir kitap seç veya
                  bilgileri elle gir.
                </p>
              </div>
            </div>
          </div>
        </section>

        <StepFlowBar
          steps={[
            { id: "pick", title: "Kitap Seç", description: "Kitaplıktan seç veya elle geç" },
            { id: "details", title: "Okuma Bilgileri", description: "Durum, tarih ve kaydet" },
          ]}
          currentIndex={step}
          onSelect={setStep}
          ariaLabel="Öğrenci kitap ekleme adımları"
        />

        {/* SINIF KİTAPLIĞI */}
        {step === 0 && (
        <section className="rounded-3xl border border-amber-200 bg-white p-6 shadow-sm md:p-7">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
            <div>
              <div className="flex items-center gap-2">
                <span className="text-2xl">📚</span>

                <h2 className="text-lg font-bold text-slate-900">
                  Sınıf Kitaplığından Seç
                </h2>
              </div>

              <p className="mt-2 text-sm leading-6 text-slate-500">
                Kitabı seçtiğinde kitap adı, yazar ve sayfa
                sayısı otomatik doldurulur.
              </p>
            </div>

            <Link
              href={classLibraryUrl}
              className="inline-flex shrink-0 items-center justify-center rounded-xl border border-amber-300 bg-amber-50 px-4 py-2.5 text-sm font-semibold text-amber-800 transition hover:bg-amber-100"
            >
              📖 Sınıf Kitaplığını Aç
            </Link>
          </div>

          {loadingLibrary ? (
            <div className="mt-6 rounded-2xl bg-slate-50 p-6 text-center">
              <div className="text-2xl">⏳</div>

              <p className="mt-2 text-sm font-medium text-slate-500">
                Sınıf kitaplığı yükleniyor...
              </p>
            </div>
          ) : libraryError ? (
            <div className="mt-6 rounded-2xl border border-red-200 bg-red-50 p-4 text-sm font-medium text-red-700">
              {libraryError}
            </div>
          ) : classBooks.length === 0 ? (
            <div className="mt-6 rounded-2xl border border-dashed border-amber-300 bg-amber-50 p-6 text-center">
              <div className="text-3xl">📭</div>

              <h3 className="mt-3 font-bold text-slate-900">
                Sınıf kitaplığı boş
              </h3>

              <p className="mt-2 text-sm text-slate-600">
                İstersen aşağıdaki alanlardan kitabı elle
                ekleyebilirsin.
              </p>

              <Link
                href={`${classLibraryUrl}/ekle`}
                className="mt-4 inline-flex rounded-xl bg-amber-500 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-amber-600"
              >
                + Sınıf Kitaplığına Kitap Ekle
              </Link>
            </div>
          ) : (
            <>
              {/* ARAMA */}
              <div className="mt-6">
                <label
                  htmlFor="librarySearch"
                  className="mb-2 block text-sm font-semibold text-slate-700"
                >
                  Kitap Ara
                </label>

                <input
                  id="librarySearch"
                  type="text"
                  value={librarySearch}
                  onChange={(event) =>
                    setLibrarySearch(event.target.value)
                  }
                  placeholder="Kitap adı veya yazar ara..."
                  disabled={saving}
                  className="w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-amber-500 focus:ring-4 focus:ring-amber-100 disabled:bg-slate-100"
                />
              </div>

              {/* KİTAP LİSTESİ */}
              <div className="mt-4 max-h-80 space-y-2 overflow-y-auto pr-1">
                {filteredClassBooks.length === 0 ? (
                  <div className="rounded-2xl bg-slate-50 p-5 text-center text-sm text-slate-500">
                    Aramana uygun kitap bulunamadı.
                  </div>
                ) : (
                  filteredClassBooks.map((book) => {
                    const selected =
                      selectedClassBookId ===
                      String(book.id);

                    return (
                      <button
                        key={book.id}
                        type="button"
                        onClick={() =>
                          selectClassBook(book)
                        }
                        disabled={saving}
                        className={`w-full rounded-2xl border p-4 text-left transition ${
                          selected
                            ? "border-amber-400 bg-amber-50 ring-2 ring-amber-100"
                            : "border-slate-200 bg-white hover:border-amber-300 hover:bg-amber-50/50"
                        } disabled:cursor-not-allowed disabled:opacity-60`}
                      >
                        <div className="flex items-start justify-between gap-4">
                          <div className="min-w-0">
                            <div className="flex items-center gap-2">
                              <span className="text-lg">
                                {selected
                                  ? "✅"
                                  : "📖"}
                              </span>

                              <p className="truncate font-bold text-slate-900">
                                {book.title}
                              </p>
                            </div>

                            <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 pl-7 text-xs text-slate-500">
                              <span>
                                ✍️{" "}
                                {book.author ||
                                  "Yazar belirtilmedi"}
                              </span>

                              <span>
                                📄{" "}
                                {book.page_count !== null
                                  ? `${book.page_count} sayfa`
                                  : "Sayfa sayısı belirtilmedi"}
                              </span>
                            </div>
                          </div>

                          <span
                            className={`shrink-0 rounded-lg px-3 py-1.5 text-xs font-semibold ${
                              selected
                                ? "bg-amber-500 text-white"
                                : "bg-slate-100 text-slate-600"
                            }`}
                          >
                            {selected
                              ? "Seçildi"
                              : "Seç"}
                          </span>
                        </div>
                      </button>
                    );
                  })
                )}
              </div>

              <div className="mt-4 flex flex-col gap-3 rounded-2xl bg-slate-50 p-4 sm:flex-row sm:items-center sm:justify-between">
                <p className="text-sm text-slate-600">
                  Kitaplıkta{" "}
                  <strong className="text-slate-900">
                    {classBooks.length}
                  </strong>{" "}
                  kitap var.
                </p>

                {selectedClassBookId && (
                  <button
                    type="button"
                    onClick={clearClassBookSelection}
                    disabled={saving}
                    className="text-left text-sm font-semibold text-red-600 transition hover:text-red-700 disabled:opacity-50"
                  >
                    ✕ Seçimi temizle
                  </button>
                )}
              </div>
            </>
          )}
        </section>
        )}

        {/* FORM */}
        {step === 1 && (
        <form
          onSubmit={handleSubmit}
          className="space-y-6 rounded-3xl border border-slate-200 bg-white p-6 shadow-sm md:p-7"
        >
          <div>
            <h2 className="text-lg font-bold text-slate-900">
              Kitap ve Okuma Bilgileri
            </h2>

            <p className="mt-1 text-sm text-slate-500">
              Kitaplıktan seçim yaptıysan bilgiler otomatik
              gelir. Gerekirse bu alanları değiştirebilirsin.
            </p>
          </div>

          {selectedClassBookId && (
            <div className="rounded-2xl border border-emerald-200 bg-emerald-50 p-4">
              <div className="flex gap-3">
                <span className="text-xl">✅</span>

                <div>
                  <p className="text-sm font-bold text-emerald-900">
                    Sınıf kitaplığından kitap seçildi
                  </p>

                  <p className="mt-1 text-sm text-emerald-700">
                    Kitap bilgileri aşağıdaki alanlara
                    aktarıldı.
                  </p>
                </div>
              </div>
            </div>
          )}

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

              <DateInput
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

              <DateInput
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
              <span className="text-xl">💡</span>

              <div>
                <p className="text-sm font-semibold text-blue-900">
                  Okuma takibi
                </p>

                <p className="mt-1 text-sm leading-6 text-blue-700">
                  Kitabı öğrenci henüz bitirmediyse
                  &quot;Okuyor&quot; olarak ekleyebilirsin.
                  Bitirdiğinde durumunu daha sonra
                  &quot;Tamamlandı&quot; olarak
                  değiştirebiliriz.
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
              className="ui-button ui-button-primary"
            >
              {saving
                ? "Kaydediliyor..."
                : "📚 Kitabı Kaydet"}
            </button>
          </div>
        </form>
        )}

        <StepNavFooter
          currentIndex={step}
          totalSteps={2}
          onPrev={() => setStep(0)}
          onNext={() => setStep(1)}
          nextLabel="Bilgilere geç →"
          center={
            title.trim() ? (
              <span>
                Seçili kitap: <strong>{title.trim()}</strong>
              </span>
            ) : (
              <span>Kitap seç veya doğrudan elle gir.</span>
            )
          }
          endAction={
            <Link
              href={booksUrl}
              className="ui-button ui-button-secondary"
            >
              İptal
            </Link>
          }
        />
      </div>
    </main>
  );
}