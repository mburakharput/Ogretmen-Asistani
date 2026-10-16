import {
  meb2026GradeFiveCatalog,
  officialGradeFiveOutcomes,
  type AssessmentContext,
  type OfficialGradeFiveOutcome,
} from "./meb-2026-official-catalog";
import {
  responseFormats,
  type EvaluationEnvironment,
  type ExamType,
  type ScoringApproach,
} from "./grade5-question-variety-catalog";
import {
  resolveSkillsForOutcome,
  resolveTaskTemplatesForOutcome,
  resolveTaskTemplatesForSkill,
  type ResolvedSkill,
  type ResolvedTaskTemplate,
} from "./grade5-question-skill-resolution";
import {isApprovedLiteracyTask} from './approved-literacy-catalog';

export type ReviewNotice = { id: string; tone: "warning" | "info"; title: string; text: string };

export type ReviewResponseVariant = {
  formatId: string;
  label: string;
  instruction: string;
  expectedAnswer: string;
  scoringCriteria: Array<{ criterion: string; weight: number }>;
};

export type ReviewTemplate = {
  id: string;
  maturity: "detailed" | "base";
  statusLabel: string;
  title: string;
  measuredBehavior: string;
  material: { kind: string; specification: string };
  mentalOperation: string;
  evidence: string[];
  exampleInstruction: string;
  responseVariants: ReviewResponseVariant[];
  environment: EvaluationEnvironment;
  environmentLabel: string;
  scoringApproach: ScoringApproach;
  scoringApproachLabel: string;
  examTypeLabels: string[];
  ordinaryPaperQuestionEligible: boolean;
  requiresMultipleApplications: boolean;
  speechModeLabels: string[];
  performanceCriteria: string[];
  notices: ReviewNotice[];
};

export type ReviewSkill = {
  id: string;
  slug: string;
  layer: "detailed" | "base";
  measurableBehavior: string;
  assessedScope?: string;
  componentIds: string[];
  anchor: "process-component" | "learning-outcome";
  relatedOlderIds: string[];
  notices: ReviewNotice[];
  templates: ReviewTemplate[];
};

export type OutcomeSummary = {
  code: string;
  title: string;
  fieldSkill: string;
  context: AssessmentContext;
  layer: "detailed" | "base";
  skillCount: number;
  templateCount: number;
};

export type OutcomeReview = {
  outcome: OfficialGradeFiveOutcome;
  layer: "detailed" | "base";
  suppressedBaseSkillCount: number;
  skills: ReviewSkill[];
  notices: ReviewNotice[];
};

const environmentLabels: Record<EvaluationEnvironment, string> = {
  "written-task": "Yazılı görev",
  "listening-station": "Dinleme/izleme istasyonu",
  "speaking-performance": "Konuşma performansı",
  "reading-aloud-station": "Sesli okuma istasyonu",
  "process-observation": "Süreç gözlemi",
};

const scoringLabels: Record<ScoringApproach, string> = {
  "analytic-rubric": "Analitik rubrik",
  "answer-key-and-evidence": "Cevap anahtarı ve kanıt",
  "process-observation-checklist": "Süreç gözlem kontrol listesi",
  "analytic-performance-rubric": "Analitik performans rubriği",
};

const examTypeLabels: Record<ExamType, string> = {
  written: "Yazılı sınav",
  "listening-viewing": "Dinleme/izleme sınavı",
  speaking: "Konuşma sınavı",
};

const contextLabels: Record<AssessmentContext, string> = {
  written: "Yazılı",
  "listening-viewing": "Dinleme/izleme",
  speaking: "Konuşma",
};

const speechLabels = { "oral-production": "Sözlü üretim", "oral-interaction": "Sözlü etkileşim" } as const;

export const templateStatusLabels = {
  detailed: "Beceriye özgü ayrıntılı kurgu — öğretmen onayı bekliyor",
  base: "Temel kurgu taslağı — pedagojik ayrıntılandırma bekliyor",
} as const;

export const assessmentContextLabel = (context: AssessmentContext) => contextLabels[context];

const vocabularyRuleText = meb2026GradeFiveCatalog.languageStructureAssessmentRule.officialText;

