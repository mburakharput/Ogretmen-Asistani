"use client";

import { useState } from "react";
import SectionMenu from "../../components/SectionMenu";
import { clubThemes, officialClubs, type ClubThemeId } from "../../data/social-activities";

type FilterKey = "mandatory" | "all" | ClubThemeId;

export default function ClubCatalog({ reports = false }: { reports?: boolean }) {
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<FilterKey>("mandatory");
  const normalized = query.trim().toLocaleLowerCase("tr-TR");
  const mandatoryCount = officialClubs.filter((c) => c.mandatory).length;

  const rows = officialClubs.filter((club) => {
    const matchesSearch =
      !normalized || club.title.toLocaleLowerCase("tr-TR").includes(normalized);
    if (!matchesSearch) return false;
    if (normalized) return true;
    if (filter === "all") return true;
    if (filter === "mandatory") return club.mandatory;
    return club.theme === filter;
  });

  const themeById = new Map(clubThemes.map((t) => [t.id, t]));

  return (
    <div className="space-y-4">
      <section className="ui-panel space-y-3">
        <div className="ui-menu-tabs" role="tablist" aria-label="Maarif kulüp temaları">
          <button
            type="button"
            role="tab"
            aria-selected={!normalized && filter === "mandatory"}
            className={`ui-menu-tab${!normalized && filter === "mandatory" ? " is-active" : ""}`}
            onClick={() => setFilter("mandatory")}
          >
            <span>Zorunlu Kulüpler</span>
            <span className="ui-menu-tab-count">{mandatoryCount}</span>
          </button>
          {clubThemes.map((theme) => (
            <button
              key={theme.id}
              type="button"
              role="tab"
              aria-selected={!normalized && filter === theme.id}
              className={`ui-menu-tab${!normalized && filter === theme.id ? " is-active" : ""}`}
              onClick={() => setFilter(theme.id)}
            >
              <span>{theme.title}</span>
              <span className="ui-menu-tab-count">
                {officialClubs.filter((c) => c.theme === theme.id).length}
              </span>
            </button>
          ))}
          <button
            type="button"
            role="tab"
            aria-selected={!normalized && filter === "all"}
            className={`ui-menu-tab${!normalized && filter === "all" ? " is-active" : ""}`}
            onClick={() => setFilter("all")}
          >
            <span>Tümü</span>
            <span className="ui-menu-tab-count">{officialClubs.length}</span>
          </button>
        </div>

        <label className="block text-sm font-medium">
          Kulüp ara
          <input
            className="mt-1 w-full border px-3 py-2 text-sm"
            placeholder="Kulüp adı yazın…"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </label>
        <p role="status" className="text-xs text-slate-500">
          {rows.length} / {officialClubs.length} kulüp gösteriliyor · Türkiye Yüzyılı Maarif Modeli
          (5 tema, 8 zorunlu kulüp)
        </p>
      </section>

      <SectionMenu
        label="Sosyal kulüp dosyaları"
        groups={[
          {
            items: rows.map((club) => {
              const theme = themeById.get(club.theme);
              const badge = `${theme ? `${theme.code} · ${theme.title}` : ""}${club.mandatory ? " · Zorunlu" : ""}`;
              return {
                id: club.id,
                title: club.title,
                description: `${badge} — ${
                  reports
                    ? "Kulübe ait faaliyet raporları alanını aç."
                    : "Kulübe ait çalışma dosyası sayfasını aç."
                }`,
                href: `/evraklar/kulup-dosyalari/${club.id}${reports ? "/raporlar" : ""}`,
                icon: club.mandatory ? "star" : "documents",
              };
            }),
          },
        ]}
      />
      {!rows.length && (
        <p className="text-sm text-slate-600">Aramana uygun kulüp bulunamadı.</p>
      )}
    </div>
  );
}
