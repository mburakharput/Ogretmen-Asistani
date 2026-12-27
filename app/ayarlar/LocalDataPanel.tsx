"use client";

import { useEffect, useState } from "react";
import { isLocalDesktopAvailable, getLocalDesktop } from "../../desktop/local-data/client";

type LocalInfo = {
  dataRoot: string;
  dbPath: string;
  filesRoot: string;
  studentCount: number;
  fileCount: number;
};

export default function LocalDataPanel() {
  const [info, setInfo] = useState<LocalInfo | null>(null);
  const [desktop, setDesktop] = useState(false);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");

  useEffect(() => {
    const available = isLocalDesktopAvailable();
    setDesktop(available);
    if (!available) return;
    void getLocalDesktop()
      .info()
      .then(setInfo)
      .catch(() => setMessage("Yerel veri bilgisi okunamadı."));
  }, []);

  async function handleExportBackup() {
    if (!desktop || busy) return;
    setBusy(true);
    setMessage("Yedek oluşturuluyor…");
    try {
      const result = await getLocalDesktop().backup.exportDialog();
      if (result.cancelled) {
        setMessage("Yedekleme iptal edildi.");
        return;
      }
      setMessage(`Tam yedek kaydedildi: ${result.path}`);
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Yedek oluşturulamadı.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <section aria-label="Yerel veri ve yedekleme" className="ui-panel space-y-3">
      <h2 className="text-lg font-semibold">Yerel Veri ve Yedekleme</h2>
      <p className="text-sm text-slate-600">
        Tüm sınıflar, öğrenciler, sınavlar ve eklenen dosyalar bulut hesabı olmadan yalnızca bu bilgisayarda saklanır.
        Uygulama güncellendiğinde verilerin silinmez.
      </p>
      {info && (
        <dl className="grid gap-2 rounded-lg bg-slate-50 p-3 text-sm sm:grid-cols-2">
          <div>
            <dt className="font-semibold text-slate-700">Veri klasörü</dt>
            <dd className="break-all text-slate-600">{info.dataRoot}</dd>
          </div>
          <div>
            <dt className="font-semibold text-slate-700">Kayıt özeti</dt>
            <dd className="text-slate-600">
              {info.studentCount} öğrenci · {info.fileCount} arşiv dosyası
            </dd>
          </div>
        </dl>
      )}
      <div className="flex flex-wrap items-center gap-3">
        <button
          type="button"
          className="ui-button ui-button-primary"
          disabled={!desktop || busy}
          onClick={() => void handleExportBackup()}
        >
          {busy ? "Yedekleniyor…" : "Tam yedek al"}
        </button>
        {!desktop && (
          <span className="text-xs text-slate-500">
            Klasör seçerek yedek alma Windows masaüstü uygulamasında aktiftir.
          </span>
        )}
      </div>
      {message && (
        <p role="status" className="text-sm">
          {message}
        </p>
      )}
    </section>
  );
}