const vocabularyNotice = (scope: string): ReviewNotice => ({
  id: "vocabulary-not-independent",
  tone: "warning",
  title: "Bağımsız sözcük bilgisi testi değildir",
  text: `${scope} Programın 8. sayfası şöyle der: ${vocabularyRuleText} Bu yüzden görevlerde anlam, metinden çıkarılır; sözcük listesi bilgisi ayrıca puanlanmaz ve görev tek başına sözcük bilgisi testine dönüştürülmemelidir.`,
});

const skillNotes: Array<{ match: (skill: { id: string }) => boolean; notice: ReviewNotice }> = [
  {
    match: (skill) => /^pilot:T\.O\.5\.2:(silent-reading-fluency|fluency-progress-monitoring)$/u.test(skill.id),
    notice: {
      id: "indirect-evidence",
      tone: "warning",
      title: "Dolaylı kanıtlarla kesin puan verilmez",
      text: "Sessiz okuma akıcılığı doğrudan gözlenemez; süre, geri dönüş ve duraklama işaretleri yalnızca dolaylı kanıttır. Bu kayıtlara dayanarak kesin puan vermek yerine gözlem notu veya gelişim görüşü yazılmalıdır. Tek bir ölçüm gelişim kanıtı sayılmaz; tanılama ve izleme programda öğretmenin sorumluluğudur.",
    },
  },
  {
    match: (skill) => skill.id === "pilot:T.O.5.3:choice-revision",
    notice: {
      id: "optional-behavior",
      tone: "warning",
      title: "İsteğe bağlı davranış zorunlu sayılmaz",
      text: "Programda öğrencinin seçiminde değişikliğe gidebileceği belirtilir; bu zorunlu bir davranış değildir. Seçimini sürdüren veya sorun yaşamayan öğrenci eksik sayılmamalı, bu beceri başarı koşulu yapılmamalıdır.",
    },
  },
  {
    match: (skill) => skill.id === "pilot:T.O.5.5:assisted-check",
    notice: {
      id: "real-help-required",
      tone: "warning",
      title: "Gerçek yardım gerektiren görevler sınav sorusu olarak kullanılmaz",
      text: "Ebeveyn veya öğretmenden yardım alma, sınav ortamında gerçekten yaşanamaz. Senaryo görevleri yalnızca yardım isteme ve alınan açıklamayı kıyaslama davranışını simüle eder; görüşme kaydı görevi ise süreç gözlemi olarak uygulanır.",
    },
  },
];

function skillNotices(skill: { id: string }, outcome: OfficialGradeFiveOutcome): ReviewNotice[] {
  const notices = skillNotes.filter((entry) => entry.match(skill)).map((entry) => entry.notice);
  if (outcome.code === "T.O.5.5") notices.push(vocabularyNotice("Bu beceri bilinmeyen söz varlığının anlamını tahmin etme sürecini ölçer."));
  return notices;
}

function normalizeSkill(skill: ResolvedSkill): Omit<ReviewSkill, "templates" | "notices"> {
  if ("layer" in skill) {
    const base = skill as { id: string; measurableBehavior: string; targetProcessComponentIds?: string[]; assessmentAnchor?: "process-component" | "learning-outcome" };
    return {
      id: base.id,
      slug: base.id.replace(/^teacher-skill:/u, ""),
      layer: "base",
      measurableBehavior: base.measurableBehavior,
      componentIds: [...(base.targetProcessComponentIds ?? [])],
      anchor: base.assessmentAnchor ?? "process-component",
      relatedOlderIds: [],
    };
  }
  return {
    id: skill.id,
    slug: skill.id.split(":").pop() ?? skill.id,
    layer: "detailed",
    measurableBehavior: skill.measurableBehavior,
    assessedScope: skill.assessedScope,
    componentIds: [...skill.sourceProcessComponentIds],
    anchor: skill.assessmentAnchor,
    relatedOlderIds: [...skill.legacySkillIds, ...skill.priorVarietySkillIds],
  };
}

