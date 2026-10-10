"use client";
import { useState } from "react";
import MaarifEditor from "./MaarifEditor";
import TeacherToolEditor from "../evraklar/araclar/TeacherToolEditor";
import { hasUnsavedEdits } from "../sinavlar/edit-exit-guard";

export default function MaarifReportWorkspace({
  startLegacy = false,
  initialDocumentId,
}: {
  startLegacy?: boolean;
  initialDocumentId?: string;
}) {
  const [legacyOverride, setLegacyOverride] = useState<boolean | null>(null);
  const [prevStartLegacy, setPrevStartLegacy] = useState(startLegacy);

  if (prevStartLegacy !== startLegacy) {
    setPrevStartLegacy(startLegacy);
    setLegacyOverride(null);
  }

  const legacy = legacyOverride ?? startLegacy;

  function toggle(next: boolean) {
    if (hasUnsavedEdits() && !window.confirm("Kaydedilmemiş değişiklikler var. Görünümü değiştirmek istiyor musunuz?")) return;
    setLegacyOverride(next);
  }

  return (
    <>
      <div className="ui-panel flex flex-wrap gap-3">
        <button
          className={`ui-button ${!legacy ? "ui-button-primary" : "ui-button-secondary"}`}
          aria-pressed={!legacy}
          onClick={() => toggle(false)}
        >
          5–8. sınıf otomatik aylık rapor
        </button>
        <button
          className={`ui-button ${legacy ? "ui-button-primary" : "ui-button-secondary"}`}
          aria-pressed={legacy}
          onClick={() => toggle(true)}
        >
          Önceki aylık rapor taslakları ve kayıtlar
        </button>
      </div>
      {legacy ? (
        <MaarifEditor />
      ) : (
        <TeacherToolEditor kind="maarif-aylik" initialDocumentId={initialDocumentId} />
      )}
    </>
  );
}
