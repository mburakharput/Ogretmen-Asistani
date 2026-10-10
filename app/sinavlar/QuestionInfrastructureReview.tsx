"use client";
import { useMemo, useRef, useState } from "react";
import { AppDisclosure, DisclosureTitle } from "../components/AppDisclosure";
import {
  assessmentContextLabel,
  filterOutcomeSummaries,
  reviewFieldSkills,
  reviewOutcome,
  reviewOutcomeSummaries,
  type ReviewNotice,
  type ReviewSkill,
  type ReviewTemplate,
} from "./grade5-question-infrastructure-review";

const field = "w-full rounded-xl border border-slate-300 bg-white p-3 text-sm";
const chip = "inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold";
const humanize = (value: string) => value.replace(/-/gu, " ");
const wrap = "min-w-0 [overflow-wrap:anywhere]";

function Notice({ notice }: { notice: ReviewNotice }) {
  const warning = notice.tone === "warning";
  return (
    <div role="note" className={`${wrap} rounded-xl border p-3 text-sm ${warning ? "border-amber-300 bg-amber-50 text-amber-950" : "border-sky-200 bg-sky-50 text-sky-950"}`}>
      <p className="font-semibold">{warning ? "Dikkat: " : "Not: "}{notice.title}</p>
      <p className="mt-1">{notice.text}</p>
    </div>
  );
}

function Notices({ items }: { items: ReviewNotice[] }) {
  if (!items.length) return null;
  return <div className="space-y-2">{items.map((notice) => <Notice key={notice.id} notice={notice} />)}</div>;
}

function Row({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="grid gap-1 md:grid-cols-[170px_minmax(0,1fr)]">
      <dt className="text-sm font-semibold text-slate-600">{label}</dt>
      <dd className={`${wrap} text-sm text-slate-900`}>{children}</dd>
    </div>
  );
}

function TemplateCard({ template, bulk }: { template: ReviewTemplate; bulk: { mode: string; rev: number } }) {
  return (
    <AppDisclosure key={`${template.id}:${bulk.rev}`} open={bulk.mode === "open"} className="bg-white">
      <DisclosureTitle className="cursor-pointer">
        <span className={`${wrap} flex-1`}>
          <span className="block font-semibold">{template.title}</span>
          <span className={`${chip} mt-1 mr-2 ${template.maturity === "detailed" ? "bg-violet-100 text-violet-900" : "bg-slate-200 text-slate-800"}`}>{template.statusLabel}</span>
          <span className={`${chip} mt-1 ${template.ordinaryPaperQuestionEligible ? "bg-emerald-50 text-emerald-800" : "bg-amber-100 text-amber-900"}`}>{template.environmentLabel}</span>
        </span>
      </DisclosureTitle>
      <div className="space-y-4">
        <p className="rounded-lg bg-slate-50 p-2 text-xs text-slate-600">{template.statusLabel}. Bu kayıt hazır soru veya onaylanmış soru değildir; soru hazırlarken kullanılacak kurgu iskeletidir.</p>
        <Notices items={template.notices} />
        <dl className="space-y-3">
          <Row label="Ölçülen davranış">{template.measuredBehavior}</Row>
          <Row label="Materyal"><span className="font-medium">{humanize(template.material.kind)}</span><br />{template.material.specification}</Row>
          <Row label="Zihinsel işlem">{template.mentalOperation}</Row>
          <Row label="Beklenen kanıt">{template.evidence.length ? <ul className="list-disc space-y-1 pl-5">{template.evidence.map((item) => <li key={item}>{item}</li>)}</ul> : "Bu kayıtta ayrı kanıt tanımı yok."}</Row>
          <Row label="Örnek yönerge yapısı"><span className="italic">{template.exampleInstruction}</span><span className="mt-1 block text-xs text-slate-500">Yeniden kullanılabilir yönerge iskeletidir; öğrenciye verilecek hazır soru metni değildir.</span></Row>
          <Row label="Sınav ortamı">{template.environmentLabel}</Row>
          <Row label="Sınav türü">{template.examTypeLabels.join(", ")}</Row>
          <Row label="Puanlama yaklaşımı">{template.scoringApproachLabel}</Row>
          {!!template.speechModeLabels.length && <Row label="Konuşma kipi">{template.speechModeLabels.join(", ")}</Row>}
          {!!template.performanceCriteria.length && <Row label="Performans ölçütleri"><ul className="list-disc space-y-1 pl-5">{template.performanceCriteria.map((item) => <li key={item}>{item}</li>)}</ul></Row>}
        </dl>
        <div className="space-y-2">
          <h5 className="text-sm font-bold">Cevap biçimleri ({template.responseVariants.length})</h5>
          {template.responseVariants.map((variant) => (
            <AppDisclosure key={variant.formatId} className="bg-slate-50">
              <DisclosureTitle className="cursor-pointer text-sm font-semibold">{variant.label}</DisclosureTitle>
              <dl className="space-y-3">
                <Row label="Biçime uyarlanmış yönerge">{variant.instruction}</Row>
                <Row label="Beklenen ürün">{variant.expectedAnswer}</Row>
                <Row label="Puanlama ölçütleri"><ul className="space-y-1">{variant.scoringCriteria.map((item) => <li key={item.criterion}><strong>{item.weight}%</strong> · {item.criterion}</li>)}</ul></Row>
              </dl>
            </AppDisclosure>
          ))}
        </div>
      </div>
    </AppDisclosure>
  );
}