function templateNotices(outcome: OfficialGradeFiveOutcome, skillId: string, templateId: string, environment: EvaluationEnvironment, eligible: boolean, multiple: boolean): ReviewNotice[] {
  const notices: ReviewNotice[] = [];
  if (!eligible) {
    notices.push({
      id: "not-paper-question",
      tone: "warning",
      title: "Yazılı sınav sorusu olarak kullanılamaz",
      text: `Ortam: ${environmentLabels[environment]}. Bu görev kâğıt üzerinde sıradan soru olarak sunulmaz; gözlem, kayıt veya performans/süreç değerlendirmesiyle uygulanır.`,
    });
  }
  if (multiple) {
    notices.push({ id: "multiple-applications", tone: "info", title: "Birden çok uygulama gerekir", text: "Tek bir ölçümle karar verilmez; birden fazla uygulamadan kanıt toplanır." });
  }
  if (outcome.code === "T.O.5.5" && environment === "process-observation") {
    notices.push({ id: "real-help-required", tone: "warning", title: "Gerçek yardım veya kaynak kullanımı gerektirir", text: "Bu görev gerçek bir yardım/kaynak etkinliği ister; sınav sorusu olarak kullanılmaz, sınıf içi süreç etkinliği olarak yürütülür." });
  }
  if (templateId.endsWith(":meaning-of-read-word")) {
    notices.push(vocabularyNotice("Bu görev okunan sözcüğün metindeki anlamını sorar."));
  }
  return notices;
}

function normalizeTemplate(entry: ResolvedTaskTemplate, outcome: OfficialGradeFiveOutcome, skill: ReviewSkill | { id: string; measurableBehavior: string }): ReviewTemplate {
  const formatLabel = (id: string) => responseFormats.find((format) => format.id === id)?.label ?? id;
  if (entry.layer === "pilot") {
    const item = entry.template;
    return {
      id: item.id,
      maturity: "detailed",
      statusLabel: isApprovedLiteracyTask(item.id)?'Resmî bileşene dayalı, öğretmen onaylı kurgu — soru onayı ayrıca gerekir':templateStatusLabels.detailed,
      title: item.description,
      measuredBehavior: item.expectedStudentBehavior,
      material: { kind: item.material.kind, specification: item.material.specification },
      mentalOperation: item.mentalOperation,
      evidence: item.evaluationEvidence,
      exampleInstruction: item.instructionTemplate,
      responseVariants: item.responseVariants.map((variant) => ({
        formatId: variant.responseFormatId,
        label: formatLabel(variant.responseFormatId),
        instruction: variant.instruction,
        expectedAnswer: variant.expectedAnswer,
        scoringCriteria: variant.scoringCriteria,
      })),
      environment: item.evaluationEnvironment,
      environmentLabel: environmentLabels[item.evaluationEnvironment],
      scoringApproach: item.scoringApproach,
      scoringApproachLabel: scoringLabels[item.scoringApproach],
      examTypeLabels: item.suitableExamTypes.map((type) => examTypeLabels[type]),
      ordinaryPaperQuestionEligible: item.ordinaryPaperQuestionEligible,
      requiresMultipleApplications: item.requiresMultipleApplications,
      speechModeLabels: (item.speechModes ?? []).map((mode) => speechLabels[mode]),
      performanceCriteria: item.performanceCriteria ?? [],
      notices: templateNotices(outcome, skill.id, item.id, item.evaluationEnvironment, item.ordinaryPaperQuestionEligible, item.requiresMultipleApplications),
    };
  }
  const item = entry.template;
  return {
    id: item.id,
    maturity: "base",
    statusLabel: templateStatusLabels.base,
    title: item.description,
    measuredBehavior: skill.measurableBehavior,
    material: { kind: item.material.kind, specification: item.material.requirement },
    mentalOperation: item.mentalOperation,
    evidence: item.responseVariants[0]?.scoringCriteria.map((criterion) => criterion.criterion) ?? [],
    exampleInstruction: item.exampleInstruction,
    responseVariants: item.responseVariants.map((variant) => ({
      formatId: variant.responseFormatId,
      label: formatLabel(variant.responseFormatId),
      instruction: variant.instruction,
      expectedAnswer: variant.expectedAnswer,
      scoringCriteria: variant.scoringCriteria,
    })),
    environment: item.evaluationEnvironment,
    environmentLabel: environmentLabels[item.evaluationEnvironment],
    scoringApproach: item.scoringApproach,
    scoringApproachLabel: scoringLabels[item.scoringApproach],
    examTypeLabels: item.suitableExamTypes.map((type) => examTypeLabels[type]),
    ordinaryPaperQuestionEligible: item.ordinaryPaperQuestionEligible,
    requiresMultipleApplications: item.requiresMultipleApplications,
    speechModeLabels: item.speechMode ? [speechLabels[item.speechMode]] : [],
    performanceCriteria: [],
    notices: templateNotices(outcome, skill.id, item.id, item.evaluationEnvironment, item.ordinaryPaperQuestionEligible, item.requiresMultipleApplications),
  };
}

