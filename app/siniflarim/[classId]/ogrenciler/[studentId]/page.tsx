import Link from "next/link";
import { notFound } from "next/navigation";
import { getClassById } from "../../../../data/school";
import { createClient } from "../../../../../utils/supabase/server";

type StudentPageProps = {
  params: Promise<{
    classId: string;
    studentId: string;
  }>;
};

export default async function StudentPage({
  params,
}: StudentPageProps) {
  const { classId, studentId } = await params;

  const currentClass = getClassById(classId);
  if (!currentClass) notFound();
  const supabase = await createClient();
  const { data: student, error } = await supabase.from("students")
    .select("id, first_name, last_name, student_no, class_id, bep, inclusion")
    .eq("class_id", classId).eq("id", studentId).maybeSingle();
  if (error) {
    return (
      <main className="min-h-screen bg-slate-50 p-6 md:p-10">
        <Link href={`/siniflarim/${classId}`} className="font-semibold text-blue-600">← Sınıfa dön</Link>
        <p role="alert" className="mt-6 text-red-600">Öğrenci bilgileri yüklenemedi. Lütfen tekrar deneyin.</p>
      </main>
    );
  }
  if (!student) notFound();

  const fullName = `${student.first_name} ${student.last_name}`;

  return (
    <main className="min-h-screen bg-slate-50">
      <div className="mx-auto max-w-7xl space-y-6 p-5 md:p-8">

        {/* GERİ DÖN */}
        <Link
          href={`/siniflarim/${classId}`}
          className="text-sm font-semibold text-blue-600 hover:text-blue-700"
        >
          ← {currentClass.name} sınıfına dön
        </Link>

        {/* ÖĞRENCİ ÜST BİLGİ */}
        <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="flex flex-col gap-5 md:flex-row md:items-center md:justify-between">

            <div className="flex items-center gap-4">
              <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-blue-50 text-3xl">
                👨‍🎓
              </div>

              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <h1 className="text-2xl font-bold text-slate-900">
                    {fullName}
                  </h1>

                  {student.inclusion && (
                    <span className="rounded-full bg-amber-100 px-3 py-1 text-xs font-semibold text-amber-700">
                      Kaynaştırma
                    </span>
                  )}

                  {student.bep && (
                    <span className="rounded-full bg-purple-100 px-3 py-1 text-xs font-semibold text-purple-700">
                      BEP
                    </span>
                  )}
                </div>

                <p className="mt-1 text-sm text-slate-500">
                  Öğrenci No: {student.student_no} • {currentClass.name} •{" "}
                  {currentClass.branch}
                </p>
              </div>
            </div>

            <Link
  href={`/siniflarim/${classId}/ogrenciler/${studentId}/duzenle`}
  className="rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-blue-700"
>
  Öğrenciyi Düzenle
</Link>
          </div>
        </section>

        {/* HIZLI ÖZET */}
        <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <SummaryCard
            icon="📝"
            title="Sınav Ortalaması"
            value="—"
            detail="Henüz sınav verisi yok"
          />

          <SummaryCard
            icon="📚"
            title="Okunan Kitap"
            value="0"
            detail="Kitap kaydı bulunmuyor"
          />

          <SummaryCard
            icon="✅"
            title="Ödev Durumu"
            value="—"
            detail="Henüz takip başlamadı"
          />

          <SummaryCard
            icon="🎭"
            title="Etkinlik"
            value="0"
            detail="Kayıtlı etkinlik yok"
          />
        </section>

        {/* ÖĞRENCİ MODÜLLERİ */}
        <section>
          <div className="mb-4">
            <h2 className="text-xl font-bold text-slate-900">
              Öğrenci Dosyası
            </h2>

            <p className="mt-1 text-sm text-slate-500">
              Öğrenciyle ilgili akademik ve rehberlik kayıtlarını tek
              merkezden yönet.
            </p>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <ModuleCard
              icon="📊"
              title="Başarı & Kazanım"
              detail="Soru, kazanım ve sınav başarı analizi"
            />

            <ModuleCard
              icon="📝"
              title="Sınavlar"
              detail="Yazılı sınav sonuçları ve geçmişi"
            />

            <ModuleCard
              icon="🎧"
              title="Dinleme & Konuşma"
              detail="Dinleme ve konuşma sınavları"
            />

            <ModuleCard
              icon="📚"
              title="Kitap & Okuma"
              detail="Okunan kitaplar ve okuma takibi"
            />

            <ModuleCard
              icon="✅"
              title="Ödev Takibi"
              detail="Ödev kontrol ve teslim geçmişi"
            />

            <ModuleCard
              icon="🧭"
              title="Rehberlik"
              detail="Öğrenciyle ilgili rehberlik kayıtları"
            />

            <ModuleCard
              icon="👨‍👩‍👦"
              title="Veli Görüşmeleri"
              detail="Veli görüşme kayıtları ve notları"
            />

            <ModuleCard
              icon="🎭"
              title="Sosyal Etkinlikler"
              detail="Görevler, faaliyetler ve katılım"
            />

            <ModuleCard
              icon="💬"
              title="Karne Görüşü"
              detail="Dönem sonu öğretmen görüşü"
            />

            {(student.bep || student.inclusion) && (
              <ModuleCard
                icon="🧩"
                title="BEP"
                detail="Bireyselleştirilmiş eğitim planı"
              />
            )}

            <ModuleCard
              icon="🧩"
              title="E-Okul"
              detail="Öğrenciyle ilgili e-Okul işlemleri"
            />
          </div>
        </section>

        {/* GELİŞİM ALANI */}
        <section className="rounded-2xl border border-dashed border-slate-300 bg-white p-6">
          <h2 className="font-bold text-slate-900">
            📈 Öğrenci Gelişim Özeti
          </h2>

          <p className="mt-2 text-sm leading-6 text-slate-500">
            Sınav, kazanım, ödev, okuma ve diğer öğrenci verileri
            biriktikçe burada öğrencinin zaman içindeki gelişimini
            göstereceğiz.
          </p>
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
  value: string;
  detail: string;
}) {
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="text-2xl">{icon}</div>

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

function ModuleCard({
  icon,
  title,
  detail,
}: {
  icon: string;
  title: string;
  detail: string;
}) {
  return (
    <button className="rounded-2xl border border-slate-200 bg-white p-5 text-left shadow-sm transition hover:-translate-y-0.5 hover:border-blue-300 hover:shadow-md">
      <div className="text-2xl">{icon}</div>

      <h3 className="mt-4 font-bold text-slate-900">
        {title}
      </h3>

      <p className="mt-1 text-sm leading-5 text-slate-500">
        {detail}
      </p>
    </button>
  );
}