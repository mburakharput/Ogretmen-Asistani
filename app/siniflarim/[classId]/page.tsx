import Link from "next/link";
import { getClassById } from "../../data/school";
import { createClient } from "../../../utils/supabase/server";
import StudentList from "./StudentList";

export default async function ClassPage({
  params,
}: {
  params: Promise<{ classId: string }>;
}) {
  const { classId } = await params;
  const currentClass = getClassById(classId);

  if (!currentClass) {
    return (
      <main className="min-h-screen bg-slate-50 p-10">
        <div className="mx-auto max-w-6xl">
          <h1 className="text-2xl font-bold">
            Sınıf bulunamadı
          </h1>

          <Link
            href="/siniflarim"
            className="mt-4 inline-block font-semibold text-blue-600"
          >
            ← Sınıflarıma dön
          </Link>
        </div>
      </main>
    );
  }

  const supabase = await createClient();

  const { data, error } = await supabase
    .from("students")
    .select(
      "id, first_name, last_name, student_no, class_id, bep, inclusion"
    )
    .eq("class_id", classId)
    .order("student_no", { ascending: true });

  const students = [...(data ?? [])].sort(
    (a, b) =>
      Number(a.student_no) - Number(b.student_no)
  );

  const { data: bookData, error: bookError } =
    await supabase
      .from("student_books")
      .select("id, student_id, page_count, status")
      .eq("class_id", classId);

  const books = bookData ?? [];

  const completedBooks = books.filter(
    (book) => book.status === "completed"
  );

  const readingBooks = books.filter(
    (book) => book.status === "reading"
  );

  const completedPages = completedBooks.reduce(
    (total, book) => total + (book.page_count ?? 0),
    0
  );

  const readingStudentCount = new Set(
    readingBooks.map((book) => String(book.student_id))
  ).size;

  return (
    <main className="min-h-screen bg-slate-50 p-6 md:p-10">
      <div className="mx-auto max-w-7xl">
        <Link
          href="/siniflarim"
          className="mb-6 inline-flex text-sm font-semibold text-blue-600"
        >
          ← Sınıflarıma Dön
        </Link>

        <section className="mb-8 flex flex-col justify-between gap-5 md:flex-row md:items-end">
          <div>
            <div className="flex items-center gap-3">
              <h1 className="text-3xl font-bold">
                {currentClass.name} Sınıfı
              </h1>

              {currentClass.guidance && (
                <span className="rounded-full bg-emerald-100 px-3 py-1 text-xs font-semibold text-emerald-700">
                  🧭 Rehberlik Sınıfım
                </span>
              )}
            </div>

            <p className="mt-2 text-slate-500">
              {error ? "—" : students.length} öğrenci •{" "}
              {currentClass.branch} • 2026–2027
            </p>
          </div>

          <Link
            href={`/siniflarim/${classId}/ekle`}
            className="rounded-xl bg-blue-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-blue-700"
          >
            + Öğrenci Ekle
          </Link>
        </section>

        {/* SINIF ARAÇLARI */}
        <section className="mb-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <ToolCard
            icon="👨‍🎓"
            title="Öğrenciler"
            detail={`${error ? "—" : students.length} öğrenci`}
          />

          <ToolCard
            icon="📊"
            title="Başarı Analizi"
            detail="Sınav ve kazanım sonuçları"
          />

          <ActiveToolCard
            href={`/siniflarim/${classId}/kitaplar`}
            icon="📚"
            title="Kitap & Okuma"
            detail={
              bookError
                ? "Okuma verileri yüklenemedi"
                : completedBooks.length > 0
                  ? `${completedBooks.length} kitap tamamlandı`
                  : "Okuma ve sınıf kitaplığı"
            }
          />

          <ToolCard
            icon="📝"
            title="Sınavlar"
            detail="Yazılı, dinleme, konuşma"
          />
        </section>

        {/* OKUMA HIZLI ÖZET */}
        {!bookError && books.length > 0 && (
          <section className="mb-8 rounded-2xl border border-blue-100 bg-blue-50 p-5">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <div className="flex items-center gap-2">
                  <span className="text-xl">📚</span>

                  <h2 className="font-bold text-blue-950">
                    Sınıf Okuma Özeti
                  </h2>
                </div>

                <p className="mt-1 text-sm text-blue-700">
                  Sınıfın güncel kitap ve okuma durumu.
                </p>
              </div>

              <div className="flex flex-wrap gap-2">
                <ReadingBadge
                  label="Tamamlanan"
                  value={completedBooks.length}
                />

                <ReadingBadge
                  label="Okuyan Öğrenci"
                  value={readingStudentCount}
                />

                <ReadingBadge
                  label="Okunan Sayfa"
                  value={completedPages}
                />
              </div>
            </div>
          </section>
        )}

        {/* REHBERLİK */}
        {currentClass.guidance && (
          <section className="mb-8 rounded-2xl border border-emerald-200 bg-emerald-50 p-6">
            <div className="mb-5">
              <h2 className="text-xl font-bold text-emerald-900">
                🧭 Rehberlik & Sınıf Yönetimi
              </h2>

              <p className="mt-1 text-sm text-emerald-700">
                Rehberlik sınıfına özel günlük araçlar.
              </p>
            </div>

            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
              <MiniTool
                icon="🪑"
                title="Oturma Planı"
              />

              <MiniTool
                icon="🧹"
                title="Nöbet Listesi"
              />

              <MiniTool
                icon="📚"
                title="Ödev Kontrolü"
              />

              <MiniTool
                icon="💬"
                title="Karne Görüşleri"
              />

              <MiniTool
                icon="🧭"
                title="Rehberlik Etkinlikleri"
              />

              <MiniTool
                icon="👪"
                title="Veli Görüşmeleri"
              />

              <MiniTool
                icon="🎲"
                title="Kura & Grup"
              />

              <MiniTool
                icon="📄"
                title="Hazır Şablonlar"
              />
            </div>
          </section>
        )}

        {/* ÖĞRENCİ LİSTESİ */}
        <section className="rounded-2xl border border-slate-200 bg-white shadow-sm">
          <div className="flex flex-col justify-between gap-4 border-b border-slate-200 p-6 sm:flex-row sm:items-center">
            <div>
              <h2 className="text-lg font-bold">
                Öğrenci Listesi
              </h2>

              <p className="text-sm text-slate-500">
                Bu sınıfa kayıtlı öğrenciler listeleniyor.
              </p>
            </div>

            <div className="flex gap-2">
              <Link
                href={`/siniflarim/${classId}/aktar`}
                className="rounded-xl border border-slate-200 px-4 py-2 text-sm font-semibold transition hover:bg-slate-50"
              >
                📥 Excel&apos;den Aktar
              </Link>
            </div>
          </div>

          {error ? (
            <p
              role="alert"
              className="p-6 text-sm text-red-600"
            >
              Öğrenci listesi yüklenemedi. Lütfen tekrar
              deneyin.
            </p>
          ) : students.length === 0 ? (
            <p className="p-6 text-sm text-slate-500">
              Bu sınıfa henüz öğrenci kaydedilmedi.
            </p>
          ) : (
            <StudentList
              students={students}
              classId={classId}
            />
          )}

          <div className="border-t border-slate-200 p-4 text-center text-sm text-slate-500">
            {error
              ? "Öğrenci sayısı yüklenemedi"
              : `${students.length} kayıtlı öğrenci`}
          </div>
        </section>
      </div>
    </main>
  );
}

