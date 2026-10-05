import ReturnLink from "../../../../components/ReturnLink";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getClassById } from "../../../../data/school";
import { createClient } from "../../../../../utils/supabase/server";

type ClassBooksPageProps = {
  params: Promise<{
    classId: string;
  }>;
};

type Student = {
  id: number;
  first_name: string;
  last_name: string;
  student_no: number | string;
};

type StudentBook = {
  id: number;
  student_id: number;
  title: string;
  author: string | null;
  page_count: number | null;
  status: "reading" | "completed" | "abandoned";
  started_at: string | null;
  finished_at: string | null;
};

type StudentReadingSummary = {
  student: Student;
  totalBooks: number;
  completedBooks: number;
  readingBooks: number;
  abandonedBooks: number;
  completedPages: number;
  currentBooks: StudentBook[];
};

export default async function ClassBooksPage({
  params,
}: ClassBooksPageProps) {
  const { classId } = await params;

  const currentClass = getClassById(classId);

  if (!currentClass) {
    notFound();
  }

  const supabase = await createClient();

  const { data: studentData, error: studentError } =
    await supabase
      .from("students")
      .select("id, first_name, last_name, student_no")
      .eq("class_id", classId)
      .order("student_no", { ascending: true });

  const { data: bookData, error: bookError } =
    await supabase
      .from("student_books")
      .select(
        "id, student_id, title, author, page_count, status, started_at, finished_at"
      )
      .eq("class_id", classId)
      .order("created_at", { ascending: false });

  if (studentError || bookError) {
    return (
      <main className="min-h-screen bg-slate-50 p-6 md:p-10">
        <div className="mx-auto max-w-7xl">
          <ReturnLink
            fallbackHref={`/siniflarim/${classId}/kitaplar`}
            className="text-sm font-semibold text-blue-600 hover:text-blue-700"
          >
            ← Sınıfa dön
          </ReturnLink>

          <div
            role="alert"
            className="mt-6 rounded-2xl border border-red-200 bg-red-50 p-5 text-sm font-medium text-red-700"
          >
            Kitap ve okuma verileri yüklenemedi. Lütfen tekrar
            deneyin.
          </div>
        </div>
      </main>
    );
  }

  const students = ([...(studentData ?? [])] as Student[]).sort(
    (a, b) =>
      Number(a.student_no) - Number(b.student_no)
  );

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

  const readingStudentIds = new Set(
    readingBooks.map((book) => String(book.student_id))
  );

  const studentsWithBookRecords = new Set(
    books.map((book) => String(book.student_id))
  );

  const summaries: StudentReadingSummary[] = students.map(
    (student) => {
      const studentBooks = books.filter(
        (book) =>
          String(book.student_id) === String(student.id)
      );

      const studentCompletedBooks = studentBooks.filter(
        (book) => book.status === "completed"
      );

      const studentReadingBooks = studentBooks.filter(
        (book) => book.status === "reading"
      );

      const studentAbandonedBooks = studentBooks.filter(
        (book) => book.status === "abandoned"
      );

      const studentCompletedPages =
        studentCompletedBooks.reduce(
          (total, book) =>
            total + (book.page_count ?? 0),
          0
        );

      return {
        student,
        totalBooks: studentBooks.length,
        completedBooks: studentCompletedBooks.length,
        readingBooks: studentReadingBooks.length,
        abandonedBooks: studentAbandonedBooks.length,
        completedPages: studentCompletedPages,
        currentBooks: studentReadingBooks,
      };
    }
  );

  return (
    <main className="min-h-screen bg-slate-50">
      <div className="mx-auto max-w-7xl space-y-7 p-5 md:p-8">
        {/* ÜST NAVİGASYON */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <ReturnLink
            fallbackHref={`/siniflarim/${classId}/kitaplar`}
            className="text-sm font-semibold text-blue-600 transition hover:text-blue-700"
          >
            ← {currentClass.name} sınıfına dön
          </ReturnLink>

          <span className="text-xs font-medium text-slate-400">
            Kitap & Okuma Merkezi
          </span>
        </div>

        {/* BAŞLIK */}
        <section className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm ui-page-header">
          <div className="bg-gradient-to-r from-blue-50 via-white to-white p-6 md:p-7">
            <div className="flex flex-col gap-5 md:flex-row md:items-center md:justify-between">
              <div className="flex items-center gap-4">
                <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-blue-600 text-3xl text-white shadow-sm">
                  📚
                </div>

                <div>
                  <p className="text-sm font-semibold text-blue-600">
                    Sınıf Kitap & Okuma Merkezi
                  </p>

                  <h1 className="mt-1 text-2xl font-bold text-slate-900 md:text-3xl">
                    {currentClass.name} Sınıfı
                  </h1>

                  <p className="mt-2 text-sm text-slate-500">
                    {students.length} öğrenci •{" "}
                    {currentClass.branch} • 2026–2027
                  </p>
                </div>
              </div>

              <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center">
  <Link
    href={`/siniflarim/${classId}/kitaplar/kitaplik`}
    className="inline-flex items-center justify-center rounded-xl bg-amber-500 px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-amber-600"
  >
    📚 Sınıf Kitaplığı
  </Link>
  <Link
    href={`/siniflarim/${classId}/kitaplar/eokul`}
    className="inline-flex items-center justify-center rounded-xl bg-emerald-700 px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-emerald-800 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-700"
  >
    🏫 e-Okul&apos;a Aktar
  </Link>

  <div className="rounded-2xl border border-blue-100 bg-blue-50 px-4 py-3">
    <p className="text-xs font-semibold uppercase tracking-wide text-blue-500">
      Okuma Kaydı Olan
    </p>

    <p className="mt-1 text-2xl font-bold text-blue-900">
      {studentsWithBookRecords.size}
      <span className="ml-1 text-sm font-medium text-blue-600">
        / {students.length} öğrenci
      </span>
    </p>
  </div>
</div>
            </div>
          </div>
        </section>

        {/* SINIF ÖZETİ */}
        <section>
          <div className="mb-4">
            <h2 className="text-xl font-bold text-slate-900">
              Sınıf Okuma Özeti
            </h2>

            <p className="mt-1 text-sm text-slate-500">
              Sınıfın güncel okuma performansına genel bakış.
            </p>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <SummaryCard
              icon="📚"
              title="Toplam Kitap Kaydı"
              value={books.length}
              detail={`${completedBooks.length} kitap tamamlandı`}
            />

            <SummaryCard
              icon="📖"
              title="Şu Anda Okuyan"
              value={readingStudentIds.size}
              detail={`${readingBooks.length} aktif kitap`}
            />

            <SummaryCard
              icon="✅"
              title="Tamamlanan Kitap"
              value={completedBooks.length}
              detail={
                students.length > 0
                  ? `Öğrenci başına ortalama ${formatAverage(
                      completedBooks.length / students.length
                    )}`
                  : "Henüz öğrenci yok"
              }
            />

            <SummaryCard
              icon="📄"
              title="Okunan Sayfa"
              value={completedPages}
              detail="Tamamlanan kitaplardan"
            />
          </div>
        </section>

        {/* DURUM DAĞILIMI */}
        {books.length > 0 && (
          <section className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
            <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
              <div>
                <h2 className="text-lg font-bold text-slate-900">
                  Kitap Durumları
                </h2>

                <p className="mt-1 text-sm text-slate-500">
                  Sınıftaki tüm kitap kayıtlarının güncel
                  dağılımı.
                </p>
              </div>

              <div className="grid gap-3 sm:grid-cols-3">
                <StatusBox
                  icon="📖"
                  title="Okuyor"
                  value={readingBooks.length}
                />

                <StatusBox
                  icon="✅"
                  title="Tamamlandı"
                  value={completedBooks.length}
                />

                <StatusBox
                  icon="⏹️"
                  title="Bırakıldı"
                  value={abandonedBooks.length}
                />
              </div>
            </div>
          </section>
        )}

        {/* ÖĞRENCİ OKUMA TABLOSU */}
        <section className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm">
          <div className="border-b border-slate-200 p-5 md:p-6">
            <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
              <div>
                <h2 className="text-xl font-bold text-slate-900">
                  Öğrenci Okuma Durumları
                </h2>

                <p className="mt-1 text-sm text-slate-500">
                  Sınıftaki öğrencilerin kitap ve okuma
                  kayıtlarını karşılaştır.
                </p>
              </div>

              <p className="text-sm font-medium text-slate-500">
                {students.length} öğrenci
              </p>
            </div>
          </div>

          {students.length === 0 ? (
            <div className="p-10 text-center">
              <div className="text-5xl">👨‍🎓</div>

              <h3 className="mt-4 font-bold text-slate-800">
                Sınıfta öğrenci bulunmuyor
              </h3>

              <p className="mt-2 text-sm text-slate-500">
                Önce sınıfa öğrenci eklenmesi gerekiyor.
              </p>
            </div>
          ) : (
            <>
              {/* MASAÜSTÜ TABLO */}
              <div className="hidden overflow-x-auto md:block">
                <table className="w-full text-left">
                  <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
                    <tr>
                      <th className="px-6 py-4 font-semibold">
                        No
                      </th>

                      <th className="px-6 py-4 font-semibold">
                        Öğrenci
                      </th>

                      <th className="px-6 py-4 text-center font-semibold">
                        Okuyor
                      </th>

                      <th className="px-6 py-4 text-center font-semibold">
                        Tamamladı
                      </th>

                      <th className="px-6 py-4 text-center font-semibold">
                        Sayfa
                      </th>

                      <th className="px-6 py-4 font-semibold">
                        Şu Anki Kitap
                      </th>

                      <th className="px-6 py-4 text-right font-semibold">
                        İşlem
                      </th>
                    </tr>
                  </thead>

                  <tbody className="divide-y divide-slate-100">
                    {summaries.map((summary) => (
                      <StudentRow
                        key={summary.student.id}
                        summary={summary}
                        classId={classId}
                      />
                    ))}
                  </tbody>
                </table>
              </div>

              {/* MOBİL KARTLAR */}
              <div className="divide-y divide-slate-100 md:hidden">
                {summaries.map((summary) => (
                  <StudentMobileCard
                    key={summary.student.id}
                    summary={summary}
                    classId={classId}
                  />
                ))}
              </div>
            </>
          )}

          <div className="border-t border-slate-200 bg-slate-50 px-6 py-4 text-sm text-slate-500">
            <strong className="text-slate-700">
              {studentsWithBookRecords.size}
            </strong>{" "}
            öğrencinin en az bir kitap kaydı bulunuyor.
          </div>
        </section>

        {/* SONRAKİ ÖZELLİKLER */}
        <section className="rounded-3xl border border-dashed border-slate-300 bg-white p-6 md:p-7">
          <div className="flex gap-4">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-slate-100 text-2xl">
              🚀
            </div>

            <div>
              <h2 className="font-bold text-slate-900">
                Kitap & Okuma Merkezi gelişmeye devam edecek
              </h2>

              <p className="mt-2 max-w-4xl text-sm leading-6 text-slate-500">
                Buraya sınıf kitaplığı, toplu kitap atama,
                aylık okuma istatistikleri, en çok okunan
                kitaplar ve okuma gelişim grafikleri
                ekleyeceğiz.
              </p>
            </div>
          </div>
        </section>
      </div>
    </main>
  );
}

function StudentRow({
  summary,
  classId,
}: {
  summary: StudentReadingSummary;
  classId: string;
}) {
  const { student } = summary;

  const currentBookNames = summary.currentBooks
    .map((book) => book.title)
    .join(", ");

  return (
    <tr className="transition hover:bg-slate-50">
      <td className="whitespace-nowrap px-6 py-4 text-sm font-semibold text-slate-500">
        {student.student_no}
      </td>

      <td className="px-6 py-4">
        <Link
          href={`/siniflarim/${classId}/ogrenciler/${student.id}/kitaplar`}
          className="font-semibold text-slate-900 transition hover:text-blue-600"
        >
          {student.first_name} {student.last_name}
        </Link>

        {summary.totalBooks === 0 && (
          <p className="mt-1 text-xs text-slate-400">
            Henüz kitap kaydı yok
          </p>
        )}
      </td>

      <td className="px-6 py-4 text-center">
        {summary.readingBooks > 0 ? (
          <span className="inline-flex rounded-full bg-blue-100 px-2.5 py-1 text-xs font-semibold text-blue-700">
            {summary.readingBooks}
          </span>
        ) : (
          <span className="text-sm text-slate-300">
            —
          </span>
        )}
      </td>

      <td className="px-6 py-4 text-center">
        <span
          className={`text-sm font-bold ${
            summary.completedBooks > 0
              ? "text-emerald-600"
              : "text-slate-400"
          }`}
        >
          {summary.completedBooks}
        </span>
      </td>

      <td className="px-6 py-4 text-center text-sm font-semibold text-slate-700">
        {summary.completedPages}
      </td>

      <td className="max-w-xs px-6 py-4">
        {currentBookNames ? (
          <p
            title={currentBookNames}
            className="truncate text-sm text-slate-700"
          >
            📖 {currentBookNames}
          </p>
        ) : (
          <span className="text-sm text-slate-400">
            Aktif kitap yok
          </span>
        )}
      </td>

      <td className="whitespace-nowrap px-6 py-4 text-right">
        <Link
          href={`/siniflarim/${classId}/ogrenciler/${student.id}/kitaplar`}
          className="inline-flex rounded-lg px-3 py-2 text-sm font-semibold text-blue-600 transition hover:bg-blue-50"
        >
          Aç →
        </Link>
      </td>
    </tr>
  );
}

function StudentMobileCard({
  summary,
  classId,
}: {
  summary: StudentReadingSummary;
  classId: string;
}) {
  const { student } = summary;

  return (
    <div className="p-5">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-xs font-semibold text-slate-400">
            No {student.student_no}
          </p>

          <h3 className="mt-1 font-bold text-slate-900">
            {student.first_name} {student.last_name}
          </h3>
        </div>

        <Link
          href={`/siniflarim/${classId}/ogrenciler/${student.id}/kitaplar`}
          className="rounded-lg bg-blue-50 px-3 py-2 text-xs font-semibold text-blue-600"
        >
          Aç →
        </Link>
      </div>

      <div className="mt-4 grid grid-cols-3 gap-2">
        <MobileStat
          label="Okuyor"
          value={summary.readingBooks}
        />

        <MobileStat
          label="Tamamladı"
          value={summary.completedBooks}
        />

        <MobileStat
          label="Sayfa"
          value={summary.completedPages}
        />
      </div>

      {summary.currentBooks.length > 0 ? (
        <div className="mt-4 rounded-xl bg-blue-50 p-3">
          <p className="text-xs font-semibold text-blue-500">
            Şu anda okuyor
          </p>

          <p className="mt-1 text-sm font-semibold text-blue-900">
            {summary.currentBooks
              .map((book) => book.title)
              .join(", ")}
          </p>
        </div>
      ) : (
        <p className="mt-4 text-xs text-slate-400">
          {summary.totalBooks > 0
            ? "Şu anda aktif kitap yok."
            : "Henüz kitap kaydı yok."}
        </p>
      )}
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
  value: number;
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

function StatusBox({
  icon,
  title,
  value,
}: {
  icon: string;
  title: string;
  value: number;
}) {
  return (
    <div className="min-w-32 rounded-xl border border-slate-200 bg-slate-50 px-4 py-3">
      <div className="flex items-center gap-2">
        <span>
          {icon}
        </span>

        <span className="text-xs font-medium text-slate-500">
          {title}
        </span>
      </div>

      <p className="mt-1 text-xl font-bold text-slate-900">
        {value}
      </p>
    </div>
  );
}

function MobileStat({
  label,
  value,
}: {
  label: string;
  value: number;
}) {
  return (
    <div className="rounded-xl bg-slate-50 p-3 text-center">
      <p className="text-lg font-bold text-slate-900">
        {value}
      </p>

      <p className="mt-1 text-[11px] font-medium text-slate-500">
        {label}
      </p>
    </div>
  );
}

function formatAverage(value: number) {
  return new Intl.NumberFormat("tr-TR", {
    maximumFractionDigits: 1,
  }).format(value);
}