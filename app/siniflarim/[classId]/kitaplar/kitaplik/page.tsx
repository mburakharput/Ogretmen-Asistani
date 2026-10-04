import ReturnLink from "../../../../components/ReturnLink";
import Link from "next/link";
import BookEditor from "./BookEditor";
import LibraryResearch from "./LibraryResearch";
import EstimatedPages from "./EstimatedPages";
import { notFound } from "next/navigation";
import { getClassById } from "../../../../data/school";
import { createClient } from "../../../../../utils/supabase/server";

type LibraryPageProps = {
  params: Promise<{
    classId: string;
  }>;
};

type ClassBook = {
  id: number;
  class_id: string;
  title: string;
  author: string | null;
  page_count: number | null;
  page_count_estimated: boolean;
  created_at: string;
};

export default async function LibraryPage({
  params,
}: LibraryPageProps) {
  const { classId } = await params;

  const currentClass = getClassById(classId);

  if (!currentClass) {
    notFound();
  }

  const supabase = await createClient();

  const { data, error } = await supabase
    .from("class_books")
    .select(
      "id, class_id, title, author, page_count, page_count_estimated, created_at"
    )
    .eq("class_id", classId)
    .order("title", { ascending: true });

  const books = (data ?? []) as ClassBook[];

  const totalPages = books.reduce(
    (total, book) => total + (book.page_count ?? 0),
    0
  );

  const booksWithAuthor = books.filter(
    (book) => book.author?.trim()
  ).length;

  const booksWithPageCount = books.filter(
    (book) => book.page_count !== null && book.page_count > 0
  ).length;

  return (
    <main className="min-h-screen bg-slate-50">
      <div className="mx-auto max-w-7xl space-y-7 p-5 md:p-8">
        {/* ÜST NAVİGASYON */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <ReturnLink
            fallbackHref={`/siniflarim/${classId}/kitaplar`}
            className="text-sm font-semibold text-blue-600 transition hover:text-blue-700"
          >
            ← Kitap & Okuma Merkezine dön
          </ReturnLink>

          <span className="text-xs font-medium text-slate-400">
            Sınıf Kitaplığı
          </span>
        </div>

        {/* BAŞLIK */}
        <section className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm ui-page-header">
          <div className="bg-gradient-to-r from-amber-50 via-white to-white p-6 md:p-7">
            <div className="flex flex-col gap-5 md:flex-row md:items-center md:justify-between">
              <div className="flex items-center gap-4">
                <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-amber-500 text-3xl text-white shadow-sm">
                  📚
                </div>

                <div>
                  <p className="text-sm font-semibold text-amber-600">
                    Sınıf Kitaplığı
                  </p>

                  <h1 className="mt-1 text-2xl font-bold text-slate-900 md:text-3xl">
                    {currentClass.name} Kitaplığı
                  </h1>

                  <p className="mt-2 text-sm text-slate-500">
                    Sınıfta bulunan kitapları tek merkezden
                    yönetin.
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap gap-3">
                <Link
  href={`/siniflarim/${classId}/kitaplar/kitaplik/dagit`}
  className="inline-flex items-center justify-center rounded-xl border border-violet-200 bg-violet-50 px-5 py-3 text-sm font-semibold text-violet-700 shadow-sm transition hover:bg-violet-100"
>
  🎲 Kitap Dağıt
</Link>
<Link
  href={`/siniflarim/${classId}/kitaplar/kitaplik/oku`}
  className="inline-flex items-center justify-center rounded-xl border border-emerald-200 bg-emerald-50 px-5 py-3 text-sm font-semibold text-emerald-700 shadow-sm transition hover:bg-emerald-100"
>
  📖 Öğrenciye Kitap İşle
</Link>
  <Link
    href={`/siniflarim/${classId}/kitaplar/kitaplik/aktar`}
    className="inline-flex items-center justify-center rounded-xl border border-emerald-200 bg-emerald-50 px-5 py-3 text-sm font-semibold text-emerald-700 shadow-sm transition hover:bg-emerald-100"
  >
    📥 Dosyadan Aktar
  </Link>

  <Link
    href={`/siniflarim/${classId}/kitaplar/kitaplik/ekle`}
    className="inline-flex items-center justify-center rounded-xl bg-blue-600 px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-700"
  >
    + Kitap Ekle
  </Link>
</div>
            </div>
          </div>
        </section>

        {/* ÖZET */}
        <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <SummaryCard
            icon="📚"
            title="Toplam Kitap"
            value={books.length}
            detail="Sınıf kitaplığındaki kayıt"
          />

          <SummaryCard
            icon="📄"
            title="Toplam Sayfa"
            value={totalPages}
            detail="Sayfa bilgisi girilen kitaplardan"
          />

          <SummaryCard
            icon="✍️"
            title="Yazarı Kayıtlı"
            value={booksWithAuthor}
            detail={`${books.length - booksWithAuthor} kitapta yazar eksik`}
          />

          <SummaryCard
            icon="🔢"
            title="Sayfası Kayıtlı"
            value={booksWithPageCount}
            detail={`${books.length - booksWithPageCount} kitapta sayfa eksik`}
          />
        </section>

        {!error && books.length > 0 && (
          <EstimatedPages key={`estimates-${classId}`} books={books} classId={classId} />
        )}
        {!error && books.some((book) => book.page_count_estimated) && (
          <p className="rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900">
            {books.filter((book) => book.page_count_estimated).length} kitapta tahmini sayfa sayısı var.
            Bu değerler gerçek baskı bilgisi değildir; e-Okul aktarımından önce kontrol et.
          </p>
        )}

        {!error && books.length > 0 && (
          <LibraryResearch key={classId} books={books} classId={classId} />
        )}

        {/* KİTAP LİSTESİ */}
        <section className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm">
          <div className="flex flex-col gap-4 border-b border-slate-200 p-5 md:flex-row md:items-center md:justify-between md:p-6">
            <div>
              <h2 className="text-xl font-bold text-slate-900">
                Kitaplar
              </h2>

              <p className="mt-1 text-sm text-slate-500">
                {books.length > 0
                  ? `${books.length} kitap kayıtlı`
                  : "Henüz kitap eklenmedi"}
              </p>
            </div>

            {books.length > 0 && (
              <div className="rounded-xl bg-slate-50 px-4 py-2 text-sm font-semibold text-slate-600">
                📚 {books.length} kitap
              </div>
            )}
          </div>

          {error ? (
            <div
              role="alert"
              className="m-6 rounded-2xl border border-red-200 bg-red-50 p-5 text-sm font-medium text-red-700"
            >
              Sınıf kitaplığı yüklenemedi. Lütfen tekrar
              deneyin.
            </div>
          ) : books.length === 0 ? (
            <div className="px-6 py-16 text-center">
              <div className="text-6xl">
                📚
              </div>

              <h3 className="mt-5 text-lg font-bold text-slate-900">
                Sınıf kitaplığı henüz boş
              </h3>

              <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-slate-500">
                Sınıfta bulunan kitapları buraya ekleyerek
                kitaplığınızı oluşturmaya başlayabilirsiniz.
              </p>

              <Link
                href={`/siniflarim/${classId}/kitaplar/kitaplik/ekle`}
                className="mt-6 inline-flex rounded-xl bg-blue-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-blue-700"
              >
                + İlk Kitabı Ekle
              </Link>
            </div>
          ) : (
            <>
              {/* MASAÜSTÜ */}
              <div className="hidden overflow-x-auto md:block">
                <table className="w-full text-left">
                  <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
                    <tr>
                      <th className="w-16 px-6 py-4 font-semibold">
                        #
                      </th>

                      <th className="px-6 py-4 font-semibold">
                        Kitap
                      </th>

                      <th className="px-6 py-4 font-semibold">
                        Yazar
                      </th>

                      <th className="px-6 py-4 text-center font-semibold">
                        Sayfa
                      </th>

                      <th className="px-6 py-4 text-right font-semibold">
                        İşlem
                      </th>
                    </tr>
                  </thead>

                  <tbody className="divide-y divide-slate-100">
                    {books.map((book, index) => (
                      <tr
                        key={book.id}
                        className="transition hover:bg-slate-50"
                      >
                        <td className="px-6 py-4 text-sm font-semibold text-slate-400">
                          {index + 1}
                        </td>

                        <td className="px-6 py-4">
                          <div className="flex items-center gap-3">
                            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-amber-50 text-xl">
                              📖
                            </div>

                            <div>
                              <p className="font-semibold text-slate-900">
                                {book.title}
                              </p>

                              <p className="mt-0.5 text-xs text-slate-400">
                                Kitap No: {book.id}
                              </p>
                            </div>
                          </div>
                        </td>

                        <td className="px-6 py-4 text-sm text-slate-600">
                          {book.author || (
                            <span className="text-slate-400">
                              Belirtilmedi
                            </span>
                          )}
                        </td>

                        <td className="px-6 py-4 text-center">
                          {book.page_count ? (
                            <span className="inline-flex rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-700">
                              {book.page_count}{book.page_count_estimated ? " · Tahmini" : ""}
                            </span>
                          ) : (
                            <span className="text-sm text-slate-400">
                              —
                            </span>
                          )}
                        </td>

                        <td className="px-6 py-4 text-right">
                          <BookEditor book={book} classId={classId} />
                          <Link
                            href={`/siniflarim/${classId}/kitaplar/kitaplik/${book.id}`}
                            className="inline-flex rounded-lg px-3 py-2 text-sm font-semibold text-blue-600 transition hover:bg-blue-50"
                          >
                            Detay →
                          </Link>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* MOBİL */}
              <div className="divide-y divide-slate-100 md:hidden">
                {books.map((book) => (
                  <div
                    key={book.id}
                    className="p-5"
                  >
                    <div className="flex items-start gap-3">
                      <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-amber-50 text-xl">
                        📖
                      </div>

                      <div className="min-w-0 flex-1">
                        <h3 className="font-bold text-slate-900">
                          {book.title}
                        </h3>

                        <p className="mt-1 text-sm text-slate-500">
                          {book.author || "Yazar belirtilmedi"}
                        </p>

                        <div className="mt-3 flex flex-wrap gap-2">
                          {book.page_count ? (
                            <span className="rounded-full bg-slate-100 px-2.5 py-1 text-xs font-semibold text-slate-600">
                              📄 {book.page_count} sayfa{book.page_count_estimated ? " · Tahmini" : ""}
                            </span>
                          ) : (
                            <span className="rounded-full bg-slate-100 px-2.5 py-1 text-xs font-semibold text-slate-400">
                              Sayfa bilgisi yok
                            </span>
                          )}
                        </div>

                        <div className="mt-4">
                          <BookEditor book={book} classId={classId} />
                        </div>

                        <Link
                          href={`/siniflarim/${classId}/kitaplar/kitaplik/${book.id}`}
                          className="mt-4 inline-flex text-sm font-semibold text-blue-600"
                        >
                          Detay →
                        </Link>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </>
          )}

          {!error && books.length > 0 && (
            <div className="border-t border-slate-200 bg-slate-50 px-6 py-4 text-sm text-slate-500">
              Toplam{" "}
              <strong className="text-slate-700">
                {books.length}
              </strong>{" "}
              kitap •{" "}
              <strong className="text-slate-700">
                {totalPages}
              </strong>{" "}
              kayıtlı sayfa
            </div>
          )}
        </section>

        {/* BİLGİ */}
        <section className="rounded-3xl border border-blue-100 bg-blue-50 p-6">
          <div className="flex gap-4">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-white text-xl shadow-sm">
              💡
            </div>

            <div>
              <h2 className="font-bold text-blue-950">
                Bu kitaplığı neden oluşturuyoruz?
              </h2>

              <p className="mt-2 max-w-4xl text-sm leading-6 text-blue-800">
                Bir kitabı yalnızca bir kez tanımlayacağız.
                Daha sonra öğrencilere kitap eklerken kitap adı,
                yazar ve sayfa sayısını tekrar yazmak yerine bu
                kitaplıktan seçebileceğiz. Aynı kitabı birden
                fazla öğrenciye toplu olarak vermek de mümkün
                olacak.
              </p>
            </div>
          </div>
        </section>
      </div>
    </main>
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