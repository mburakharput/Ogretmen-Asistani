import SavedExamResults from "../../../../sinavlar/SavedExamResults";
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

  if (!currentClass) {
    notFound();
  }

  const supabase = await createClient();

  const { data: student, error } = await supabase
    .from("students")
    .select(
      "id, first_name, last_name, student_no, class_id, bep, inclusion"
    )
    .eq("class_id", classId)
    .eq("id", studentId)
    .maybeSingle();

  if (error) {
    return (
      <main className="min-h-screen bg-slate-50 p-6 md:p-10">
        <Link
          href={`/siniflarim/${classId}`}
          className="font-semibold text-blue-600 hover:text-blue-700"
        >
          ← Sınıfa dön
        </Link>

        <div
          role="alert"
          className="mt-6 rounded-2xl border border-red-200 bg-red-50 p-5 text-sm font-medium text-red-700"
        >
          Öğrenci bilgileri yüklenemedi. Lütfen tekrar deneyin.
        </div>
      </main>
    );
  }

  if (!student) {
    notFound();
  }

  const { count: completedBookCount } = await supabase
    .from("student_books")
    .select("id", {
      count: "exact",
      head: true,
    })
    .eq("student_id", student.id)
    .eq("class_id", classId)
    .eq("status", "completed");

  const fullName = `${student.first_name} ${student.last_name}`;

  const initials =
    `${student.first_name?.charAt(0) ?? ""}${
      student.last_name?.charAt(0) ?? ""
    }`.toLocaleUpperCase("tr-TR");

  return (
    <main className="min-h-screen bg-slate-50">
      <div className="mx-auto max-w-7xl space-y-7 p-5 md:p-8">
        {/* ÜST NAVİGASYON */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <Link
            href={`/siniflarim/${classId}`}
            className="text-sm font-semibold text-blue-600 transition hover:text-blue-700"
          >
            ← {currentClass.name} sınıfına dön
          </Link>

          <span className="text-xs font-medium text-slate-400">
            Öğrenci Kartı
          </span>
        </div>

        {/* ÖĞRENCİ ÜST BİLGİ */}
        <section className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm">
          <div className="border-b border-slate-100 bg-gradient-to-r from-blue-50 via-white to-white p-6 md:p-7">
            <div className="flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
              <div className="flex min-w-0 items-center gap-4">
                <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-blue-600 text-xl font-bold text-white shadow-sm">
                  {initials || "Ö"}
                </div>

                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <h1 className="text-2xl font-bold text-slate-900 md:text-3xl">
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

                  <p className="mt-2 text-sm text-slate-500">
                    {currentClass.name} • {currentClass.branch}
                  </p>
                </div>
              </div>

              <Link
                href={`/siniflarim/${classId}/ogrenciler/${studentId}/duzenle`}
                className="inline-flex items-center justify-center rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-700"
              >
                ✏️ Öğrenciyi Düzenle
              </Link>
            </div>
          </div>

          <div className="grid divide-y divide-slate-100 sm:grid-cols-2 sm:divide-x sm:divide-y-0 lg:grid-cols-4">
            <StudentInfo
              label="Öğrenci No"
              value={String(student.student_no)}
            />

            <StudentInfo
              label="Sınıf"
              value={currentClass.name}
            />

            <StudentInfo
              label="Ders"
              value={currentClass.branch}
            />

            <StudentInfo
              label="Eğitim Durumu"
              value={
                student.bep
                  ? "BEP"
                  : student.inclusion
                    ? "Kaynaştırma"
                    : "Standart"
              }
            />
          </div>
        </section>

        {/* HIZLI ÖZET */}
        <section>
          <div className="mb-4">
            <h2 className="text-lg font-bold text-slate-900">
              Hızlı Özet
            </h2>

            <p className="mt-1 text-sm text-slate-500">
              Öğrencinin güncel durumuna tek bakışta ulaş.
            </p>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <SavedExamResults classId={classId} studentId={studentId} summary/>

            <SummaryCard
              icon="📚"
              title="Okunan Kitap"
              value={String(completedBookCount ?? 0)}
              detail={
                (completedBookCount ?? 0) > 0
                  ? "Tamamlanan kitap"
                  : "Henüz tamamlanan kitap yok"
              }
              active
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
          </div>
        </section>

        <SavedExamResults classId={classId} studentId={studentId}/>
        {/* AKADEMİK */}
        <ModuleSection
          title="Akademik"
          description="Öğrencinin ders başarısı, sınavları ve akademik gelişimi."
        >
          <ModuleCard
            icon="📊"
            title="Başarı & Kazanım"
            detail="Soru, kazanım ve sınav başarı analizi"
          />

          <ModuleCard
            icon="📝"
            title="Sınavlar"
            detail="Yazılı sınav sonuçları ve sınav geçmişi"
          />

          <ModuleCard
            icon="🎧"
            title="Dinleme & Konuşma"
            detail="Dinleme ve konuşma sınavları"
          />

          <ModuleCard
            icon="✅"
            title="Ödev Takibi"
            detail="Ödev kontrolü ve teslim geçmişi"
          />
        </ModuleSection>

        {/* OKUMA & GELİŞİM */}
        <ModuleSection
          title="Okuma & Gelişim"
          description="Okuma alışkanlığı ve öğrencinin zaman içindeki gelişimi."
        >
          <ActiveModuleCard
            href={`/siniflarim/${classId}/ogrenciler/${studentId}/kitaplar`}
            icon="📚"
            title="Kitap & Okuma"
            detail="Okunan kitaplar, sayfa sayıları ve okuma takibi"
          />

          <ModuleCard
            icon="📈"
            title="Gelişim Geçmişi"
            detail="Öğrencinin dönem içindeki gelişim özeti"
          />

          <ModuleCard
            icon="💬"
            title="Karne Görüşü"
            detail="Dönem sonu öğretmen görüşleri"
          />
        </ModuleSection>

        {/* REHBERLİK */}
        <ModuleSection
          title="Rehberlik & İletişim"
          description="Öğrenci, veli ve rehberlik süreçlerine ait kayıtlar."
        >
          <ModuleCard
            icon="🧭"
            title="Rehberlik"
            detail="Öğrenciyle ilgili rehberlik kayıtları ve notları"
          />

          <ModuleCard
            icon="👨‍👩‍👦"
            title="Veli Görüşmeleri"
            detail="Veli görüşme tarihleri ve görüşme notları"
          />

          <ModuleCard
            icon="🎭"
            title="Sosyal Etkinlikler"
            detail="Görevler, faaliyetler ve öğrenci katılımı"
          />

          {(student.bep || student.inclusion) && (
            <ModuleCard
              icon="🧩"
              title="BEP"
              detail="Bireyselleştirilmiş eğitim planı ve takip kayıtları"
            />
          )}
        </ModuleSection>

        {/* ARAÇLAR */}
        <ModuleSection
          title="Araçlar"
          description="Öğrenciyle ilgili yardımcı öğretmen araçları."
        >
          <ModuleCard
            icon="🏫"
            title="E-Okul"
            detail="Öğrenciyle ilgili e-Okul yardımcı işlemleri"
          />

          <ModuleCard
            icon="📄"
            title="Belgeler"
            detail="Öğrenci için oluşturulan belge ve raporlar"
          />

          <ModuleCard
            icon="🗒️"
            title="Öğretmen Notları"
            detail="Öğrenci hakkında kişisel öğretmen notları"
          />
        </ModuleSection>

        {/* GELİŞİM ÖZETİ */}
        <section className="rounded-3xl border border-dashed border-slate-300 bg-white p-6 md:p-7">
          <div className="flex gap-4">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-slate-100 text-2xl">
              📈
            </div>

            <div>
              <h2 className="font-bold text-slate-900">
                Öğrenci Gelişim Özeti
              </h2>

              <p className="mt-2 max-w-3xl text-sm leading-6 text-slate-500">
                Sınav, kazanım, ödev, okuma, etkinlik ve rehberlik
                verileri biriktikçe öğrencinin zaman içindeki gelişimini
                burada özetleyeceğiz.
              </p>

              <p className="mt-3 text-xs font-semibold text-slate-400">
                Veri toplandıkça otomatik olarak oluşturulacak.
              </p>
            </div>
          </div>
        </section>
      </div>
    </main>
  );
}

