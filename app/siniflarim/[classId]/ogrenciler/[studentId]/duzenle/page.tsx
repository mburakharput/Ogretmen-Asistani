"use client";
import ReturnLink from "../../../../../components/ReturnLink";


import Link from "next/link";
import { useEffect, useState, type FormEvent } from "react";
import { useParams, useRouter } from "next/navigation";
import { createClient } from "../../../../../../utils/supabase/client";
import { classes } from "../../../../../data/school";
export default function OgrenciDuzenlePage() {
  const { classId, studentId } = useParams<{
    classId: string;
    studentId: string;
  }>();
  const router = useRouter();

  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [studentNo, setStudentNo] = useState("");
  const [selectedClassId, setSelectedClassId] = useState(classId);
  const [bep, setBep] = useState(false);
  const [inclusion, setInclusion] = useState(false);
  const [loading, setLoading] = useState(true);
  const [loaded, setLoaded] = useState(false);
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [error, setError] = useState("");

  const cardUrl = `/siniflarim/${classId}/ogrenciler/${studentId}`;

  useEffect(() => {
    let cancelled = false;

    async function loadStudent() {
      setLoading(true);
      setLoaded(false);
      setError("");

      try {
        const supabase = createClient();
        const { data, error: loadError } = await supabase
          .from("students")
          .select("first_name, last_name, student_no, bep, inclusion")
          .eq("class_id", classId)
          .eq("id", studentId)
          .maybeSingle();

        if (cancelled) return;

        if (loadError) {
          setError("Öğrenci bilgileri yüklenemedi.");
          return;
        }

        if (!data) {
          setError("Öğrenci bulunamadı.");
          return;
        }

        setFirstName(data.first_name ?? "");
        setLastName(data.last_name ?? "");
        setStudentNo(String(data.student_no ?? ""));
        setBep(Boolean(data.bep));
        setInclusion(Boolean(data.inclusion));
        setLoaded(true);
      } catch {
        if (!cancelled) {
          setError("Bağlantı kurulamadı. Sayfayı yenileyerek tekrar dene.");
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    loadStudent();

    return () => {
      cancelled = true;
    };
  }, [classId, studentId]);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (saving || !loaded) return;

    setError("");
    const number = Number(studentNo);

    if (
      !firstName.trim() ||
      !lastName.trim() ||
      !studentNo.trim() ||
      !Number.isSafeInteger(number) ||
      number < 1
    ) {
      setError("Ad, soyad ve geçerli bir öğrenci numarası gir.");
      return;
    }

    setSaving(true);

    try {
      const supabase = createClient();
      const { data: auth, error: authError } =
        await supabase.auth.getUser();

      if (authError || !auth.user) {
        setError("Oturumun açık değil. Önce giriş yap.");
        return;
      }

      const { data, error: updateError } = await supabase
        .from("students")
       .update({
  first_name: firstName.trim(),
  last_name: lastName.trim(),
  student_no: number,
  class_id: selectedClassId,
  bep,
  inclusion,
})
        .eq("class_id", classId)
        .eq("id", studentId)
        .select("id")
        .maybeSingle();

      if (updateError) {
        setError(
          updateError.code === "23505"
            ? "Bu öğrenci numarası zaten kayıtlı."
            : "Değişiklikler kaydedilemedi."
        );
        return;
      }

      if (!data) {
        setError("Kayıt bulunamadı veya düzenleme iznin yok.");
        return;
      }

      router.replace(
  `/siniflarim/${selectedClassId}/ogrenciler/${studentId}`
);
      router.refresh();
    } catch {
      setError("Bağlantı kurulamadı. Lütfen tekrar dene.");
    } finally {
      setSaving(false);
    }
  }
async function handleDelete() {
  if (deleting || saving || !loaded) return;

  const studentName = `${firstName} ${lastName}`.trim();

  const confirmed = window.confirm(
    `${studentName} adlı öğrenciyi silmek istediğine emin misin?\n\nBu işlem geri alınamaz.`
  );

  if (!confirmed) return;

  setDeleting(true);
  setError("");

  try {
    const supabase = createClient();

    const { data: auth, error: authError } =
      await supabase.auth.getUser();

    if (authError || !auth.user) {
      setError("Oturumun açık değil. Önce giriş yap.");
      return;
    }

    const { error: deleteError } = await supabase
      .from("students")
      .delete()
      .eq("class_id", classId)
      .eq("id", studentId);

    if (deleteError) {
      console.error("Öğrenci silme hatası:", deleteError);
      setError(`Öğrenci silinemedi: ${deleteError.message}`);
      return;
    }

    const { data: remainingStudent, error: checkError } = await supabase
      .from("students")
      .select("id")
      .eq("class_id", classId)
      .eq("id", studentId)
      .maybeSingle();

    if (checkError) {
      console.error("Silme kontrolü hatası:", checkError);
      setError("Silme işlemi kontrol edilemedi. Lütfen tekrar dene.");
      return;
    }

    if (remainingStudent) {
      setError("Öğrenci silinemedi. Silme yetkisi engelleniyor olabilir.");
      return;
    }

    router.replace(`/siniflarim/${classId}`);
    router.refresh();
  } catch {
    setError("Bağlantı kurulamadı. Lütfen tekrar dene.");
  } finally {
    setDeleting(false);
  }
}
  const inputClass =
    "w-full rounded-xl border border-slate-300 px-4 py-3 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100";

  return (
    <main className="min-h-screen bg-slate-50 p-6 md:p-10">
      <div className="mx-auto max-w-2xl">
        <ReturnLink
          fallbackHref={cardUrl}
          className="mb-6 inline-block text-sm font-semibold text-blue-600"
        >
          ← Öğrenci kartına dön
        </ReturnLink>

        <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm md:p-8 ui-page-header">
          <h1 className="text-2xl font-bold">Öğrenciyi Düzenle</h1>
          <p className="mt-2 text-sm text-slate-500">
            Öğrenci bilgilerini güncelle.
          </p>

          {loading && (
            <p className="mt-6 text-sm text-slate-500">
              Bilgiler yükleniyor…
            </p>
          )}

          {error && (
            <div
              role="alert"
              className="mt-5 rounded-xl bg-red-50 p-4 text-sm text-red-700"
            >
              <p>{error}</p>
              <Link
                href="/giris"
                className="mt-2 inline-block font-semibold underline"
              >
                Giriş ekranını aç
              </Link>
            </div>
          )}

          {!loading && loaded && (
            <form onSubmit={handleSubmit} className="mt-6 space-y-5">
              <div>
                <label
                  htmlFor="firstName"
                  className="mb-2 block text-sm font-semibold"
                >
                  Ad
                </label>
                <input
                  id="firstName"
                  required
                  value={firstName}
                  onChange={(event) => setFirstName(event.target.value)}
                  className={inputClass}
                />
              </div>

              <div>
                <label
                  htmlFor="lastName"
                  className="mb-2 block text-sm font-semibold"
                >
                  Soyad
                </label>
                <input
                  id="lastName"
                  required
                  value={lastName}
                  onChange={(event) => setLastName(event.target.value)}
                  className={inputClass}
                />
              </div>

              <div>
                <label
                  htmlFor="studentNo"
                  className="mb-2 block text-sm font-semibold"
                >
                  Öğrenci Numarası
                </label>
                <input
                  id="studentNo"
                  type="number"
                  min="1"
                  step="1"
                  required
                  value={studentNo}
                  onChange={(event) => setStudentNo(event.target.value)}
                  className={inputClass}
                />
              </div>
<div>
  <label
    htmlFor="classId"
    className="mb-2 block text-sm font-semibold"
  >
    Sınıf
  </label>

  <select
    id="classId"
    value={selectedClassId}
    onChange={(event) => setSelectedClassId(event.target.value)}
    className={inputClass}
  >
    {classes.map((schoolClass) => (
      <option key={schoolClass.id} value={schoolClass.id}>
        {schoolClass.name}
      </option>
    ))}
  </select>
</div>
              <div className="flex flex-wrap gap-6">
                <label className="flex items-center gap-2 text-sm font-medium">
                  <input
                    type="checkbox"
                    checked={bep}
                    onChange={(event) => setBep(event.target.checked)}
                    className="h-4 w-4 accent-blue-600"
                  />
                  BEP
                </label>

                <label className="flex items-center gap-2 text-sm font-medium">
                  <input
                    type="checkbox"
                    checked={inclusion}
                    onChange={(event) => setInclusion(event.target.checked)}
                    className="h-4 w-4 accent-blue-600"
                  />
                  Kaynaştırma
                </label>
              </div>

              <button
                type="submit"
                disabled={saving}
                className="rounded-xl bg-blue-600 px-5 py-3 font-semibold text-white hover:bg-blue-700 disabled:opacity-60"
              >
                {saving ? "Kaydediliyor…" : "Değişiklikleri Kaydet"}
              </button>
              <div className="border-t border-slate-200 pt-5">
  <p className="mb-3 text-sm text-slate-500">
    Bu öğrenciyi sınıftan kalıcı olarak silebilirsin.
  </p>

  <button
    type="button"
    onClick={handleDelete}
    disabled={deleting || saving}
    className="rounded-xl border border-red-200 bg-red-50 px-5 py-3 font-semibold text-red-700 transition hover:bg-red-100 disabled:cursor-not-allowed disabled:opacity-60"
  >
    {deleting ? "Öğrenci Siliniyor…" : "🗑️ Öğrenciyi Sil"}
  </button>
</div>
            </form>
          )}
        </section>
      </div>
    </main>
  );
}