"use client";
import { AppDisclosure, DisclosureTitle } from "../components/AppDisclosure";


import { useState, type ReactNode } from "react";
import type { Scenario } from "./model";

type Props = {
  scenarios: Scenario[];
  manualEditor?:ReactNode;
  initialGrade?:number;
};

type ScenarioMetadata = Scenario & {
  term?: number;
  examNumber?: number;
  scenarioNumber?: number;
};

const selectedButton =
  "rounded-xl bg-blue-600 px-6 py-3 font-bold text-white shadow-sm";

const normalButton =
  "rounded-xl border border-slate-300 bg-white px-6 py-3 font-semibold text-slate-700 hover:bg-blue-50";

export default function ScenarioList({ scenarios,manualEditor,initialGrade=5 }: Props) {
  const [manualOpen,setManualOpen]=useState(false);
  const [grade, setGrade] = useState(initialGrade);
  const [term, setTerm] = useState(1);
  const [examNumber, setExamNumber] = useState(1);

  const programs = [
    ...new Set(scenarios.map((scenario) => scenario.program)),
  ].sort();

  const [selectedProgram, setSelectedProgram] =
    useState("2026–2027");

  const program = programs.includes(selectedProgram)
    ? selectedProgram
    : programs[0] ?? selectedProgram;

  const classScenarios = scenarios.filter(
    (scenario) =>
      scenario.grade === grade &&
      scenario.program === program
  );

  const suitable = classScenarios
    .filter((scenario) => {
      const metadata = scenario as ScenarioMetadata;

      return (
        metadata.term === term &&
        metadata.examNumber === examNumber
      );
    })
    .sort((a, b) =>
      a.title.localeCompare(b.title, "tr", {
        numeric: true,
      })
    );

  function countFor(selectedTerm: number, selectedExam?: number) {
    return classScenarios.filter((scenario) => {
      const metadata = scenario as ScenarioMetadata;

      return (
        metadata.term === selectedTerm &&
        (selectedExam === undefined ||
          metadata.examNumber === selectedExam)
      );
    }).length;
  }

  const ungrouped = classScenarios.filter((scenario) => {
    const metadata = scenario as ScenarioMetadata;

    return (
      metadata.term === undefined ||
      metadata.examNumber === undefined
    );
  });

  function renderScenario(scenario: Scenario) {
    const metadata = scenario as ScenarioMetadata;

    return (
      <article
        key={scenario.id}
        className="rounded-2xl border border-slate-200 bg-white p-5"
      >
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h3 className="font-bold text-slate-900">
            {metadata.scenarioNumber !== undefined
              ? `Senaryo ${metadata.scenarioNumber}`
              : scenario.title}
          </h3>

          <span className="rounded-full bg-emerald-50 px-3 py-1 text-sm font-semibold text-emerald-700">
            {scenario.requirements.reduce(
              (total, item) => total + item.count,
              0
            )}{" "}
            soru
          </span>
        </div>

        <p className="mt-2 text-sm text-slate-500">
          {scenario.title}
        </p>

        <div className="mt-4 flex flex-wrap gap-2">
          {scenario.requirements.map((item) => (
            <span
              key={item.outcome}
              className="rounded-lg bg-blue-50 px-3 py-2 text-sm text-blue-800"
            >
              {item.outcome}: {item.count} soru
            </span>
          ))}
        </div>

        <AppDisclosure className="mt-4 text-xs text-slate-500">
          <DisclosureTitle className="cursor-pointer">
            Kaynak bilgisi
          </DisclosureTitle>

          <p className="mt-2 break-words">
            {scenario.source}
          </p>
        </AppDisclosure>
      </article>
    );
  }

  return (
    <section className="space-y-5 rounded-2xl border border-slate-200 bg-slate-50 p-5">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <div className="flex flex-wrap items-center gap-3">
          <h2 className="text-xl font-bold text-slate-900">
            📚 Sınav senaryoları
          </h2>
            {manualEditor && <button type="button" aria-expanded={manualOpen} aria-controls="manual-scenario-editor" className="rounded-xl border border-blue-200 bg-white px-3 py-2 text-sm font-semibold text-blue-700" onClick={()=>setManualOpen(value=>!value)}>{manualOpen?"Elle eklemeyi kapat":"+ Senaryo dağılımını elle ekle"}</button>}
          </div>

          <p className="mt-1 text-sm text-slate-500">
            Sınıfı, dönemi ve sınavı seçerek senaryoları görüntüle.
          </p>
        </div>

        <div className="flex flex-wrap gap-3">
          <label className="text-sm font-medium text-slate-700">
            Sınıf seviyesi
            <select
              className="mt-1 block rounded-xl border border-slate-300 bg-white px-4 py-2"
              value={grade}
              onChange={(event) =>
                setGrade(Number(event.target.value))
              }
            >
              {[5, 6, 7, 8].map((value) => (
                <option key={value} value={value}>
                  {value}. Sınıf
                </option>
              ))}
            </select>
          </label>

          {programs.length > 1 && (
            <label className="text-sm font-medium text-slate-700">
              Eğitim yılı
              <select
                className="mt-1 block rounded-xl border border-slate-300 bg-white px-4 py-2"
                value={program}
                onChange={(event) =>
                  setSelectedProgram(event.target.value)
                }
              >
                {programs.map((value) => (
                  <option key={value} value={value}>
                    {value}
                  </option>
                ))}
              </select>
            </label>
          )}
        </div>
      </div>

      {manualEditor && <div id="manual-scenario-editor" hidden={!manualOpen}>{manualEditor}</div>}

      {/* Dönemler yan yana */}
      <div
        className="flex flex-wrap gap-3"
        aria-label="Dönem seçimi"
      >
        {[1, 2].map((value) => (
          <button
            type="button"
            key={value}
            aria-pressed={term === value}
            className={
              term === value ? selectedButton : normalButton
            }
            onClick={() => {
              setTerm(value);
              setExamNumber(1);
            }}
          >
            {value}. Dönem
            <span className="ml-2 text-xs opacity-80">
              ({countFor(value)})
            </span>
          </button>
        ))}
      </div>

      {/* Seçilen dönemin sınavları hemen altında */}
      <div className="rounded-2xl border border-blue-200 bg-blue-50 p-4">
        <p className="mb-3 text-sm font-semibold text-blue-900">
          {grade}. Sınıf · {program} · {term}. Dönem
        </p>

        <div
          className="flex flex-wrap gap-3"
          aria-label="Sınav seçimi"
        >
          {[1, 2].map((value) => (
            <button
              type="button"
              key={value}
              aria-pressed={examNumber === value}
              className={
                examNumber === value
                  ? selectedButton
                  : normalButton
              }
              onClick={() => setExamNumber(value)}
            >
              {value}. Sınav
              <span className="ml-2 text-xs opacity-80">
                ({countFor(term, value)} senaryo)
              </span>
            </button>
          ))}
        </div>
      </div>

      {/* Seçilen sınava ait senaryolar */}
      <div className="space-y-3">
        <h3 className="font-bold text-slate-800">
          {term}. Dönem · {examNumber}. Sınav senaryoları
        </h3>

        {suitable.length ? (
          suitable.map(renderScenario)
        ) : (
          <p className="rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900">
            Bu sınıf, dönem ve sınav için henüz senaryo
            yüklenmemiş. Başka sınavların senaryoları burada
            gösterilmez.
          </p>
        )}
      </div>

      {ungrouped.length > 0 && (
        <AppDisclosure className="rounded-xl border border-slate-200 bg-white p-4">
          <DisclosureTitle className="cursor-pointer text-sm font-semibold text-slate-700">
            Dönem veya sınav bilgisi belirtilmemiş senaryolar
            ({ungrouped.length})
          </DisclosureTitle>

          <div className="mt-4 space-y-3">
            {ungrouped.map(renderScenario)}
          </div>
        </AppDisclosure>
      )}
    </section>
  );
}