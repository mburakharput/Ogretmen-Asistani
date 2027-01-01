"use client";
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
  student_id: number | string;
  title: string;
  author: string | null;
  status: string;
};

type Assignment = {
  student: Student;
  book: ClassBook | null;
  repeated: boolean;
};

function normalizeText(value: string | null | undefined) {
  return (value ?? "")
    .trim()
    .toLocaleLowerCase("tr-TR");
}

function bookKey(book: {
  title: string;
  author?: string | null;
}) {
  return `${normalizeText(book.title)}|${normalizeText(book.author)}`;
}

function shuffle<T>(items: T[]) {
  const result = [...items];

  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));

    [result[i], result[j]] = [
      result[j],
      result[i],
    ];
  }

  return result;
}

export default function DistributeBooksPage() {
  const params = useParams<{ classId: string }>();
  const router = useRouter();

  const classId = params.classId;

  const [students, setStudents] = useState<Student[]>([]);
  const [books, setBooks] = useState<ClassBook[]>([]);
  const [history, setHistory] = useState<StudentBook[]>([]);

  const [selectedStudentIds, setSelectedStudentIds] =
    useState<string[]>([]);
    const [selectedBookIds, setSelectedBookIds] =
  useState<number[]>([]);

  const [assignments, setAssignments] = useState<
    Assignment[]
  >([]);

  const [loading, setLoading] = useState(true);
  const [step, setStep] = useState(0);
  const [saving, setSaving] = useState(false);

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const selectedStudents = useMemo(
    () =>
      students.filter((student) =>
        selectedStudentIds.includes(String(student.id))
      ),
    [students, selectedStudentIds]
  );
  const selectedBooks = useMemo(
  () =>
    books.filter((book) =>
      selectedBookIds.includes(book.id)
    ),
  [books, selectedBookIds]
);

const allBooksSelected =
  books.length > 0 &&
  books.every((book) =>
    selectedBookIds.includes(book.id)
  );

  const allSelected =
    students.length > 0 &&
    students.every((student) =>
      selectedStudentIds.includes(String(student.id))
    );

  useEffect(() => {
    async function loadData() {
      setLoading(true);
      setError("");

      try {
        const supabase = createClient();

        const { data: auth, error: authError } =
          await supabase.auth.getUser();

        if (authError || !auth.user) {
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
              "student_id, title, author, status"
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
          (studentsResult.data ?? []) as Student[];

        const loadedBooks =
          (booksResult.data ?? []) as ClassBook[];

        const loadedHistory =
          (historyResult.data ?? []) as StudentBook[];

        setStudents(loadedStudents);
        setBooks(loadedBooks);
        setHistory(loadedHistory);

        setSelectedStudentIds(
          loadedStudents.map((student) =>
            String(student.id)
          )
        );
      } catch (loadError) {
        console.error(
          "Kitap dağıtım verileri yüklenemedi:",
          loadError
        );

        setError(
          "Öğrenci ve kitap bilgileri yüklenemedi. Lütfen tekrar dene."
        );
      } finally {
        setLoading(false);
      }
    }

    loadData();
  }, [classId]);

  function toggleStudent(studentId: string) {
    setAssignments([]);
    setSuccess("");

    setSelectedStudentIds((current) =>
      current.includes(studentId)
        ? current.filter((id) => id !== studentId)
        : [...current, studentId]
    );
  }

  function toggleAllStudents() {
    setAssignments([]);
    setSuccess("");

    if (allSelected) {
      setSelectedStudentIds([]);
      return;
    }

    setSelectedStudentIds(
      students.map((student) =>
        String(student.id)
      )
    );
  }
function toggleBook(bookId: number) {
  setAssignments([]);
  setSuccess("");

  setSelectedBookIds((current) =>
    current.includes(bookId)
      ? current.filter((id) => id !== bookId)
      : [...current, bookId]
  );
}

function toggleAllBooks() {
  setAssignments([]);
  setSuccess("");

  if (allBooksSelected) {
    setSelectedBookIds([]);
    return;
  }

  setSelectedBookIds(
    books.map((book) => book.id)
  );
}
  function generateAssignments() {
    setError("");
    setSuccess("");

    if (selectedStudents.length === 0) {
      setError(
        "Dağıtım yapmak için en az bir öğrenci seç."
      );
      return;
    }

    if (selectedBooks.length === 0) {
  setError(
    "Dağıtım yapmak için en az bir kitap seç."
  );
  return;
}

    const shuffledStudents =
      shuffle(selectedStudents);

    const availableBooks = shuffle(selectedBooks);

    const usageCount = new Map<number, number>();

    books.forEach((book) => {
      usageCount.set(book.id, 0);
    });

    const generated: Assignment[] = [];

    for (const student of shuffledStudents) {
      const studentHistory = new Set(
        history
          .filter(
            (item) =>
              String(item.student_id) ===
              String(student.id)
          )
          .map((item) =>
            bookKey({
              title: item.title,
              author: item.author,
            })
          )
      );

      const freshBooks = availableBooks.filter(
        (book) =>
          !studentHistory.has(bookKey(book))
      );

      let candidates =
        freshBooks.length > 0
          ? freshBooks
          : availableBooks;

      /*
       * Önce en az kullanılan kitapları tercih ediyoruz.
       * Böylece aynı kitap gereksiz yere çok öğrenciye
       * gitmiyor.
       */
      const minimumUsage = Math.min(
        ...candidates.map(
          (book) =>
            usageCount.get(book.id) ?? 0
        )
      );

      candidates = candidates.filter(
        (book) =>
          (usageCount.get(book.id) ?? 0) ===
          minimumUsage
      );

      const chosenBook =
        candidates[
          Math.floor(
            Math.random() * candidates.length
          )
        ] ?? null;

      if (!chosenBook) {
        generated.push({
          student,
          book: null,
          repeated: false,
        });

        continue;
      }

      usageCount.set(
        chosenBook.id,
        (usageCount.get(chosenBook.id) ?? 0) + 1
      );

      generated.push({
        student,
        book: chosenBook,
        repeated: studentHistory.has(
          bookKey(chosenBook)
        ),
      });
    }

    generated.sort((a, b) => {
      const noA = Number(a.student.student_no);
      const noB = Number(b.student.student_no);

      if (
        Number.isFinite(noA) &&
        Number.isFinite(noB)
      ) {
        return noA - noB;
      }

      return String(
        a.student.student_no
      ).localeCompare(
        String(b.student.student_no),
        "tr",
        {
          numeric: true,
        }
      );
    });

    setAssignments(generated);
  }

  function changeStudentBook(
    studentId: string
  ) {
    setSuccess("");

    setAssignments((current) =>
      current.map((assignment) => {
        if (
          String(assignment.student.id) !==
          studentId
        ) {
          return assignment;
        }

        const studentHistory = new Set(
          history
            .filter(
              (item) =>
                String(item.student_id) ===
                studentId
            )
            .map((item) =>
              bookKey({
                title: item.title,
                author: item.author,
              })
            )
        );

        const currentBookId =
          assignment.book?.id;

        let candidates = books.filter(
          (book) =>
            book.id !== currentBookId &&
            !studentHistory.has(bookKey(book))
        );

        let repeated = false;

        if (candidates.length === 0) {
          candidates = books.filter(
            (book) =>
              book.id !== currentBookId
          );

          repeated = true;
        }

        if (candidates.length === 0) {
          return assignment;
        }

        const newBook =
          candidates[
            Math.floor(
              Math.random() *
                candidates.length
            )
          ];

        return {
          ...assignment,
          book: newBook,
          repeated:
            repeated ||
            studentHistory.has(
              bookKey(newBook)
            ),
        };
      })
    );
  }

  async function saveAssignments() {
    if (
      saving ||
      assignments.length === 0
    ) {
      return;
    }

    const validAssignments =
      assignments.filter(
        (assignment) =>
          assignment.book !== null
      );

    if (validAssignments.length === 0) {
      setError(
        "Kaydedilebilecek bir dağıtım bulunmuyor."
      );
      return;
    }

    const confirmed = window.confirm(
      `${validAssignments.length} öğrenci için kitap dağıtımını kaydetmek istediğine emin misin?\n\nKitaplar öğrencilerin kayıtlarına “Okuyor” durumunda eklenecek.`
    );

    if (!confirmed) {
      return;
    }

    setSaving(true);
    setError("");
    setSuccess("");

    try {
      const supabase = createClient();

      const { data: auth, error: authError } =
        await supabase.auth.getUser();

      if (authError || !auth.user) {
        setError(
          "Oturumun açık değil. Önce giriş yap."
        );
        return;
      }

      const today = new Date()
        .toISOString()
        .slice(0, 10);

      const rows = validAssignments.map(
        (assignment) => ({
          student_id: Number(
            assignment.student.id
          ),
          class_id: classId,
          title: assignment.book!.title,
          author:
            assignment.book!.author?.trim() ||
            null,
          page_count:
            assignment.book!.page_count,
          status: "reading",
          started_at: today,
          finished_at: null,
        })
      );

      const { error: insertError } =
        await supabase
          .from("student_books")
          .insert(rows);

      if (insertError) {
        console.error(
          "Kitap dağıtımı kaydedilemedi:",
          insertError
        );

        setError(
          `Dağıtım kaydedilemedi: ${insertError.message}`
        );

        return;
      }

      setSuccess(
        `🎉 ${rows.length} öğrenciye kitap başarıyla dağıtıldı.`
      );

      /*
       * Yeni kayıtları yerel geçmişe de ekliyoruz.
       * Kullanıcı tekrar dağıt derse az önce verdiğimiz
       * kitapları da geçmiş kabul edecek.
       */
      setHistory((current) => [
        ...current,
        ...rows.map((row) => ({
          student_id: row.student_id,
          title: row.title,
          author: row.author,
          status: row.status,
        })),
      ]);

      setAssignments([]);

      router.refresh();
    } catch (saveError) {
      console.error(
        "Kitap dağıtımı sırasında hata:",
        saveError
      );

      setError(
        "Dağıtım kaydedilirken bağlantı hatası oluştu."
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
              🎲
            </div>

            <p className="mt-4 font-semibold text-slate-700">
              Dağıtım bilgileri hazırlanıyor...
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
            Rastgele Kitap Dağıtımı
          </span>
        </div>

        <section className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm ui-page-header">
          <div className="bg-gradient-to-r from-violet-50 via-white to-white p-6 md:p-8">
            <div className="flex items-start gap-4">
              <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-violet-600 text-3xl text-white shadow-sm">
                🎲
              </div>

              <div>
                <p className="text-sm font-semibold text-violet-600">
                  Akıllı Dağıtım
                </p>

                <h1 className="mt-1 text-2xl font-bold text-slate-900 md:text-3xl">
                  Öğrencilere Kitap Dağıt
                </h1>

                <p className="mt-2 max-w-3xl text-sm leading-6 text-slate-500">
                  Öğrencileri seç, sistem
                  kitaplıktan rastgele kitaplar
                  belirlesin. Daha önce öğrencinin
                  aldığı kitaplar mümkün olduğunca
                  tekrar verilmez.
                </p>
              </div>
            </div>
          </div>
        </section>

        <section className="grid gap-4 sm:grid-cols-3">
          <InfoCard
            icon="👥"
            title="Öğrenci"
            value={students.length}
            detail={`${selectedStudents.length} seçili`}
          />

          <InfoCard
            icon="📚"
            title="Kitaplık"
            value={books.length}
            detail="Dağıtılabilir kitap"
          />

          <InfoCard
            icon="🎯"
            title="Dağıtım"
            value={assignments.length}
            detail={
              assignments.length > 0
                ? "Önizleme hazır"
                : "Henüz oluşturulmadı"
            }
          />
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
            { id: "students", title: "Öğrencileri Seç", badge: selectedStudentIds.length },
            { id: "books", title: "Kitapları Seç", badge: selectedBookIds.length },
            { id: "preview", title: "Dağıtım Önizlemesi", badge: assignments.length },
          ]}
          currentIndex={step}
          onSelect={setStep}
          ariaLabel="Kitap dağıtım adımları"
        />

        {step === 0 && (
        <section className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm">
          <div className="flex flex-col gap-4 border-b border-slate-200 p-5 md:flex-row md:items-center md:justify-between md:p-6">
            <div>
              <h2 className="text-xl font-bold text-slate-900">
                1. Öğrencileri Seç
              </h2>

              <p className="mt-1 text-sm text-slate-500">
                Dağıtıma katılacak öğrencileri
                belirle.
              </p>
            </div>

            <button
              type="button"
              onClick={toggleAllStudents}
              className="rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50"
            >
              {allSelected
                ? "Seçimi Kaldır"
                : "✓ Tümünü Seç"}
            </button>
          </div>

          {students.length === 0 ? (
            <div className="p-10 text-center text-sm text-slate-500">
              Bu sınıfta öğrenci bulunamadı.
            </div>
          ) : (
            <div className="grid gap-2 p-4 sm:grid-cols-2 lg:grid-cols-3">
              {students.map((student) => {
                const studentId = String(
                  student.id
                );

                const selected =
                  selectedStudentIds.includes(
                    studentId
                  );

                return (
                  <label
                    key={student.id}
                    className={`flex cursor-pointer items-center gap-3 rounded-xl border p-3 transition ${
                      selected
                        ? "border-violet-200 bg-violet-50"
                        : "border-slate-200 bg-white hover:bg-slate-50"
                    }`}
                  >
                    <input
                      type="checkbox"
                      checked={selected}
                      onChange={() =>
                        toggleStudent(studentId)
                      }
                      className="h-5 w-5 accent-violet-600"
                    />

                    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-white text-sm font-bold text-violet-700 shadow-sm">
                      {student.student_no}
                    </div>

                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold text-slate-800">
                        {student.first_name}{" "}
                        {student.last_name}
                      </p>

                      <p className="text-xs text-slate-400">
                        No: {student.student_no}
                      </p>
                    </div>
                  </label>
                );
              })}
            </div>
          )}

          <div className="border-t border-slate-200 bg-slate-50 p-5">
            <button
              type="button"
              onClick={generateAssignments}
              disabled={
  selectedStudents.length === 0 ||
  selectedBooks.length === 0
}
              className="inline-flex items-center justify-center rounded-xl bg-violet-600 px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-violet-700 disabled:cursor-not-allowed disabled:opacity-50"
            >
              🎲 Rastgele Dağıt
            </button>
          </div>
        </section>
        )}
{/* KİTAP SEÇİMİ */}
{step === 1 && (
<section className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm">
  <div className="flex flex-col gap-4 border-b border-slate-200 p-5 md:flex-row md:items-center md:justify-between md:p-6">
    <div>
      <h2 className="text-xl font-bold text-slate-900">
        2. Kitapları Seç
      </h2>

      <p className="mt-1 text-sm text-slate-500">
        Rastgele dağıtımda kullanılacak kitapları seç.
        Yalnızca seçtiğin kitaplar öğrencilere dağıtılır.
      </p>
    </div>

    <div className="flex flex-wrap items-center gap-3">
      <span className="rounded-xl bg-violet-50 px-4 py-2 text-sm font-semibold text-violet-700">
        {selectedBooks.length} / {books.length} kitap seçili
      </span>

      <button
        type="button"
        onClick={toggleAllBooks}
        className="rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50"
      >
        {allBooksSelected
          ? "Seçimi Kaldır"
          : "✓ Tümünü Seç"}
      </button>
    </div>
  </div>

  {books.length === 0 ? (
    <div className="p-10 text-center text-sm text-slate-500">
      Sınıf kitaplığında kitap bulunamadı.
    </div>
  ) : (
    <div className="grid max-h-[520px] gap-2 overflow-y-auto p-4 sm:grid-cols-2 lg:grid-cols-3">
      {books.map((book) => {
        const selected = selectedBookIds.includes(book.id);

        return (
          <label
            key={book.id}
            className={`flex cursor-pointer items-start gap-3 rounded-xl border p-4 transition ${
              selected
                ? "border-violet-300 bg-violet-50 ring-1 ring-violet-200"
                : "border-slate-200 bg-white hover:border-violet-200 hover:bg-slate-50"
            }`}
          >
            <input
              type="checkbox"
              checked={selected}
              onChange={() => toggleBook(book.id)}
              className="mt-1 h-5 w-5 shrink-0 accent-violet-600"
            />

            <div className="min-w-0 flex-1">
              <p className="font-semibold text-slate-800">
                📖 {book.title}
              </p>

              <p className="mt-1 text-xs text-slate-500">
                {book.author || "Yazar belirtilmedi"}
              </p>

              {book.page_count && (
                <p className="mt-1 text-xs text-slate-400">
                  {book.page_count} sayfa
                </p>
              )}
            </div>

            {selected && (
              <span className="shrink-0 rounded-full bg-violet-600 px-2 py-1 text-xs font-bold text-white">
                ✓
              </span>
            )}
          </label>
        );
      })}
    </div>
  )}

  <div className="flex flex-col gap-3 border-t border-slate-200 bg-slate-50 p-5 sm:flex-row sm:items-center sm:justify-between">
    <p className="text-sm text-slate-500">
      <strong className="text-slate-700">
        {selectedBooks.length}
      </strong>{" "}
      kitap rastgele dağıtım havuzunda.
    </p>

    <button
      type="button"
      onClick={generateAssignments}
      disabled={
        selectedStudents.length === 0 ||
        selectedBooks.length === 0
      }
      className="inline-flex items-center justify-center rounded-xl bg-violet-600 px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-violet-700 disabled:cursor-not-allowed disabled:opacity-50"
    >
      🎲 Seçilen Kitapları Rastgele Dağıt
    </button>
  </div>
</section>
)}

        {step === 2 && assignments.length === 0 && (
          <section className="ui-panel space-y-3 text-center">
            <h2 className="text-lg font-bold text-slate-900">3. Dağıtım Önizlemesi</h2>
            <p className="text-sm text-slate-600">
              {selectedStudentIds.length} öğrenci ve {selectedBookIds.length} kitap seçili. Önizlemeyi oluşturmak için dağıtım başlat.
            </p>
            <button
              type="button"
              className="ui-button ui-button-primary"
              disabled={selectedStudentIds.length === 0 || selectedBookIds.length === 0}
              onClick={generateAssignments}
            >
              Rastgele Dağıt
            </button>
          </section>
        )}

        {step === 2 && assignments.length > 0 && (
          <section className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm">
            <div className="flex flex-col gap-4 border-b border-slate-200 p-5 md:flex-row md:items-center md:justify-between md:p-6">
              <div>
                <h2 className="text-xl font-bold text-slate-900">
                  3. Dağıtım Önizlemesi
                </h2>

                <p className="mt-1 text-sm text-slate-500">
                  Kaydetmeden önce sonuçları kontrol
                  edebilirsin.
                </p>
              </div>

              <button
                type="button"
                onClick={generateAssignments}
                disabled={saving}
                className="rounded-xl border border-violet-200 bg-violet-50 px-4 py-2.5 text-sm font-semibold text-violet-700 hover:bg-violet-100 disabled:opacity-50"
              >
                🔄 Yeniden Dağıt
              </button>
            </div>

            <div className="divide-y divide-slate-100">
              {assignments.map(
                (assignment) => (
                  <div
                    key={assignment.student.id}
                    className="grid gap-4 p-5 md:grid-cols-[70px_1fr_1.4fr_auto] md:items-center"
                  >
                    <div className="flex h-11 w-11 items-center justify-center rounded-full bg-violet-50 font-bold text-violet-700">
                      {
                        assignment.student
                          .student_no
                      }
                    </div>

                    <div>
                      <p className="font-semibold text-slate-900">
                        {
                          assignment.student
                            .first_name
                        }{" "}
                        {
                          assignment.student
                            .last_name
                        }
                      </p>

                      <p className="text-xs text-slate-400">
                        Öğrenci
                      </p>
                    </div>

                    <div className="rounded-xl bg-amber-50 p-3">
                      {assignment.book ? (
                        <>
                          <p className="font-semibold text-slate-900">
                            📖{" "}
                            {
                              assignment.book
                                .title
                            }
                          </p>

                          <p className="mt-1 text-sm text-slate-500">
                            {assignment.book
                              .author ||
                              "Yazar belirtilmedi"}
                          </p>

                          {assignment.repeated && (
                            <p className="mt-2 text-xs font-semibold text-amber-700">
                              ⚠️ Öğrenci bu kitabı
                              daha önce almış.
                            </p>
                          )}
                        </>
                      ) : (
                        <p className="text-sm font-semibold text-red-600">
                          Kitap bulunamadı
                        </p>
                      )}
                    </div>

                    <button
                      type="button"
                      onClick={() =>
                        changeStudentBook(
                          String(
                            assignment.student.id
                          )
                        )
                      }
                      disabled={saving}
                      className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm font-semibold text-slate-600 hover:bg-slate-50 disabled:opacity-50"
                    >
                      🎲 Değiştir
                    </button>
                  </div>
                )
              )}
            </div>

            <div className="flex flex-col gap-3 border-t border-slate-200 bg-slate-50 p-5 sm:flex-row sm:items-center sm:justify-between">
              <p className="text-sm text-slate-500">
                {assignments.length} öğrenci için
                dağıtım hazır.
              </p>

              <button
                type="button"
                onClick={saveAssignments}
                disabled={saving}
                className="rounded-xl bg-emerald-600 px-6 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {saving
                  ? "Kaydediliyor..."
                  : "✓ Dağıtımı Kaydet"}
              </button>
            </div>
          </section>
        )}

        <StepNavFooter
          currentIndex={step}
          totalSteps={3}
          onPrev={() => setStep((s) => Math.max(0, s - 1))}
          onNext={() => setStep((s) => Math.min(2, s + 1))}
          nextDisabled={(step === 0 && selectedStudentIds.length === 0) || (step === 1 && selectedBookIds.length === 0)}
          center={
            <span>
              <strong>{selectedStudentIds.length}</strong> öğrenci ·{" "}
              <strong>{selectedBookIds.length}</strong> kitap ·{" "}
              <strong>{assignments.length}</strong> eşleştirme
            </span>
          }
        />
      </div>
    </main>
  );
}

function InfoCard({
  icon,
  title,
  value,
  detail,
}: {
  icon: string;
  title: string;
  value: number;
  detail: string;
}) {
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="text-2xl">{icon}</div>

      <p className="mt-3 text-sm font-medium text-slate-500">
        {title}
      </p>

      <p className="mt-1 text-2xl font-bold text-slate-900">
        {value}
      </p>

      <p className="mt-1 text-xs text-slate-500">
        {detail}
      </p>
    </div>
  );
}