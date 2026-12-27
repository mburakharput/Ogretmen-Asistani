"use client";
import { useState } from "react";
import Link from "./OriginLink";
import AppIcon, { iconTone } from "./AppIcon";

export type SectionMenuItem = {
  id: string;
  title: string;
  description?: string;
  href?: string;
  icon?: string;
  unavailable?: boolean;
};

export type SectionMenuGroup = {
  title?: string;
  items: SectionMenuItem[];
};

export default function SectionMenu({
  groups,
  activeId,
  onSelect,
  label = "Bölüm menüsü",
}: {
  groups: SectionMenuGroup[];
  activeId?: string | null;
  onSelect?: (id: string) => void;
  label?: string;
}) {
  const [query, setQuery] = useState("");
  const [selectedGroup, setSelectedGroup] = useState<string>("__all__");

  const totalItems = groups.reduce((n, g) => n + g.items.length, 0);
  const searchable = totalItems >= 4;
  const namedGroups = groups.filter((g) => Boolean(g.title));
  const showGroupTabs = namedGroups.length > 1;

  const text = query.trim().toLocaleLowerCase("tr-TR");
  const filtered = groups
    .filter((g) => selectedGroup === "__all__" || (g.title ?? "") === selectedGroup)
    .map((g) => ({
      ...g,
      items: g.items.filter(
        (i) =>
          !text ||
          `${g.title || ""} ${i.title} ${i.description || ""}`
            .toLocaleLowerCase("tr-TR")
            .includes(text)
      ),
    }))
    .filter((g) => g.items.length > 0);

  const matchCount = filtered.reduce((n, g) => n + g.items.length, 0);

  return (
    <nav aria-label={label} className="ui-section-menu">
      {(searchable || showGroupTabs) && (
        <div className="ui-menu-toolbar">
          {showGroupTabs && (
            <div className="ui-menu-tabs" role="tablist" aria-label="Kategori filtresi">
              <button
                type="button"
                role="tab"
                aria-selected={selectedGroup === "__all__"}
                className={`ui-menu-tab ${selectedGroup === "__all__" ? "is-active" : ""}`}
                onClick={() => setSelectedGroup("__all__")}
              >
                Tümü <span className="ui-menu-tab-count">{totalItems}</span>
              </button>
              {namedGroups.map((group) => (
                <button
                  key={group.title}
                  type="button"
                  role="tab"
                  aria-selected={selectedGroup === group.title}
                  className={`ui-menu-tab ${selectedGroup === group.title ? "is-active" : ""}`}
                  onClick={() => setSelectedGroup(group.title!)}
                >
                  {group.title} <span className="ui-menu-tab-count">{group.items.length}</span>
                </button>
              ))}
            </div>
          )}

          {searchable && (
            <div className="ui-menu-search">
              <span className="ui-menu-search-icon" aria-hidden="true">
                <AppIcon name="search" className="h-4 w-4" />
              </span>
              <input
                type="search"
                aria-label="Bu bölümde ara"
                className="ui-menu-search-input"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Bu bölümde ara…"
              />
              {query && (
                <button
                  type="button"
                  className="ui-menu-search-clear"
                  onClick={() => setQuery("")}
                  aria-label="Aramayı temizle"
                >
                  ×
                </button>
              )}
              {text && (
                <span role="status" className="ui-menu-search-count">
                  {matchCount} sonuç
                </span>
              )}
            </div>
          )}
        </div>
      )}

      {!filtered.length && (
        <div role="status" className="ui-menu-empty">
          <p>Aramanızla eşleşen işlem bulunamadı.</p>
          <button
            type="button"
            className="ui-button ui-button-secondary"
            onClick={() => {
              setQuery("");
              setSelectedGroup("__all__");
            }}
          >
            Filtreleri temizle
          </button>
        </div>
      )}

      <div className="ui-menu-groups">
        {filtered.map((group, index) => {
          const gridClass = group.items.length >= 3 ? "ui-menu-grid is-cols-3" : "ui-menu-grid is-cols-2";
          return (
            <section key={group.title ?? index} className="ui-menu-group">
              {group.title && (
                <div className="ui-menu-group-header">
                  <h2 className="ui-menu-group-title">{group.title}</h2>
                  <span className="ui-menu-group-badge">{group.items.length}</span>
                </div>
              )}
              <div className={gridClass}>
                {group.items.map((item) => {
                  const active = activeId === item.id;
                  const content = (
                    <>
                      <span className="ui-menu-icon" style={iconTone(item.icon ?? "documents")}>
                        <AppIcon name={item.icon ?? "documents"} />
                      </span>
                      <span className="ui-menu-copy">
                        <span className="ui-menu-title">{item.title}</span>
                        {item.description && (
                          <span className="ui-menu-description">{item.description}</span>
                        )}
                      </span>
                      <span className="ui-menu-end">
                        {item.unavailable ? (
                          <span className="status-badge">Hazırlanıyor</span>
                        ) : active ? (
                          <span className="ui-menu-selected">Seçili</span>
                        ) : (
                          <AppIcon name="arrow" className="ui-menu-arrow h-4 w-4" />
                        )}
                      </span>
                    </>
                  );
                  const className = `ui-menu-option ${active ? "is-active" : ""}`;
                  if (item.href && !item.unavailable) {
                    return (
                      <Link
                        key={item.id}
                        href={item.href}
                        className={className}
                        aria-current={active ? "page" : undefined}
                      >
                        {content}
                      </Link>
                    );
                  }
                  return (
                    <button
                      key={item.id}
                      type="button"
                      disabled={item.unavailable || !onSelect}
                      onClick={() => onSelect?.(item.id)}
                      className={className}
                      aria-pressed={active}
                    >
                      {content}
                    </button>
                  );
                })}
              </div>
            </section>
          );
        })}
      </div>
    </nav>
  );
}

export function MenuOption({
  title,
  description,
  href,
  icon = "documents",
  unavailable = false,
}: {
  title: string;
  description?: string;
  href?: string;
  icon?: string;
  unavailable?: boolean;
}) {
  const icons: Record<string, string> = {
    "📚": "book",
    "👨‍🎓": "classes",
    "📊": "exam",
    "📝": "exam",
    "🧭": "guidance",
    "🎧": "guidance",
    "📑": "documents",
    "🧩": "transfer",
    "🪑": "classes",
    "🎲": "events",
  };
  const content = (
    <>
      <span className="ui-menu-icon" style={iconTone(icons[icon] ?? icon)}>
        <AppIcon name={icons[icon] ?? icon} />
      </span>
      <span className="ui-menu-copy">
        <span className="ui-menu-title">{title}</span>
        {description && <span className="ui-menu-description">{description}</span>}
      </span>
      <span className="ui-menu-end">
        {unavailable || !href ? (
          <span className="status-badge">Hazırlanıyor</span>
        ) : (
          <AppIcon name="arrow" className="ui-menu-arrow h-4 w-4" />
        )}
      </span>
    </>
  );
  return href && !unavailable ? (
    <Link className="ui-menu-option" href={href}>
      {content}
    </Link>
  ) : (
    <div className="ui-menu-option is-unavailable">{content}</div>
  );
}