function ToolCard({
  icon,
  title,
  detail,
}: {
  icon: string;
  title: string;
  detail: string;
}) {
  return (
    <button
      type="button"
      className="rounded-2xl border border-slate-200 bg-white p-5 text-left shadow-sm transition hover:-translate-y-1 hover:border-blue-300 hover:shadow-md"
    >
      <div className="flex items-start justify-between gap-3">
        <span className="text-2xl">
          {icon}
        </span>

        <span className="rounded-full bg-slate-100 px-2.5 py-1 text-[11px] font-semibold text-slate-500">
          Yakında
        </span>
      </div>

      <p className="mt-4 font-bold">
        {title}
      </p>

      <p className="mt-1 text-xs text-slate-500">
        {detail}
      </p>
    </button>
  );
}

function ActiveToolCard({
  href,
  icon,
  title,
  detail,
}: {
  href: string;
  icon: string;
  title: string;
  detail: string;
}) {
  return (
    <Link
      href={href}
      className="group rounded-2xl border border-blue-200 bg-white p-5 text-left shadow-sm transition hover:-translate-y-1 hover:border-blue-400 hover:shadow-md"
    >
      <div className="flex items-start justify-between gap-3">
        <span className="text-2xl">
          {icon}
        </span>

        <span className="rounded-full bg-emerald-100 px-2.5 py-1 text-[11px] font-semibold text-emerald-700">
          Aktif
        </span>
      </div>

      <p className="mt-4 font-bold text-slate-900">
        {title}
      </p>

      <p className="mt-1 text-xs text-slate-500">
        {detail}
      </p>

      <p className="mt-4 text-sm font-semibold text-blue-600">
        Aç →
      </p>
    </Link>
  );
}

function ReadingBadge({
  label,
  value,
}: {
  label: string;
  value: number;
}) {
  return (
    <div className="rounded-xl border border-blue-100 bg-white px-4 py-2 shadow-sm">
      <p className="text-xs font-medium text-slate-500">
        {label}
      </p>

      <p className="mt-0.5 text-lg font-bold text-slate-900">
        {value}
      </p>
    </div>
  );
}

function MiniTool({
  icon,
  title,
}: {
  icon: string;
  title: string;
}) {
  return (
    <button
      type="button"
      className="rounded-xl border border-emerald-200 bg-white p-4 text-left transition hover:border-emerald-400 hover:shadow-sm"
    >
      <span className="text-xl">
        {icon}
      </span>

      <p className="mt-2 text-sm font-semibold">
        {title}
      </p>
    </button>
  );
}