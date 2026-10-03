"use client";

import {useAccountProfile} from "../components/AccountProfile";
import Link from "next/link";
import {
  useCallback,
  useEffect,
  useRef,
  useState,
} from "react";
import {
  classes,
  school,
  teacher,
  type SchoolClass,
} from "../data/school";
import { createClient } from "../../utils/supabase/client";

export default function SiniflarimPage() {
  const profile=useAccountProfile();
  const [counts, setCounts] = useState<
    Record<string, number | null>
  >({});

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const active = useRef<AbortController | null>(null);

  const guidance = classes.find(
    (item) => item.id === teacher.guidanceClassId
  );

  const lessons = classes.filter(
    (item) => item.id !== teacher.guidanceClassId
  );

  const reload = useCallback(async () => {
    active.current?.abort();

    const controller = new AbortController();
    active.current = controller;

    setLoading(true);
    setError("");

    const timeout = setTimeout(
      () => controller.abort(),
      15000
    );

    try {
      const supabase = createClient();

      const results = await Promise.all(
        classes.map(async (item) => {
          const { count, error } = await supabase
            .from("students")
            .select("id", {
              count: "exact",
              head: true,
            })
            .eq("class_id", item.id)
            .abortSignal(controller.signal);

          return {
            id: item.id,
            count: error ? null : count ?? 0,
            error: error?.message,
          };
        })
      );

      if (active.current !== controller) return;

      setCounts(
        Object.fromEntries(
          results.map((item) => [
            item.id,
            item.count,
          ])
        )
      );

      const failed = results.find(
        (item) => item.error
      );

      if (failed) {
        setError(
          controller.signal.aborted
            ? "Öğrenci bağlantısı 15 saniyede tamamlanamadı."
            : `Öğrenci sayıları yüklenemedi: ${failed.error}`
        );
      }
    } catch (cause) {
      if (active.current === controller) {
        setError(
          cause instanceof Error
            ? cause.message
            : "Bağlantı kurulamadı."
        );
      }
    } finally {
      clearTimeout(timeout);

      if (active.current === controller) {
        setLoading(false);
      }
    }
  }, []);

  useEffect(() => {
    void reload();

    return () => {
      active.current?.abort();
      active.current = null;
    };
  }, [reload]);

  const total = classes.every(
    (item) => typeof counts[item.id] === "number"
  )
    ? classes.reduce(
        (sum, item) => sum + (counts[item.id] ?? 0),
        0
      )
    : null;

  function card(
    item: SchoolClass,
    isGuidance: boolean
  ) {
    return (
      <Link
        key={item.id}
        href={`/siniflarim/${item.id}`}
        className={`group rounded-2xl border bg-white p-6 shadow-sm transition hover:-translate-y-1 hover:shadow-md ${
          isGuidance
            ? "border-emerald-300"
            : "border-slate-200"
        }`}
      >
        <div className="flex items-center justify-between">
          <span
            className={`rounded-xl px-4 py-3 text-xl font-bold ${
              isGuidance
                ? "bg-emerald-50 text-emerald-800"
                : "bg-blue-50 text-blue-700"
            }`}
          >
            {item.name}
          </span>

          <span className="text-sm text-slate-500">
            {isGuidance
              ? "🧭 Rehberlik"
              : item.branch}
          </span>
        </div>

        <h3 className="mt-5 text-xl font-bold">
          {item.name} Sınıfı
        </h3>

        <p className="mt-2 text-sm text-slate-500">
          {loading
            ? "Öğrenci sayısı yükleniyor…"
            : typeof counts[item.id] === "number"
              ? `${counts[item.id]} öğrenci`
              : "Öğrenci sayısı alınamadı"}
        </p>

        <div className="mt-4 flex items-center justify-between border-t pt-4">
          <span className="text-sm text-slate-500">
            {isGuidance
              ? "Sınıf yönetimi ve ders işlemleri"
              : "Öğrenciler ve ders işlemleri"}
          </span>

          <span className="font-semibold text-blue-600">
            Aç →
          </span>
        </div>
      </Link>
    );
  }

  return (
    <main className="min-h-screen bg-slate-50 p-6 md:p-10">
      <div className="mx-auto max-w-7xl">
        <Link
          href="/"
          className="mb-5 inline-block font-semibold text-blue-600"
        >
          ← Ana Panele Dön
        </Link>

        <header className="mb-6 rounded-3xl bg-gradient-to-r from-blue-700 to-indigo-800 p-7 text-white">
          <p className="text-sm">
            {profile.academicYear} Eğitim Öğretim Yılı
          </p>

          <h1 className="mt-2 text-3xl font-bold">
            👨‍🎓 Sınıflarım
          </h1>

          <p className="mt-3">
            Rehberlik sınıfını ve dersine girdiğin
            sınıfları buradan yönet.
          </p>
        </header>

        <div className="mb-6 flex flex-wrap items-center justify-between gap-3 rounded-xl border bg-white p-4">
          <p role={error ? "alert" : "status"}>
            {error ||
              (loading
                ? "Öğrenci sayıları yükleniyor…"
                : `Toplam ${classes.length} sınıf · ${
                    total ?? "—"
                  } öğrenci · ${profile.branch}`)}
          </p>

          <button
            type="button"
            disabled={loading}
            onClick={() => void reload()}
            className="rounded-xl bg-blue-600 px-4 py-2 font-semibold text-white disabled:opacity-40"
          >
            {loading
              ? "Yükleniyor…"
              : "🔄 Sayıları yenile"}
          </button>
        </div>

        <section className="mb-8">
          <h2 className="mb-2 text-xl font-bold text-emerald-900">
            🧭 Rehberlik sınıfım
          </h2>

          <p className="mb-4 text-sm text-slate-500">
            Rehberlik, sınıf yönetimi ve ders işlemleri.
          </p>

          <div className="grid gap-5 md:grid-cols-2">
            {guidance ? (
              card(guidance, true)
            ) : (
              <p>Rehberlik sınıfı tanımlanmamış.</p>
            )}
          </div>
        </section>

        <section>
          <h2 className="mb-2 text-xl font-bold">
            📚 Dersine girdiğim sınıflar
          </h2>

          <p className="mb-4 text-sm text-slate-500">
            Rehberlik sınıfın yukarıda ayrıca gösteriliyor.
          </p>

          <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
            {lessons.map((item) => card(item, false))}
          </div>
        </section>
      </div>
    </main>
  );
}