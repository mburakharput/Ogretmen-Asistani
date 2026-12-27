"use client";

import { useState } from "react";
import Link from "./OriginLink";
import AppIcon, { iconTone } from "./AppIcon";
import { filterCategories, quickIndex, type QuickIndexItem } from "./quick-index";

export default function HomeSearch() {
  const [query, setQuery] = useState("");
  const [activeCategory, setActiveCategory] = useState<QuickIndexItem["category"] | null>(null);

  const normalized = query.trim().toLocaleLowerCase("tr-TR");
  const isFiltering = Boolean(normalized || activeCategory);

  const matches = isFiltering
    ? quickIndex.filter((item) => {
        if (activeCategory && item.category !== activeCategory) return false;
        if (!normalized) return true;
        return `${item.title} ${item.description} ${item.category} ${item.keywords}`
          .toLocaleLowerCase("tr-TR")
          .includes(normalized);
      })
    : [];

  return (
    <section aria-label="Hızlı arama" className="ui-panel space-y-3">
      <div className="relative flex items-center gap-2 rounded-2xl border border-slate-200 bg-slate-50 px-4 py-2.5 focus-within:border-indigo-400 focus-within:bg-white">
        <AppIcon name="search" className="h-5 w-5 shrink-0 text-slate-400" />
        <input
          type="search"
          aria-label="Evrak, dilekçe, tutanak, sınav veya tören ara"
          className="w-full bg-transparent text-sm text-slate-800 outline-none placeholder:text-slate-400"
          placeholder="Dilekçe, tutanak, plan, sınav, tören veya ölçek ara… (ör. mazeret, kopya, oturma)"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
        {(query || activeCategory) && (
          <button
            type="button"
            className="rounded-lg bg-slate-200 px-2.5 py-1 text-xs font-semibold text-slate-700 hover:bg-slate-300"
            onClick={() => {
              setQuery("");
              setActiveCategory(null);
            }}
          >
            Temizle
          </button>
        )}
      </div>

      <div className="flex flex-wrap items-center gap-2">
        {filterCategories.map((category) => {
          const active = activeCategory === category;
          return (
            <button
              key={category}
              type="button"
              onClick={() => setActiveCategory(active ? null : category)}
              className={`rounded-full border px-3.5 py-1.5 text-xs font-semibold transition ${
                active
                  ? "border-indigo-600 bg-indigo-600 text-white"
                  : "border-slate-200 bg-white text-slate-600 hover:border-indigo-300 hover:bg-indigo-50 hover:text-indigo-700"
              }`}
            >
              {category}
            </button>
          );
        })}
        {isFiltering && (
          <span role="status" className="ml-auto text-xs font-semibold text-indigo-600">
            {matches.length} sonuç
          </span>
        )}
      </div>

      {isFiltering && (
        matches.length > 0 ? (
          <div className="grid gap-2.5 pt-1 sm:grid-cols-2 lg:grid-cols-3">
            {matches.map((item) => (
              <Link key={item.href + item.title} href={item.href} className="ui-menu-option">
                <span className="ui-menu-icon" style={iconTone(item.icon)}>
                  <AppIcon name={item.icon} />
                </span>
                <span className="ui-menu-copy">
                  <span className="ui-menu-title">{item.title}</span>
                  <span className="ui-menu-description">{item.description}</span>
                </span>
              </Link>
            ))}
          </div>
        ) : (
          <p role="status" className="rounded-xl border border-dashed border-slate-200 bg-slate-50 p-4 text-center text-sm text-slate-500">
            Aramanızla eşleşen bir modül veya taslak bulunamadı.
          </p>
        )
      )}
    </section>
  );
}
