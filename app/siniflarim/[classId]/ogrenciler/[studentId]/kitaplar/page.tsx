import ReturnLink from "../../../../../components/ReturnLink";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getClassById } from "../../../../../data/school";
import { createClient } from "../../../../../../utils/supabase/server";

type BookPageProps = {
  params: Promise<{
    classId: string;
    studentId: string;
  }>;
};

type StudentBook = {
  id: number;
  title: string;
  author: string | null;
  page_count: number | null;
  status: "reading" | "completed" | "abandoned";
  started_at: string | null;
  finished_at: string | null;
};

export default async function BookPage({
  params,
}: BookPageProps) {
  const { classId, studentId } = await params;

  const currentClass = getClassById(classId);

  if (!currentClass) {
    notFound();
  }

  const supabase = await createClient();

  const { data: student, error: studentError } = await supabase
    .from("students")
    .select("id, first_name, last_name, student_no, class_id")
    .eq("class_id", classId)
    .eq("id", studentId)
    .maybeSingle();

  if (studentError) {
    return (
      <ErrorPage
        classId={classId}
        studentId={studentId}
        message="Öğrenci bilgileri yüklenemedi."
      />
    );
  }

  if (!student) {
    notFound();
  }

  const { data: bookData, error: booksError } = await supabase
    .from("student_books")
    .select(
      "id, title, author, page_count, status, started_at, finished_at"
    )
    .eq("student_id", student.id)
    .eq("class_id", classId)
    .order("created_at", { ascending: false });

  if (booksError) {
    return (
      <ErrorPage
        classId={classId}
        studentId={studentId}
        message="Kitap kayıtları yüklenemedi."
      />
    );
  }

  const books = (bookData ?? []) as StudentBook[];

  const completedBooks = books.filter(
    (book) => book.status === "completed"
  );

  const readingBooks = books.filter(
    (book) => book.status === "reading"
  );

  const abandonedBooks = books.filter(
    (book) => book.status === "abandoned"
  );

  const completedPages = completedBooks.reduce(
    (total, book) => total + (book.page_count ?? 0),
    0
  );

  const fullName = `${student.first_name} ${student.last_name}`;

  return (
    <main className="min-h-screen bg-slate-50">
      <div className="mx-auto max-w-7xl space-y-6 p-5 md:p-8">
        {/* ÜST NAVİGASYON */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <ReturnLink
            fallbackHref={`/siniflarim/${classId}/ogrenciler/${studentId}`}
            className="text-sm font-semibold text-blue-600 transition hover:text-blue-700"
          >
            ← Öğrenci kartına dön
          </ReturnLink>

          <span className="text-xs font-medium text-slate-400">
            {currentClass.name}
          </span>
        </div>

        {/* BAŞLIK */}
        <section className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm ui-page-header">
          <div className="bg-gradient-to-r from-blue-50 via-white to-white p-6 md:p-7">
            <div className="flex flex-col gap-5 md:flex-row md:items-center md:justify-between">
              <div className="flex items-center gap-4">
                <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-blue-600 text-2xl text-white shadow-sm">
                  📚
                </div>

                <div>
                  <p className="text-sm font-semibold text-blue-600">
                    Kitap & Okuma
                  </p>

                  <h1 className="mt-1 text-2xl font-bold text-slate-900 md:text-3xl">
                    {fullName}
                  </h1>

                  <p className="mt-1 text-sm text-slate-500">
                    Öğrenci No: {student.student_no} •{" "}
                    {currentClass.name}
                  </p>
                </div>
              </div>

              <Link
                href={`/siniflarim/${classId}/ogrenciler/${studentId}/kitaplar/ekle`}
                className="inline-flex items-center justify-center rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-700"
              >
                + Kitap Ekle
              </Link>
            </div>
          </div>
        </section>

        {/* ÖZET */}
        <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <SummaryCard
            icon="📚"
            title="Toplam Kayıt"
            value={String(books.length)}
            detail="Tüm kitap kayıtları"
          />

          <SummaryCard
            icon="📖"
            title="Okuyor"
            value={String(readingBooks.length)}
            detail="Devam eden kitap"
          />

          <SummaryCard
            icon="✅"
            title="Tamamlandı"
            value={String(completedBooks.length)}
            detail="Bitirilen kitap"
          />

          <SummaryCard
            icon="📄"
            title="Okunan Sayfa"
            value={String(completedPages)}
            detail="Tamamlanan kitaplardan"
          />
        </section>

        {/* KİTAP LİSTESİ */}
        <section className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm">
          <div className="flex flex-col gap-3 border-b border-slate-200 p-5 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h2 className="text-lg font-bold text-slate-900">
                Kitaplar
              </h2>

              <p className="mt-1 text-sm text-slate-500">
                Öğrencinin okuma geçmişi ve devam eden kitapları.
              </p>
            </div>

            {books.length > 0 && (
              <p className="text-sm font-medium text-slate-500">
                {books.length} kayıt
              </p>
            )}
          </div>

          {books.length === 0 ? (
            <div className="p-10 text-center">
              <div className="text-5xl">📚</div>

              <h3 className="mt-4 text-lg font-bold text-slate-800">
                Henüz kitap kaydı yok
              </h3>

              <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-slate-500">
                Öğrencinin okuduğu veya okumaya başladığı ilk kitabı
                ekleyerek okuma takibini başlatabilirsin.
              </p>

              <Link
                href={`/siniflarim/${classId}/ogrenciler/${studentId}/kitaplar/ekle`}
                className="mt-5 inline-flex rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-700"
              >
                + İlk Kitabı Ekle
              </Link>
            </div>
          ) : (
            <div className="divide-y divide-slate-100">
              {books.map((book) => (
                <BookRow
                  key={book.id}
                  book={book}
                  classId={classId}
                  studentId={studentId}
                />
              ))}
            </div>
          )}
        </section>

        {/* ALT ÖZET */}
        {books.length > 0 && (
          <section className="rounded-2xl border border-slate-200 bg-white p-5">
            <div className="flex flex-wrap gap-x-6 gap-y-2 text-sm">
              <span className="text-slate-500">
                📖 Okuyor:{" "}
                <strong className="text-slate-800">
                  {readingBooks.length}
                </strong>
              </span>

              <span className="text-slate-500">
                ✅ Tamamlandı:{" "}
                <strong className="text-slate-800">
                  {completedBooks.length}
                </strong>
              </span>

              <span className="text-slate-500">
                ⏹️ Bırakıldı:{" "}
                <strong className="text-slate-800">
                  {abandonedBooks.length}
                </strong>
              </span>
            </div>
          </section>
        )}
      </div>
    </main>
  );
}

function BookRow({
  book,
  classId,
  studentId,
}: {
  book: StudentBook;
  classId: string;
  studentId: string;
}) {
  const status = getStatusInfo(book.status);

  return (
    <div className="flex flex-col gap-4 p-5 transition hover:bg-slate-50 md:flex-row md:items-center">
      <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-2xl">
        📘
      </div>

      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-2">
          <h3 className="font-bold text-slate-900">
            {book.title}
          </h3>

          <span
            className={`rounded-full px-2.5 py-1 text-xs font-semibold ${status.className}`}
          >
            {status.label}
          </span>
        </div>

        <p className="mt-1 text-sm text-slate-500">
          {book.author || "Yazar belirtilmedi"}
        </p>

        <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-xs text-slate-400">
          {book.page_count && (
            <span>{book.page_count} sayfa</span>
          )}

          {book.started_at && (
            <span>
              Başlangıç: {formatDate(book.started_at)}
            </span>
          )}

          {book.finished_at && (
            <span>
              Bitiş: {formatDate(book.finished_at)}
            </span>
          )}
        </div>
      </div>

      <Link
        href={`/siniflarim/${classId}/ogrenciler/${studentId}/kitaplar/${book.id}`}
        className="self-start rounded-lg px-3 py-2 text-sm font-semibold text-blue-600 transition hover:bg-blue-50 md:self-auto"
      >
        Detay →
      </Link>
    </div>
  );
}

function SummaryCard({
  icon,
  title,
  value,
  detail,
}: {
  icon: string;
  title: string;
  value: string;
  detail: string;
}) {
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-slate-50 text-2xl">
        {icon}
      </div>

      <p className="mt-4 text-sm font-medium text-slate-500">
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

function getStatusInfo(
  status: StudentBook["status"]
) {
  if (status === "completed") {
    return {
      label: "Tamamlandı",
      className: "bg-emerald-100 text-emerald-700",
    };
  }

  if (status === "abandoned") {
    return {
      label: "Bırakıldı",
      className: "bg-slate-100 text-slate-600",
    };
  }

  return {
    label: "Okuyor",
    className: "bg-blue-100 text-blue-700",
  };
}

function formatDate(date: string) {
  return new Intl.DateTimeFormat("tr-TR").format(
    new Date(`${date}T00:00:00`)
  );
}

function ErrorPage({
  classId,
  studentId,
  message,
}: {
  classId: string;
  studentId: string;
  message: string;
}) {
  return (
    <main className="min-h-screen bg-slate-50 p-6 md:p-10">
      <ReturnLink
        fallbackHref={`/siniflarim/${classId}/ogrenciler/${studentId}`}
        className="font-semibold text-blue-600 hover:text-blue-700"
      >
        ← Öğrenci kartına dön
      </ReturnLink>

      <div
        role="alert"
        className="mt-6 rounded-2xl border border-red-200 bg-red-50 p-5 text-sm font-medium text-red-700"
      >
        {message} Lütfen tekrar deneyin.
      </div>
    </main>
  );
}