function SkillCard({ skill, componentLabel, bulk }: { skill: ReviewSkill; componentLabel: (id: string) => string; bulk: { mode: string; rev: number } }) {
  return (
    <AppDisclosure key={`${skill.id}:${bulk.rev}`} open={bulk.mode === "open"} className="bg-white">
      <DisclosureTitle className="cursor-pointer">
        <span className={`${wrap} flex-1`}>
          <span className="block font-semibold">{skill.measurableBehavior}</span>
          <span className={`${chip} mt-1 mr-2 bg-amber-50 text-amber-900`}>{skill.templates.length} kurgu</span>
          {!!skill.notices.length && <span className={`${chip} mt-1 bg-amber-100 text-amber-900`}>{skill.notices.length} uyarı</span>}
        </span>
      </DisclosureTitle>
      <div className="space-y-4">
        <p className={`${wrap} text-xs text-slate-500`}>Kimlik: <code>{skill.id}</code> · {skill.layer === "detailed" ? "Ayrıntılı katman" : "Temel katman"}</p>
        {skill.assessedScope && <p className="text-sm"><strong>Kapsam: </strong>{skill.assessedScope}</p>}
        <p className="text-sm">
          <strong>Resmî dayanak: </strong>
          {skill.anchor === "learning-outcome"
            ? "Öğrenme çıktısının kendisi (bu çıktıda resmî süreç bileşeni yok)."
            : skill.componentIds.map((id) => <span key={id} className={`${chip} mr-1 bg-blue-50 text-blue-900`}>{componentLabel(id)}</span>)}
        </p>
        {!!skill.relatedOlderIds.length && <p className="text-xs text-slate-500">İlişkili eski kimlikler (korunur): {skill.relatedOlderIds.join(", ")}</p>}
        <Notices items={skill.notices} />
        <h4 className="text-sm font-bold">Görev/soru kurgu şablonları</h4>
        <div className="space-y-2">{skill.templates.map((template) => <TemplateCard key={template.id} template={template} bulk={bulk} />)}</div>
      </div>
    </AppDisclosure>
  );
}

