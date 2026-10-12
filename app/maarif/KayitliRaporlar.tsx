"use client";
import { useCallback, useEffect, useMemo, useState } from "react";
import OriginLink from "../components/OriginLink";
import usePreparationPreference from "../sinavlar/usePreparationPreference";
import { validToolArchive, type ToolArchive } from "../evraklar/araclar/tool-model";
import {
  buildMaarifList,
  reportKey,
  reportMonths,
  validReport,
  type MaarifListItem,
  type SavedReport,
} from "./maarif-list";

export default function KayitliRaporlar() {
  const [legacyReports, setLegacyReports] = useState<SavedReport[]>([]);
  const [legacyLoading, setLegacyLoading] = useState(true);
  const [legacyError, setLegacyError] = useState("");

  const newArchivePref = usePreparationPreference<ToolArchive>("teacher-tool-v1:maarif-aylik");

  const loadLegacy = useCallback(() => {
    const controller = new AbortController();
    let active = true;
    const timeout = window.setTimeout(() => controller.abort(), 35000);

    void Promise.allSettled(
      reportMonths.map(async (_, month) => {
        const response = await fetch("/api/hesap-ayar?key=" + encodeURIComponent(reportKey(month)), {
          cache: "no-store",
          signal: controller.signal,
        });
        const data = await response.json();
        if (!response.ok) throw Error(data.error || "Kayıtlar açılamadı.");
        if (data.payload === null) return null;
        if (!validReport(data.payload) || data.payload.month !== month) throw Error("Bir kaydın biçimi okunamadı.");
        return data.payload;
      })
    ).then((results) => {
      window.clearTimeout(timeout);
      if (!active) return;
      setLegacyReports(results.flatMap((r) => (r.status === "fulfilled" && r.value ? [r.value] : [])));
      const failed = results.find((r) => r.status === "rejected");
      if (failed?.status === "rejected") {
        setLegacyError(failed.reason instanceof Error ? failed.reason.message : "Bazı kayıtlar açılamadı.");
      } else {
        setLegacyError("");
      }
      setLegacyLoading(false);
    });

    return () => {
      active = false;
      window.clearTimeout(timeout);
      controller.abort();
    };
  }, []);

  useEffect(() => {
    let cleanup = () => {};
    const refresh = () => {
      cleanup();
      cleanup = loadLegacy();
    };
    refresh();
    window.addEventListener("focus", refresh);
    return () => {
      cleanup();
      window.removeEventListener("focus", refresh);
    };
  }, [loadLegacy]);

  const newArchiveInvalid =
    newArchivePref.ready &&
    newArchivePref.value !== null &&
    !validToolArchive(newArchivePref.value, "maarif-aylik");

  const validArchive =
    validToolArchive(newArchivePref.value, "maarif-aylik") ? newArchivePref.value : null;

  const items: MaarifListItem[] = useMemo(() => {
    return buildMaarifList({
      legacyReports,
      toolArchive: validArchive,
    });
  }, [legacyReports, validArchive]);

  const loading = legacyLoading || !newArchivePref.ready;
  const error =
    legacyError ||
    (newArchiveInvalid ? "Otomatik rapor kayıtları bu sürümde okunamadı." : "") ||
    newArchivePref.message;

  if (loading) return <section className="ui-panel">Kayıtlı raporlar yükleniyor…</section>;

  return (
    <>
      {error && <p role="alert" className="ui-panel text-red-700">{error} Sayfayı yenileyerek tekrar deneyin.</p>}
      {!items.length && !error && (
        <section className="ui-panel space-y-3">
          <p>Henüz kayıtlı Maarif aylık raporu bulunmuyor.</p>
          <OriginLink href="/maarif/rapor-hazirla" className="ui-button ui-button-primary inline-block">
            Yeni rapor hazırla →
          </OriginLink>
        </section>
      )}
      {items.length > 0 && (
        <p className="text-sm text-slate-600">
          Kaydettiğin tüm aylık Maarif raporları (otomatik hazırlanan güncel raporlar ve önceki dönem kayıtları) aşağıda listelenir.
        </p>
      )}
      <div className="grid gap-4 sm:grid-cols-2">
        {items.map((item) => (
          <OriginLink
            key={item.id}
            href={item.href}
            className="ui-panel block hover:shadow-md transition"
          >
            <div className="flex items-start justify-between gap-2">
              <h2 className="font-semibold text-slate-900">{item.title}</h2>
              <span
                className={`shrink-0 text-xs font-medium px-2 py-0.5 rounded ${
                  item.type === "new"
                    ? "bg-indigo-100 text-indigo-800"
                    : "bg-slate-100 text-slate-700"
                }`}
              >
                {item.badge}
              </span>
            </div>
            <div className="mt-3 grid grid-cols-2 gap-2 text-sm text-slate-600 sm:grid-cols-3">
              <div>
                <span className="block text-xs text-slate-400 font-medium">Sınıf</span>
                <span className="font-medium text-slate-700">{item.grade}</span>
              </div>
              <div>
                <span className="block text-xs text-slate-400 font-medium">Eğitim Yılı</span>
                <span className="font-medium text-slate-700">{item.academicYear}</span>
              </div>
              <div>
                <span className="block text-xs text-slate-400 font-medium">Ay</span>
                <span className="font-medium text-slate-700">{item.month}</span>
              </div>
            </div>
            <p className="mt-3 text-xs text-slate-500">Son kayıt: {item.formattedUpdatedAt}</p>
            <p className="mt-3 font-semibold text-sm text-indigo-700">
              {item.type === "legacy"
                ? "Önceki düzenleyicide aç, düzenle veya yazdır →"
                : "Yeni düzenleyicide aç, düzenle veya yazdır →"}
            </p>
          </OriginLink>
        ))}
      </div>
    </>
  );
}