export const reviewOutcomeSummaries: OutcomeSummary[] = officialGradeFiveOutcomes.map((outcome) => {
  const resolution = resolveSkillsForOutcome(outcome.code);
  return {
    code: outcome.code,
    title: outcome.title,
    fieldSkill: outcome.fieldSkill,
    context: outcome.assessmentContext,
    layer: resolution.layer === "pilot" ? "detailed" : "base",
    skillCount: resolution.selectedSkills.length,
    templateCount: resolveTaskTemplatesForOutcome(outcome.code).length,
  };
});

export const reviewFieldSkills = [...new Set(officialGradeFiveOutcomes.map((outcome) => outcome.fieldSkill))];

const fold = (value: string) => value.toLocaleLowerCase("tr-TR");

export function filterOutcomeSummaries(query: string, fieldSkill: string, detailedOnly: boolean): OutcomeSummary[] {
  const needle = fold(query.trim());
  return reviewOutcomeSummaries.filter((item) => {
    if (fieldSkill !== "all" && item.fieldSkill !== fieldSkill) return false;
    if (detailedOnly && item.layer !== "detailed") return false;
    return !needle || fold(`${item.code} ${item.title} ${item.fieldSkill}`).includes(needle);
  });
}

export function reviewOutcome(code: string): OutcomeReview | undefined {
  const outcome = officialGradeFiveOutcomes.find((item) => item.code === code);
  if (!outcome) return undefined;
  const resolution = resolveSkillsForOutcome(code);
  const skills: ReviewSkill[] = resolution.selectedSkills.map((resolved) => {
    const skill = normalizeSkill(resolved);
    const templates = resolveTaskTemplatesForSkill(skill.id).map((entry) => normalizeTemplate(entry, outcome, skill));
    return { ...skill, notices: skillNotices(skill, outcome), templates };
  });
  const notices: ReviewNotice[] = [];
  if (skills.some((skill) => skill.templates.some((template) => !template.ordinaryPaperQuestionEligible))) {
    notices.push({
      id: "performance-environment",
      tone: "warning",
      title: "Performans veya süreç gözlemi gerektirir",
      text: `Bu çıktının görevlerinin bir kısmı (${[...new Set(skills.flatMap((skill) => skill.templates.filter((template) => !template.ordinaryPaperQuestionEligible).map((template) => template.environmentLabel)))].join(", ")}) kâğıt üzerinde sıradan soru olarak uygun değildir.`,
    });
  }
  if (code === "T.O.5.2") {
    notices.push({
      id: "no-numeric-norm",
      tone: "info",
      title: "Sayısal hız normu yoktur",
      text: "Programda okuma hızı için sayı verilmez; hız 'normal konuşma hızına yakın' olarak tanımlanır. Ölçütler öğretmenin rubriğine veya ölçeğine bağlıdır ve okuma türü ile noktalama işaretlerine göre vurgu, tonlama ve duraklama sesli okumada gözlenir.",
    });
  }
  if (/söz varlığı/iu.test(outcome.title) && code !== "T.O.5.5") notices.push(vocabularyNotice("Bu çıktı söz varlığıyla ilgilidir."));
  if (outcome.assessmentContext === "speaking") notices.push({ id: "speaking", tone: "info", title: "Konuşma performansı", text: "Konuşma çıktıları sözlü üretim ve sözlü etkileşim kipleriyle gözlenir; yazılı soru olarak uygulanmaz." });
  if (outcome.assessmentContext === "listening-viewing") notices.push({ id: "listening", tone: "info", title: "Dinleme/izleme materyali gerekir", text: "Bu çıktının görevleri ses veya görüntü materyaline dayanır; yazılı metinle ikame edilmez." });
  if (resolution.layer !== "pilot") notices.push({ id: "base-layer", tone: "info", title: "Ayrıntılı katman henüz yok", text: "Bu çıktı için henüz ayrıntılı alt beceri tanımlanmadı; temel taslak kayıtlar gösteriliyor." });
  return {
    outcome,
    layer: resolution.layer === "pilot" ? "detailed" : "base",
    suppressedBaseSkillCount: resolution.layer === "pilot" ? resolution.suppressedBaseSkillIds.length : 0,
    skills,
    notices,
  };
}
