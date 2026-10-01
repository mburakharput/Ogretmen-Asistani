import { getStudentCounts } from "../data/students";
import Link from "next/link";
import { classes, teacher } from "../data/school";


export default async function SiniflarimPage() {
  const { byClass, total } = await getStudentCounts();
  return (
    <main className="min-h-screen bg-slate-50 p-6 md:p-10">
      <div className="mx-auto max-w-7xl">

        <div className="mb-8">
          <Link
            href="/"
            className="mb-5 inline-flex items-center gap-2 text-sm font-semibold text-blue-600 hover:text-blue-800"
          >
            ← Ana Panele Dön
          </Link>

          <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
            <div>
              <p className="text-sm font-medium text-blue-600">
                2026–2027 Eğitim Öğretim Yılı
              </p>

              <h1 className="mt-1 text-3xl font-bold tracking-tight">
                👨‍🎓 Sınıflarım
              </h1>

              <p className="mt-2 text-slate-500">
                Sınıflarını, öğrencilerini ve sınıf işlemlerini buradan yönet.
              </p>
            </div>

            <button className="rounded-xl bg-blue-600 px-5 py-3 text-sm font-semibold text-white shadow-sm hover:bg-blue-700">
              + Sınıf Ekle
            </button>
          </div>
        </div>

        <section className="mb-8 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <SummaryCard
  title="Toplam Sınıf"
  value={String(classes.length)}
  icon="🏫"
/>

<SummaryCard
  title="Toplam Öğrenci"
  value={total === null ? "—" : String(total)}
  icon="👨‍🎓"
/>

<SummaryCard
  title="Rehberlik Sınıfı"
  value={
    classes.find((item) => item.id === teacher.guidanceClassId)?.name ?? "-"
  }
  icon="🧭"
/>

<SummaryCard
  title="Branş"
  value={teacher.branch}
  icon="📚"
/>
        </section>

        <section>
          <div className="mb-4">
            <h2 className="text-xl font-bold">Sınıf Listesi</h2>
            <p className="text-sm text-slate-500">
              Bir sınıfa girerek öğrenci listesini ve araçlarını görüntüle.
            </p>
          </div>

          <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
            {classes.map((item) => (
              <Link
                key={item.id}
                href={`/siniflarim/${item.id}`}
                className="group rounded-2xl border border-slate-200 bg-white p-6 shadow-sm transition hover:-translate-y-1 hover:border-blue-300 hover:shadow-md"
              >
                <div className="flex items-start justify-between">
                  <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-blue-50 text-lg font-bold text-blue-700">
                    {item.name}
                  </div>

                  {item.guidance && (
                    <span className="rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700">
                      Rehberlik
                    </span>
                  )}
                </div>

                <h3 className="mt-6 text-xl font-bold">
                  {item.name} Sınıfı
                </h3>

                <p className="mt-1 text-sm text-slate-500">
                  {byClass[item.id] ?? "—"} öğrenci
                </p>

                <div className="mt-5 border-t border-slate-100 pt-4">
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-slate-500">
                      {item.branch}
                    </span>

                    <span className="font-semibold text-blue-600 transition group-hover:translate-x-1">
                      Aç →
                    </span>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </section>

        <section className="mt-8 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="flex flex-col justify-between gap-5 md:flex-row md:items-center">
            <div>
              <h2 className="font-bold">📥 Öğrenci Listesi Aktarımı</h2>

              <p className="mt-1 text-sm text-slate-500">
                Gerçek öğrenci listelerini daha sonra Excel veya CSV
                dosyasından toplu olarak aktarabileceğiz.
              </p>
            </div>

            <button className="rounded-xl border border-slate-200 px-5 py-3 text-sm font-semibold text-slate-600 hover:bg-slate-50">
              Excel&apos;den Aktar
            </button>
          </div>
        </section>

      </div>
    </main>
  );
}

function SummaryCard({
  title,
  value,
  icon,
}: {
  title: string;
  value: string;
  icon: string;
}) {
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm text-slate-500">{title}</p>
          <p className="mt-1 text-2xl font-bold">{value}</p>
        </div>

        <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-slate-100 text-xl">
          {icon}
        </div>
      </div>
    </div>
  );
}