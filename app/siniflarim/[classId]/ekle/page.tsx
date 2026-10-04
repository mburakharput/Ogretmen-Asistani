"use client";
import ReturnLink from "../../../components/ReturnLink";


import Link from "next/link";
import { useState, type FormEvent } from "react";
import { useParams, useRouter } from "next/navigation";
import { getClassById } from "../../../data/school";
import { createClient } from "../../../../utils/supabase/client";

export default function OgrenciEklePage() {
  const { classId } = useParams<{ classId: string }>();
  const router = useRouter();
  const currentClass = getClassById(classId);

  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [studentNo, setStudentNo] = useState("");
  const [bep, setBep] = useState(false);
  const [inclusion, setInclusion] = useState(false);
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (saving) return;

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

      const { error: insertError } = await supabase
        .from("students")
        .insert({
          first_name: firstName.trim(),
          last_name: lastName.trim(),
          student_no: number,
          class_id: classId,
          bep,
          inclusion,
        });

      if (insertError) {
        setError(
          insertError.code === "23505"
            ? "Bu öğrenci numarası zaten kayıtlı."
            : "Öğrenci kaydedilemedi. Hesap izinlerini ve bilgileri kontrol et."
        );
        return;
      }

      router.replace(`/siniflarim/${classId}`);
      router.refresh();
    } catch {
      setError("Bağlantı kurulamadı. Lütfen tekrar dene.");
    } finally {
      setSaving(false);
    }
  }

  if (!currentClass) {
    return (
      <main className="min-h-screen bg-slate-50 p-6">
        <h1 className="text-xl font-bold">Sınıf bulunamadı</h1>
        <ReturnLink
          fallbackHref="/siniflarim"
          className="mt-4 inline-block text-blue-600"
        >
          ← Sınıflarıma dön
        </ReturnLink>
      </main>
    );
  }

  const inputClass =
    "w-full rounded-xl border border-slate-300 px-4 py-3 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100";

  return (
    <main className="min-h-screen bg-slate-50 p-6 md:p-10">
      <div className="mx-auto max-w-2xl">
        <ReturnLink
          fallbackHref={`/siniflarim/${classId}`}
          className="mb-6 inline-block text-sm font-semibold text-blue-600"
        >
          ← {currentClass.name} sınıfına dön
        </ReturnLink>

        <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm md:p-8 ui-page-header">
          <h1 className="text-2xl font-bold">Öğrenci Ekle</h1>
          <p className="mt-2 text-sm text-slate-500">
            Öğrenci {currentClass.name} sınıfına kaydedilecek.
          </p>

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

            {error && (
              <div
                role="alert"
                className="rounded-xl bg-red-50 p-4 text-sm text-red-700"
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

            <button
              type="submit"
              disabled={saving}
              className="rounded-xl bg-blue-600 px-5 py-3 font-semibold text-white hover:bg-blue-700 disabled:opacity-60"
            >
              {saving ? "Kaydediliyor…" : "Öğrenciyi Kaydet"}
            </button>
          </form>
        </section>
      </div>
    </main>
  );
}