function StudentInfo({
  label,
  value,
}: {
  label: string;
  value: string;
}) {
  return (
    <div className="p-5">
      <p className="text-xs font-semibold uppercase tracking-wide text-slate-400">
        {label}
      </p>

      <p className="mt-1 font-bold text-slate-800">
        {value}
      </p>
    </div>
  );
}

function SummaryCard({
  icon,
  title,
  value,
  detail,
  active = false,
}: {
  icon: string;
  title: string;
  value: string;
  detail: string;
  active?: boolean;
}) {
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="flex items-start justify-between gap-3">
        <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-slate-50 text-2xl">
          {icon}
        </div>

        <span
          className={`rounded-full px-2.5 py-1 text-[11px] font-semibold ${
            active
              ? "bg-emerald-100 text-emerald-700"
              : "bg-slate-100 text-slate-500"
          }`}
        >
          {active ? "Aktif" : "Yakında"}
        </span>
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

function ModuleSection({
  title,
  description,
  children,
}: {
  title: string;
  description: string;
  children: React.ReactNode;
}) {
  return (
    <section>
      <div className="mb-4">
        <h2 className="text-xl font-bold text-slate-900">
          {title}
        </h2>

        <p className="mt-1 text-sm text-slate-500">
          {description}
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {children}
      </div>
    </section>
  );
}

function ActiveModuleCard({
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
      className="group rounded-2xl border border-blue-200 bg-white p-5 shadow-sm transition hover:-translate-y-0.5 hover:border-blue-400 hover:shadow-md"
    >
      <div className="flex items-start justify-between gap-3">
        <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-50 text-2xl">
          {icon}
        </div>

        <span className="rounded-full bg-emerald-100 px-2.5 py-1 text-[11px] font-semibold text-emerald-700">
          Aktif
        </span>
      </div>

      <h3 className="mt-4 font-bold text-slate-900">
        {title}
      </h3>

      <p className="mt-1 text-sm leading-5 text-slate-500">
        {detail}
      </p>

      <p className="mt-4 text-sm font-semibold text-blue-600">
        Aç →
      </p>
    </Link>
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
    <div className="group rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:border-blue-200 hover:shadow-md">
      <div className="flex items-start justify-between gap-3">
        <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-slate-50 text-2xl transition group-hover:bg-blue-50">
          {icon}
        </div>

        <span className="rounded-full bg-slate-100 px-2.5 py-1 text-[11px] font-semibold text-slate-500">
          Yakında
        </span>
      </div>

      <h3 className="mt-4 font-bold text-slate-900">
        {title}
      </h3>

      <p className="mt-1 text-sm leading-5 text-slate-500">
        {detail}
      </p>
    </div>
  );
}