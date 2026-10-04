"use client";
import ReturnLink from "../../components/ReturnLink";

import PageHeader from "../../components/PageHeader";
import { MenuOption } from "../../components/SectionMenu";
import SavedExamResults from "../../sinavlar/SavedExamResults";

import Link from "next/link";
import { getClassById } from "../../data/school";
import { useParams } from "next/navigation";
import useClassData from "./useClassData";
import StudentList from "./StudentList";

export default function ClassPage() {
  const { classId } = useParams<{ classId: string }>();

  const currentClass = getClassById(classId);

  const {
    students,
    books,
    error,
    bookError,
    loading,
    reload,
  } = useClassData(classId);

  if (!currentClass) {
    return (
      <main className="min-h-screen bg-slate-50 p-10">
        <div className="mx-auto max-w-6xl">
          <h1 className="text-2xl font-bold">
            Sınıf bulunamadı
          </h1>

          <ReturnLink
            fallbackHref="/siniflarim"
            className="mt-4 inline-block font-semibold text-blue-600"
          >
            ← Sınıflarıma dön
          </ReturnLink>
        </div>
      </main>
    );
  }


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
        <ReturnLink
          fallbackHref="/siniflarim"
          className="mb-6 inline-flex text-sm font-semibold text-blue-600"
        >
          ← Sınıflarıma Dön
        </ReturnLink>

        <PageHeader title={currentClass.name + " Sınıfı"} icon="classes"
 meta={currentClass.guidance ? "Rehberlik sınıfım" : "Ders sınıfım"}
 description={`${error ? "—" : students.length} öğrenci · ${currentClass.branch} · 2026–2027`}
 actions={<Link href={`/siniflarim/${classId}/ekle`} className="ui-button ui-button-primary">Öğrenci ekle</Link>}/>


        {/* SINIF ARAÇLARI */}
        <section className="mb-8 ui-menu-grid">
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

        <SavedExamResults classId={classId} roster={students} className={currentClass.name}/>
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

            <div className="ui-menu-grid">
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
              ><button
  type="button"
  disabled={loading}
  onClick={() => void reload()}
  className="rounded-xl border border-slate-200 px-4 py-2 text-sm font-semibold disabled:opacity-40"
>
  {loading ? "Yükleniyor…" : "🔄 Listeyi yenile"}
</button>
                📥 Excel&apos;den Aktar
              </Link>
            </div>
          </div>

          {loading ? (
  <p className="p-6 text-sm text-slate-500">
    Öğrenciler yükleniyor…
  </p>
) : error ? (
            <p
              role="alert"
              className="p-6 text-sm text-red-600"
            >
              Öğrenci listesi yüklenemedi: {error}
            </p>
          ) : students.length === 0 ? (
            <p className="p-6 text-sm text-slate-500">
              Bu sınıfa henüz öğrenci kaydedilmedi.
            </p>
          ) : (
            <StudentList
  students={students}
  classId={classId}
  onChanged={reload}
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
}) { return <MenuOption title={title} description={detail} icon={icon} unavailable/>; }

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
}) { return <MenuOption title={title} description={detail} icon={icon} href={href}/>; }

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
}) { return <MenuOption title={title} icon={icon} unavailable/>; }