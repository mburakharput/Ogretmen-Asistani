"use client";

import { useState } from "react";
import { officialGradeFiveOutcomes, meb2026GradeFiveCatalog } from "../../sinavlar/meb-2026-official-catalog";

const fields = [
  { code: "T.D.", label: "Dinleme / İzleme" },
  { code: "T.K.", label: "Konuşma" },
  { code: "T.O.", label: "Okuma" },
  { code: "T.Y.", label: "Yazma" },
];
const normalize = (text: string) => text.toLocaleLowerCase("tr-TR").replace(/ı/g, "i");

export default function OutcomeBrowser() {
  const [query, setQuery] = useState("");
  const [field, setField] = useState("");
  const search = normalize(query.trim());
  const outcomes = officialGradeFiveOutcomes.filter(outcome =>
    (!field || outcome.code.startsWith(field)) && (!search || normalize([
      outcome.code, outcome.title, outcome.gradeSpecificExplanation ?? "",
      ...outcome.processComponents.map(component => `${component.id} ${component.text}`),
    ].join(" ")).includes(search)));
  const componentCount = officialGradeFiveOutcomes.reduce((count, outcome) => count + outcome.processComponents.length, 0);

  return <div className="space-y-5">
    <section className="ui-panel space-y-4 p-5">
      <p className="text-sm">5. sınıf · {officialGradeFiveOutcomes.length} öğrenme çıktısı · {componentCount} süreç bileşeni</p>
      <div className="grid gap-4 sm:grid-cols-2">
        <label className="space-y-1 text-sm font-medium">Çıktı veya alt bileşen ara
          <input type="search" value={query} onChange={event => setQuery(event.target.value)}
            placeholder="Örneğin: T.O.5.13, hikâye, tahmin" className="block w-full rounded-lg border p-3" />
        </label>
        <label className="space-y-1 text-sm font-medium">Öğrenme alanı
          <select value={field} onChange={event => setField(event.target.value)} className="block w-full rounded-lg border p-3">
            <option value="">Bütün alanlar</option>
            {fields.map(item => <option key={item.code} value={item.code}>{item.label}</option>)}
          </select>
        </label>
      </div>
      <a href={meb2026GradeFiveCatalog.source.url} target="_blank" rel="noreferrer" className="text-sm underline">MEB 2026 Türkçe öğretim programını aç</a>
    </section>

    <p role="status" className="text-sm">{outcomes.length} çıktı gösteriliyor. Alt bileşenleri görmek için çıktı başlığına dokunun.</p>
    {outcomes.length === 0 && <div className="ui-panel p-5">Bu aramaya uygun çıktı bulunamadı.</div>}
    {fields.map(item => {
      const items = outcomes.filter(outcome => outcome.code.startsWith(item.code));
      if (!items.length) return null;
      return <section key={item.code} className="space-y-3" aria-label={item.label}>
        <h2 className="text-xl font-semibold">{item.label} <span className="text-sm font-normal">({items.length})</span></h2>
        {items.map(outcome => <details key={outcome.code} className="ui-panel overflow-hidden">
          <summary className="cursor-pointer p-4 font-medium">
            <span className="mr-2">{outcome.code}</span>{outcome.title}
            <span className="ml-2 text-sm font-normal">({outcome.processComponents.length} alt bileşen)</span>
          </summary>
          <div className="space-y-4 border-t p-4">
            {outcome.processComponents.length ? <ul className="space-y-3">
              {outcome.processComponents.map(component => <li key={component.id}>
                <p><strong>{component.letter})</strong> {component.text}</p>
                <p className="text-xs opacity-70">{component.id}</p>
              </li>)}
            </ul> : <p className="text-sm">Programda bu çıktı için ayrı harfli süreç bileşeni bulunmuyor.</p>}
            {outcome.gradeSpecificExplanation && <div className="space-y-2">
              <h3 className="font-semibold">Program açıklaması</h3>
              <p className="whitespace-pre-line text-sm leading-6">{outcome.gradeSpecificExplanation}</p>
            </div>}
            <a href={`${outcome.source.url}#page=${outcome.source.pdfPage}`} target="_blank" rel="noreferrer" className="inline-block text-sm underline">Resmî program · PDF sayfa {outcome.source.pdfPage}</a>
          </div>
        </details>)}
      </section>;
    })}
  </div>;
}