export default function QuestionInfrastructureReview() {
  const [query, setQuery] = useState("");
  const [fieldSkill, setFieldSkill] = useState("all");
  const [detailedOnly, setDetailedOnly] = useState(false);
  const [selected, setSelected] = useState("");
  const [bulk, setBulk] = useState({ mode: "closed", rev: 0 });
  const detailRef = useRef<HTMLDivElement>(null);

  // Dar ekranda liste ile ayrıntı alt alta olduğundan seçimden sonra ayrıntıya kaydırılır.
  const selectOutcome = (code: string) => {
    setSelected(code);
    if (typeof window !== "undefined" && window.matchMedia("(max-width: 1023px)").matches) detailRef.current?.scrollIntoView({ block: "start", behavior: "smooth" });
  };

  const visible = useMemo(() => filterOutcomeSummaries(query, fieldSkill, detailedOnly), [query, fieldSkill, detailedOnly]);
  const activeCode = visible.some((item) => item.code === selected) ? selected : visible[0]?.code ?? "";
  const review = useMemo(() => (activeCode ? reviewOutcome(activeCode) : undefined), [activeCode]);
  const detailedCount = reviewOutcomeSummaries.filter((item) => item.layer === "detailed").length;

  return (
    <section className="space-y-5" aria-label="Soru bankası altyapısı inceleme">
      <div className="ui-panel space-y-2">
        <h2 className="text-xl font-bold">5. sınıf Türkçe · Soru bankası altyapısı</h2>
        <p className="text-sm text-slate-600">
          Öğrenme çıktılarının resmî bileşenlerini, öğretmen tasarımı alt becerileri ve bu becerilere bağlı soru/görev kurgu şablonlarını inceleyin.
          Bu ekran salt okunurdur: kayıt eklemez, değiştirmez, silmez ve soru üretmez. Gösterilen şablonlar hazır soru değil, soru hazırlamak için kullanılacak kurgu iskeletleridir.
        </p>
        <p className="text-xs text-slate-500">{reviewOutcomeSummaries.length} çıktı · {detailedCount} çıktıda ayrıntılı katman var · ayrıntılı katmanı olan çıktılarda temel kayıtlar tekrar listelenmez.</p>
      </div>

      <div className="grid gap-3 md:grid-cols-[1fr_220px_auto] md:items-center">
        <label className="sr-only" htmlFor="infra-search">Çıktı ara</label>
        <input id="infra-search" className={field} placeholder="Kod, ad veya alan ara (örn. T.O.5.2, akıcı, okuma)" value={query} onChange={(event) => setQuery(event.target.value)} />
        <label className="sr-only" htmlFor="infra-field">Dil becerisi alanı</label>
        <select id="infra-field" className={field} value={fieldSkill} onChange={(event) => setFieldSkill(event.target.value)}>
          <option value="all">Tüm dil becerisi alanları</option>
          {reviewFieldSkills.map((item) => <option key={item} value={item}>{item}</option>)}
        </select>
        <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={detailedOnly} onChange={(event) => setDetailedOnly(event.target.checked)} /> Yalnızca ayrıntılı katmanı olanlar</label>
      </div>

      <div className="grid gap-5 lg:grid-cols-[340px_minmax(0,1fr)] lg:items-start">
        <div className="ui-panel max-h-[45vh] space-y-2 overflow-auto lg:sticky lg:top-4 lg:max-h-[80vh]" aria-label="Öğrenme çıktıları">
          <p className="text-xs text-slate-500" role="status">{visible.length} çıktı listeleniyor</p>
          <ul className="space-y-2">
            {visible.map((item) => (
              <li key={item.code}>
                <button type="button" aria-current={item.code === activeCode ? "true" : undefined} onClick={() => selectOutcome(item.code)}
                  className={`${wrap} w-full rounded-xl border-2 p-3 text-left text-sm ${item.code === activeCode ? "border-blue-600 bg-blue-50 shadow-sm" : "border-slate-200 bg-white hover:border-slate-300"}`}>
                  <span className="flex flex-wrap items-center gap-2">
                    <span className="font-bold">{item.code}</span>
                    {item.code === activeCode && <span className={`${chip} bg-blue-600 text-white`}>Seçili</span>}
                  </span>
                  <span className="block text-xs text-slate-500">{item.fieldSkill} · {assessmentContextLabel(item.context)}</span>
                  <span className="mt-1 block">{item.title}</span>
                  <span className="mt-1 block text-xs text-slate-500">{item.layer === "detailed" ? "Ayrıntılı" : "Temel"} · {item.skillCount} beceri · {item.templateCount} şablon</span>
                </button>
              </li>
            ))}
          </ul>
          {!visible.length && <p className="text-sm">Bu ölçütlere uyan çıktı yok.</p>}
        </div>

        <div ref={detailRef} className="min-w-0 scroll-mt-4 space-y-5">
          {!review && <p className="ui-panel text-sm">Bir öğrenme çıktısı seçin.</p>}
          {review && (
            <>
              <div className="ui-panel space-y-3 border-blue-200">
                <div className="flex flex-wrap items-center gap-2">
                  <h3 className={`${wrap} text-lg font-bold`}>{review.outcome.code} · {review.outcome.title}</h3>
                  <span className={`${chip} bg-blue-100 text-blue-900`}>Resmî MEB 2026</span>
                  <span className="status-badge">{review.outcome.fieldSkill}</span>
                  <span className="status-badge">{assessmentContextLabel(review.outcome.assessmentContext)}</span>
                </div>
                <p className="text-xs text-slate-500">Kaynak: {review.outcome.source.document}, sayfa {review.outcome.source.pdfPage}. Aşağıdaki iki bölüm bilerek ayrılmıştır: mavi bölüm resmî program metnidir, kesikli çerçeveli bölüm öğretmen tasarımıdır.</p>
                <h4 className="font-bold">Resmî süreç bileşenleri</h4>
                {review.outcome.processComponents.length
                  ? <ol className="space-y-2 text-sm">{review.outcome.processComponents.map((component) => <li key={component.id} className={`${wrap} rounded-lg bg-blue-50 p-3`}><strong>{component.letter})</strong> {component.text}</li>)}</ol>
                  : <p className="rounded-lg bg-slate-50 p-3 text-sm">Bu çıktı için programda resmî süreç bileşeni yoktur; bileşen eklenmemiştir.</p>}
                <h4 className="font-bold">5. sınıfa özgü resmî açıklama</h4>
                {review.outcome.gradeSpecificExplanation
                  ? <AppDisclosure className="bg-white"><DisclosureTitle className="cursor-pointer font-semibold">Açıklamayı göster</DisclosureTitle><p className={`${wrap} whitespace-pre-wrap text-sm`}>{review.outcome.gradeSpecificExplanation}</p></AppDisclosure>
                  : <p className="rounded-lg bg-slate-50 p-3 text-sm">Programda bu çıktı için ayrı bir 5. sınıf açıklaması yoktur.</p>}
              </div>

              <Notices items={review.notices} />

              <div className="ui-panel space-y-4 border-dashed border-amber-400 bg-amber-50/40">
                <div className="ui-panel-heading">
                  <div>
                    <h3 className="text-lg font-bold">Öğretmen tasarımı alt beceriler ve kurgu şablonları</h3>
                    <p className="text-sm text-slate-600">Resmî program metni değildir; resmî süreç bileşenlerinden ölçülebilir davranışlara ayrılmış taslaktır. {review.skills.length} alt beceri · {review.skills.reduce((sum, skill) => sum + skill.templates.length, 0)} kurgu şablonu.</p>
                    {review.layer === "detailed" && <p className="text-xs text-slate-500">{review.suppressedBaseSkillCount} temel kayıt, ayrıntılı katmanla değiştirildiği için listelenmiyor.</p>}
                  </div>
                  <div className="flex gap-2">
                    <button type="button" className="ui-button ui-button-secondary" onClick={() => setBulk((current) => ({ mode: "open", rev: current.rev + 1 }))}>Tümünü aç</button>
                    <button type="button" className="ui-button ui-button-secondary" onClick={() => setBulk((current) => ({ mode: "closed", rev: current.rev + 1 }))}>Tümünü kapat</button>
                  </div>
                </div>
                <div className="space-y-3">
                  {review.skills.map((skill) => (
                    <SkillCard key={skill.id} skill={skill} bulk={bulk} componentLabel={(id) => {
                      const component = review.outcome.processComponents.find((item) => item.id === id);
                      return component ? `${component.letter}) ${component.text.length > 70 ? component.text.slice(0, 70) + "…" : component.text}` : id;
                    }} />
                  ))}
                </div>
              </div>
            </>
          )}
        </div>
      </div>
    </section>
  );
}
