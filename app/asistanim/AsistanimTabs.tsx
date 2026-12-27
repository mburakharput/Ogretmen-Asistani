"use client";

import { useState } from "react";
import DailyDashboard from "../components/DailyDashboard";
import Link from "../components/OriginLink";
import WorkCalendar from "../takvim/WorkCalendar";

type TabId = "program" | "gorevler" | "hatirlaticilar" | "takvim";

const TABS: Array<{ id: TabId; label: string }> = [
  { id: "program", label: "Ders programım" },
  { id: "gorevler", label: "Görevlerim" },
  { id: "hatirlaticilar", label: "Hatırlatıcılar" },
  { id: "takvim", label: "Takvim" },
];

export default function AsistanimTabs({ month }: { month: string }) {
  const [tab, setTab] = useState<TabId>("program");

  return (
    <div className="space-y-4">
      <nav aria-label="Asistanım bölümleri" className="flex flex-wrap gap-2">
        {TABS.map((t) => {
          const active = tab === t.id;
          return (
            <button
              key={t.id}
              type="button"
              aria-pressed={active}
              onClick={() => setTab(t.id)}
              className={active ? "ui-button ui-button-primary" : "ui-button ui-button-secondary"}
            >
              {t.label}
            </button>
          );
        })}
      </nav>

      {tab === "program" && <DailyDashboard section="program" />}
      {tab === "gorevler" && <DailyDashboard section="gorevler" />}
      {tab === "hatirlaticilar" && <DailyDashboard section="hatirlaticilar" />}
      {tab === "takvim" && (
        <section id="takvim" className="ui-panel">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-xl font-bold">Çalışma takvimim</h2>
            <Link href="/takvim" className="ui-button ui-button-secondary">
              Resmî takvim ve kaynaklar →
            </Link>
          </div>
          <WorkCalendar initialMonth={month} />
        </section>
      )}
    </div>
  );
}
