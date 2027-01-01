"use client";
import DateInput from "../../../../../components/DateInput";
import ReturnLink from "../../../../../components/ReturnLink";
import { StepFlowBar, StepNavFooter } from "../../../../../components/StepFlow";


import { useParams, useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { createClient } from "../../../../../../utils/local-db/client";

type Student = {
  id: string;
  first_name: string;
  last_name: string;
  student_no: string | number;
  class_id: string;
};

type ClassBook = {
  id: number;
  class_id: string;
  title: string;
  author: string | null;
  page_count: number | null;
};

type StudentBook = {
  id?: number;
  student_id: string | number;
  title: string;
  author: string | null;
  status: string;
  started_at?: string | null;
  finished_at?: string | null;
};

type Status = "reading" | "completed";

export default function ProcessBookPage() {
  const params = useParams<{ classId: string }>();
  const router = useRouter();

  const classId = params.classId;

  const [students, setStudents] = useState<Student[]>([]);
  const [books, setBooks] = useState<ClassBook[]>([]);
  const [history, setHistory] = useState<StudentBook[]>([]);

  const [selectedBookIds, setSelectedBookIds] =
  useState<number[]>([]);

  const [selectedStudentIds, setSelectedStudentIds] =
    useState<string[]>([]);

  const [status, setStatus] =
    useState<Status>("reading");

  const [startDate, setStartDate] =
    useState(today());

  const [finishDate, setFinishDate] =
    useState(today());

  const [searchBook, setSearchBook] =
    useState("");

  const [searchStudent, setSearchStudent] =
    useState("");

  const [allowDuplicate, setAllowDuplicate] =
    useState(false);

  const [loading, setLoading] =
    useState(true);

  const [saving, setSaving] =
    useState(false);

  const [error, setError] =
    useState("");

  const [success, setSuccess] =
    useState("");

  const [step, setStep] = useState(0);

  const selectedBooks = useMemo(
  () =>
    books.filter((book) =>
      selectedBookIds.includes(book.id)
    ),
  [books, selectedBookIds]
);

  const filteredBooks = useMemo(() => {
    const query = searchBook
      .trim()
      .toLocaleLowerCase("tr-TR");

    if (!query) {
      return books;
    }

    return books.filter((book) => {
      const title =
        book.title.toLocaleLowerCase("tr-TR");

      const author =
        book.author
          ?.toLocaleLowerCase("tr-TR") ?? "";

      return (
        title.includes(query) ||
        author.includes(query)
      );
    });
  }, [books, searchBook]);

  const allFilteredBooksSelected =
  filteredBooks.length > 0 &&
  filteredBooks.every((book) =>
    selectedBookIds.includes(book.id)
  );

function toggleBook(bookId: number) {
  setSuccess("");

  setSelectedBookIds((current) =>
    current.includes(bookId)
      ? current.filter((id) => id !== bookId)
      : [...current, bookId]
  );
}

function toggleAllFilteredBooks() {
  setSuccess("");

  if (allFilteredBooksSelected) {
    setSelectedBookIds((current) =>
      current.filter(
        (id) =>
          !filteredBooks.some(
            (book) => book.id === id
          )
      )
    );
    return;
  }

  setSelectedBookIds((current) => [
    ...new Set([
      ...current,
      ...filteredBooks.map((book) => book.id),
    ]),
  ]);
}

function clearBookSelection() {
  setSelectedBookIds([]);
  setSuccess("");
}

  const filteredStudents = useMemo(() => {
    const query = searchStudent
      .trim()
      .toLocaleLowerCase("tr-TR");

    if (!query) {
      return students;
    }

    return students.filter((student) => {
      const firstName =
        student.first_name
          .toLocaleLowerCase("tr-TR");

      const lastName =
        student.last_name
          .toLocaleLowerCase("tr-TR");

      const fullName =
        `${firstName} ${lastName}`;

      const studentNo =
        String(student.student_no);

      return (
        firstName.includes(query) ||
        lastName.includes(query) ||
        fullName.includes(query) ||
        studentNo.includes(query)
      );
    });
  }, [students, searchStudent]);

  const allFilteredSelected =
    filteredStudents.length > 0 &&
    filteredStudents.every((student) =>
      selectedStudentIds.includes(
        String(student.id)
      )
    );


  useEffect(() => {
    async function loadData() {
      setLoading(true);
      setError("");

      try {
        const supabase = createClient();

        const { data: auth, error: authError } =
          await supabase.auth.getUser();

        if (
          authError ||
          !auth.user
        ) {
          setError(
            "Oturumun açık değil. Önce giriş yap."
          );
          return;
        }

        const [
          studentsResult,
          booksResult,
          historyResult,
        ] = await Promise.all([
          supabase
            .from("students")
            .select(
              "id, first_name, last_name, student_no, class_id"
            )
            .eq("class_id", classId)
            .order("student_no", {
              ascending: true,
            }),

          supabase
            .from("class_books")
            .select(
              "id, class_id, title, author, page_count"
            )
            .eq("class_id", classId)
            .order("title", {
              ascending: true,
            }),

          supabase
            .from("student_books")
            .select(
              "id, student_id, title, author, status, started_at, finished_at"
            )
            .eq("class_id", classId),
        ]);

        if (studentsResult.error) {
          throw studentsResult.error;
        }

        if (booksResult.error) {
          throw booksResult.error;
        }

        if (historyResult.error) {
          throw historyResult.error;
        }

        const loadedStudents =
          (studentsResult.data ??
            []) as Student[];

        const loadedBooks =
          (booksResult.data ??
            []) as ClassBook[];

        const loadedHistory =
          (historyResult.data ??
            []) as StudentBook[];

        setStudents(loadedStudents);
        setBooks(loadedBooks);
        setHistory(loadedHistory);

      } catch (loadError) {
        console.error(
          "Kitap okuma verileri yüklenemedi:",
          loadError
        );

        setError(
          "Öğrenci ve kitap bilgileri yüklenemedi."
        );
      } finally {
        setLoading(false);
      }
    }

    loadData();
  }, [classId]);

  function toggleStudent(
    studentId: string
  ) {
    setSuccess("");

    setSelectedStudentIds((current) =>
      current.includes(studentId)
        ? current.filter(
            (id) => id !== studentId
          )
        : [...current, studentId]
    );
  }

  function toggleAllFiltered() {
    setSuccess("");

    if (allFilteredSelected) {
      setSelectedStudentIds((current) =>
        current.filter(
          (id) =>
            !filteredStudents.some(
              (student) =>
                String(student.id) === id
            )
        )
      );

      return;
    }

    setSelectedStudentIds((current) => [
      ...new Set([
        ...current,
        ...filteredStudents.map(
          (student) =>
            String(student.id)
        ),
      ]),
    ]);
  }

  function clearSelection() {
    setSelectedStudentIds([]);
    setSuccess("");
  }

  async function saveBookRecords() {
    if (saving) {
      return;
    }

    setError("");
    setSuccess("");

    if (selectedBooks.length === 0) {
  setError(
    "En az bir kitap seç."
  );
  return;
}

    if (
      selectedStudentIds.length === 0
    ) {
      setError(
        "En az bir öğrenci seç."
      );
      return;
    }

    if (
      status === "completed" &&
      finishDate < startDate
    ) {
      setError(
        "Bitirme tarihi başlangıç tarihinden önce olamaz."
      );
      return;
    }

    const recordsToSave = selectedStudentIds.flatMap(
  (studentId) =>
    selectedBooks
      .filter((book) => {
        if (allowDuplicate) {
          return true;
        }

        return !history.some(
          (item) =>
            String(item.student_id) ===
              String(studentId) &&
            normalize(item.title) ===
              normalize(book.title) &&
            normalize(item.author) ===
              normalize(book.author)
        );
      })
      .map((book) => ({
        studentId,
        book,
      }))
);

const totalPossibleRecords =
  selectedStudentIds.length *
  selectedBooks.length;

const duplicateCount =
  totalPossibleRecords -
  recordsToSave.length;

if (recordsToSave.length === 0) {
  setError(
    "Seçilen kitapların tamamı seçilen öğrencilerde zaten kayıtlı."
  );
  return;
}

    let confirmationText =
  `${selectedBooks.length} kitap, ` +
  `${selectedStudentIds.length} öğrenci için ` +
  `${recordsToSave.length} yeni okuma kaydı oluşturulacak.`;

confirmationText +=
  status === "reading"
    ? '\n\nDurum: "Okuyor"'
    : '\n\nDurum: "Okudu / Bitirdi"';

if (
  duplicateCount > 0 &&
  !allowDuplicate
) {
  confirmationText +=
    `\n\n${duplicateCount} kayıt zaten mevcut olduğu için atlanacak.`;
}

    const confirmed =
      window.confirm(
        confirmationText +
          "\n\nDevam edilsin mi?"
      );

    if (!confirmed) {
      return;
    }

    setSaving(true);

    try {
      const supabase = createClient();

      const { data: auth, error: authError } =
        await supabase.auth.getUser();

      if (
        authError ||
        !auth.user
      ) {
        setError(
          "Oturumun açık değil. Önce giriş yap."
        );
        return;
      }

      const rows = recordsToSave.map(
  ({ studentId, book }) => ({
    student_id: Number(studentId),
    class_id: classId,
    title: book.title,
    author:
      book.author?.trim() || null,
    page_count: book.page_count,
    status,
    started_at: startDate,
    finished_at:
      status === "completed"
        ? finishDate
        : null,
  })
);

      const { error: insertError } =
        await supabase
          .from("student_books")
          .insert(rows);

      if (insertError) {
        console.error(
          "Kitap kayıtları eklenemedi:",
          insertError
        );

        setError(
          `Kayıt yapılamadı: ${insertError.message}`
        );

        return;
      }

      setHistory((current) => [
        ...current,
        ...rows.map((row) => ({
          student_id:
            row.student_id,
          title: row.title,
          author: row.author,
          status: row.status,
          started_at:
            row.started_at,
          finished_at:
            row.finished_at,
        })),
      ]);

      setSuccess(
        `🎉 ${rows.length} öğrencinin kitap kaydı başarıyla eklendi.`
      );

      setSelectedStudentIds([]);

      router.refresh();
    } catch (saveError) {
      console.error(
        "Toplu kitap kaydı hatası:",
        saveError
      );

      setError(
        "Kayıt sırasında bağlantı hatası oluştu."
      );
    } finally {
      setSaving(false);
    }
  }

  if (loading) {
    return (
      <main className="min-h-screen bg-slate-50">
        <div className="mx-auto max-w-7xl p-5 md:p-8">
          <div className="rounded-3xl border border-slate-200 bg-white p-10 text-center shadow-sm">
            <div className="text-4xl">
              📖
            </div>

            <p className="mt-4 font-semibold text-slate-700">
              Kitap kayıt ekranı hazırlanıyor...
            </p>
          </div>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-slate-50">
      <div className="mx-auto max-w-7xl space-y-6 p-5 md:p-8">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <ReturnLink
            fallbackHref={`/siniflarim/${classId}/kitaplar/kitaplik`}
            className="text-sm font-semibold text-blue-600 hover:text-blue-700"
          >
            ← Sınıf Kitaplığına dön
          </ReturnLink>

          <span className="text-xs font-medium text-slate-400">
            Öğrenciye Kitap İşle
          </span>
        </div>

        <section className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm ui-page-header">
          <div className="bg-gradient-to-r from-emerald-50 via-white to-white p-6 md:p-8">
            <div className="flex items-start gap-4">
              <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-emerald-600 text-3xl text-white shadow-sm">
                📖
              </div>

              <div>
                <p className="text-sm font-semibold text-emerald-600">
                  Kitap Okuma Kaydı
                </p>

                <h1 className="mt-1 text-2xl font-bold text-slate-900 md:text-3xl">
                  Öğrencilere Kitap İşle
                </h1>

                <p className="mt-2 max-w-3xl text-sm leading-6 text-slate-500">
                  Bir kitabı seçip bir veya birden
                  fazla öğrencinin okuma kaydını
                  tek seferde oluştur.
                </p>
              </div>
            </div>
          </div>
        </section>

        {error && (
          <div
            role="alert"
            className="rounded-2xl border border-red-200 bg-red-50 p-4 text-sm font-medium text-red-700"
          >
            ❌ {error}
          </div>
        )}

        {success && (
          <div
            role="status"
            className="rounded-2xl border border-emerald-200 bg-emerald-50 p-4 text-sm font-semibold text-emerald-700"
          >
            {success}
          </div>
        )}

        <StepFlowBar
          steps={[
            { id: "books", title: "Kitapları Seç", badge: selectedBooks.length },
            { id: "students", title: "Öğrencileri Seç", badge: selectedStudentIds.length },
            { id: "save", title: "Durum & Kaydet", description: "Tarih ve onay" },
          ]}
          currentIndex={step}
          onSelect={setStep}
          ariaLabel="Toplu okuma kaydı adımları"
        />

        {step === 0 && (
        <section className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm">
          <div className="border-b border-slate-200 p-5 md:p-6">
            <h2 className="text-xl font-bold text-slate-900">
              1. Kitapları Seç
            </h2>

            <p className="mt-1 text-sm text-slate-500">
              Sınıf kitaplığından öğrencilere işlenecek
bir veya birden fazla kitabı seç.
            </p>

            <div className="mt-4">
              <input
                type="search"
                value={searchBook}
                onChange={(event) =>
                  setSearchBook(
                    event.target.value
                  )
                }
                placeholder="Kitap veya yazar ara..."
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm outline-none focus:border-emerald-400 focus:bg-white focus:ring-2 focus:ring-emerald-100"
              />
            </div>
          </div>
<div className="mt-4 flex flex-wrap items-center justify-between gap-3">
  <p className="text-sm font-semibold text-emerald-700">
    📚 {selectedBookIds.length} kitap seçildi
  </p>

  <div className="flex flex-wrap gap-2">
    <button
      type="button"
      onClick={toggleAllFilteredBooks}
      className="rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50"
    >
      {allFilteredBooksSelected
        ? "Seçimi Kaldır"
        : "✓ Tümünü Seç"}
    </button>

    {selectedBookIds.length > 0 && (
      <button
        type="button"
        onClick={clearBookSelection}
        className="rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-500 hover:bg-slate-50"
      >
        Temizle
      </button>
    )}
  </div>
</div>
          {filteredBooks.length === 0 ? (
            <div className="p-8 text-center text-sm text-slate-500">
              Kitap bulunamadı.
            </div>
          ) : (
            <div className="grid gap-3 p-4 md:grid-cols-2 lg:grid-cols-3">
              {filteredBooks.map(
                (book) => {
                  const selected =
  selectedBookIds.includes(book.id);

                  return (
                    <button
                      key={book.id}
                      type="button"
                      onClick={() => toggleBook(book.id)}
                      className={`rounded-2xl border p-4 text-left transition ${
                        selected
                          ? "border-emerald-300 bg-emerald-50 ring-2 ring-emerald-100"
                          : "border-slate-200 bg-white hover:bg-slate-50"
                      }`}
                    >
                      <div className="flex gap-3">
                        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-amber-50 text-xl">
                          📖
                        </div>

                        <div className="min-w-0">
                          <p className="font-semibold text-slate-900">
                            {book.title}
                          </p>

                          <p className="mt-1 text-sm text-slate-500">
                            {book.author ||
                              "Yazar belirtilmedi"}
                          </p>

                          {book.page_count && (
                            <p className="mt-2 text-xs text-slate-400">
                              📄{" "}
                              {book.page_count}{" "}
                              sayfa
                            </p>
                          )}
                        </div>
                      </div>
                    </button>
                  );
                }
              )}
            </div>
          )}
        </section>
        )}

        {step === 1 && (
        <section className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm">
          <div className="border-b border-slate-200 p-5 md:p-6">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <h2 className="text-xl font-bold text-slate-900">
                  2. Öğrencileri Seç
                </h2>

                <p className="mt-1 text-sm text-slate-500">
                  Kitabın işleneceği öğrencileri
                  seç.
                </p>
              </div>

              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={toggleAllFiltered}
                  className="rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50"
                >
                  {allFilteredSelected
                    ? "Seçimi Kaldır"
                    : "✓ Tümünü Seç"}
                </button>

                {selectedStudentIds.length >
                  0 && (
                  <button
                    type="button"
                    onClick={clearSelection}
                    className="rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-500 hover:bg-slate-50"
                  >
                    Temizle
                  </button>
                )}
              </div>
            </div>

            <div className="mt-4">
              <input
                type="search"
                value={searchStudent}
                onChange={(event) =>
                  setSearchStudent(
                    event.target.value
                  )
                }
                placeholder="Öğrenci adı, soyadı veya numarası ara..."
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm outline-none focus:border-emerald-400 focus:bg-white focus:ring-2 focus:ring-emerald-100"
              />
            </div>
          </div>

          <div className="grid gap-2 p-4 sm:grid-cols-2 lg:grid-cols-3">
            {filteredStudents.map(
              (student) => {
                const id = String(
                  student.id
                );

                const selected =
                  selectedStudentIds.includes(
                    id
                  );

                const duplicateBookCount =
  selectedBooks.filter((book) =>
    history.some(
      (item) =>
        String(item.student_id) === id &&
        normalize(item.title) ===
          normalize(book.title) &&
        normalize(item.author) ===
          normalize(book.author)
    )
  ).length;

                return (
                  <label
                    key={student.id}
                    className={`flex cursor-pointer items-center gap-3 rounded-xl border p-3 transition ${
                      selected
                        ? "border-emerald-200 bg-emerald-50"
                        : "border-slate-200 bg-white hover:bg-slate-50"
                    }`}
                  >
                    <input
                      type="checkbox"
                      checked={selected}
                      onChange={() =>
                        toggleStudent(id)
                      }
                      className="h-5 w-5 accent-emerald-600"
                    />

                    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-white text-sm font-bold text-emerald-700 shadow-sm">
                      {
                        student.student_no
                      }
                    </div>

                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-semibold text-slate-800">
                        {
                          student.first_name
                        }{" "}
                        {
                          student.last_name
                        }
                      </p>

                      <p className="text-xs text-slate-400">
                        No:{" "}
                        {student.student_no}
                      </p>

                      {duplicateBookCount > 0 && (
  <p className="mt-1 text-xs font-semibold text-amber-600">
    ⚠️ Seçili kitaplardan {duplicateBookCount} tanesi zaten kayıtlı
  </p>
)}
                    </div>
                  </label>
                );
              }
            )}
          </div>

          {selectedStudentIds.length >
            0 && (
            <div className="border-t border-slate-200 bg-slate-50 px-5 py-3 text-sm text-slate-600">
              <strong>
                {
                  selectedStudentIds.length
                }
              </strong>{" "}
              öğrenci seçildi
            </div>
          )}
        </section>
        )}

        {step === 2 && (
        <>
        <section className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm">
          <div className="border-b border-slate-200 p-5 md:p-6">
            <h2 className="text-xl font-bold text-slate-900">
              3. Durum ve Tarih
            </h2>

            <p className="mt-1 text-sm text-slate-500">
              Kitabın öğrencideki okuma durumunu
              belirle.
            </p>
          </div>

          <div className="grid gap-5 p-5 md:grid-cols-2 md:p-6">
            <div>
              <p className="mb-2 text-sm font-semibold text-slate-700">
                Okuma durumu
              </p>

              <div className="grid gap-2 sm:grid-cols-2">
                <button
                  type="button"
                  onClick={() =>
                    setStatus("reading")
                  }
                  className={`rounded-xl border p-4 text-left ${
                    status === "reading"
                      ? "border-blue-300 bg-blue-50"
                      : "border-slate-200"
                  }`}
                >
                  <div className="text-xl">
                    📖
                  </div>

                  <p className="mt-2 font-semibold text-slate-900">
                    Okuyor
                  </p>

                  <p className="mt-1 text-xs text-slate-500">
                    Öğrenci kitabı okumaya
                    devam ediyor.
                  </p>
                </button>

                <button
                  type="button"
                  onClick={() =>
                    setStatus("completed")
                  }
                  className={`rounded-xl border p-4 text-left ${
                    status === "completed"
                      ? "border-emerald-300 bg-emerald-50"
                      : "border-slate-200"
                  }`}
                >
                  <div className="text-xl">
                    ✅
                  </div>

                  <p className="mt-2 font-semibold text-slate-900">
                    Okudu / Bitirdi
                  </p>

                  <p className="mt-1 text-xs text-slate-500">
                    Öğrenci kitabı tamamladı.
                  </p>
                </button>
              </div>
            </div>

            <div className="space-y-4">
              <label className="block">
                <span className="mb-2 block text-sm font-semibold text-slate-700">
                  Başlangıç tarihi
                </span>

                <DateInput
                  type="date"
                  value={startDate}
                  onChange={(event) =>
                    setStartDate(
                      event.target.value
                    )
                  }
                  className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none focus:border-emerald-400 focus:ring-2 focus:ring-emerald-100"
                />
              </label>

              {status === "completed" && (
                <label className="block">
                  <span className="mb-2 block text-sm font-semibold text-slate-700">
                    Bitirme tarihi
                  </span>

                  <DateInput
                    type="date"
                    value={finishDate}
                    min={startDate}
                    onChange={(event) =>
                      setFinishDate(
                        event.target.value
                      )
                    }
                    className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none focus:border-emerald-400 focus:ring-2 focus:ring-emerald-100"
                  />
                </label>
              )}
            </div>
          </div>
        </section>

        {selectedBooks.length > 0 &&
  selectedStudentIds.length > 0 && (
    <section className="rounded-3xl border border-amber-200 bg-amber-50 p-5 md:p-6">
      <div className="flex gap-4">
        <div className="text-2xl">
          ⚠️
        </div>

        <div className="flex-1">
          <h2 className="font-bold text-amber-950">
            Tekrar kontrolü
          </h2>

          <p className="mt-1 text-sm leading-6 text-amber-800">
            Sistem, seçilen kitapları her öğrenci için ayrı ayrı
            kontrol eder. Öğrencide daha önce kayıtlı olan kitaplar
            varsayılan olarak yeniden eklenmez.
          </p>

          <label className="mt-4 flex cursor-pointer items-center gap-2 text-sm font-semibold text-amber-900">
            <input
              type="checkbox"
              checked={allowDuplicate}
              onChange={(event) =>
                setAllowDuplicate(
                  event.target.checked
                )
              }
              className="h-4 w-4 accent-amber-600"
            />

            Zaten kayıtlı kitapları da tekrar ekle
          </label>
        </div>
      </div>
    </section>
  )}
        </>
        )}

        <StepNavFooter
          currentIndex={step}
          totalSteps={3}
          onPrev={() => setStep((s) => Math.max(0, s - 1))}
          onNext={() => setStep((s) => Math.min(2, s + 1))}
          nextDisabled={(step === 0 && selectedBooks.length === 0) || (step === 1 && selectedStudentIds.length === 0)}
          center={
            selectedBooks.length > 0 ? (
              <span>
                <strong>{selectedBooks.length}</strong> kitap ·{" "}
                <strong>{selectedStudentIds.length}</strong> öğrenci ·{" "}
                {selectedBooks.length * selectedStudentIds.length} kayıt
              </span>
            ) : (
              <span>Önce en az bir kitap seç.</span>
            )
          }
          endAction={
            <button
              type="button"
              onClick={saveBookRecords}
              disabled={
                saving ||
                selectedBooks.length === 0 ||
                selectedStudentIds.length === 0
              }
              className="ui-button ui-button-primary"
            >
              {saving ? "Kaydediliyor..." : "✓ Kitapları Kaydet"}
            </button>
          }
        />
      </div>
    </main>
  );
}

function normalize(
  value: string | null | undefined
) {
  return (value ?? "")
    .trim()
    .toLocaleLowerCase("tr-TR");
}

function today() {
  return new Date()
    .toISOString()
    .slice(0, 10);
}