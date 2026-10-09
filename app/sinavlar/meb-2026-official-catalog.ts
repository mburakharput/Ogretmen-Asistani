import catalog from "./meb-2026-grade5-official-catalog.json";

export type OfficialFieldCode = "T.D" | "T.O" | "T.K" | "T.Y";
export type AssessmentContext = "written" | "listening-viewing" | "speaking";
export type SpeechMode = "oral-production" | "oral-interaction";

export type OfficialSource = {
  document: string;
  year: 2026;
  pdfPage: number;
  url: string;
};

export type OfficialProcessComponent = {
  id: string;
  letter: string;
  text: string;
};

export type OfficialGradeFiveOutcome = {
  code: string;
  grade: 5;
  title: string;
  fieldSkill: string;
  assessmentContext: AssessmentContext;
  communicationModes?: SpeechMode[];
  processComponents: OfficialProcessComponent[];
  gradeSpecificExplanation?: string;
  source: OfficialSource;
};

export type OfficialLanguageStructure = {
  code: string;
  grade: 5;
  category: "understanding" | "expression";
  officialText: string;
  source: OfficialSource;
  assessmentPolicy: "supporting-content-only";
  independentlyAssessed: false;
};

export type TeacherDesignedSkillLink = {
  layer: "teacher-designed";
  outcomeCode: string;
  processComponentIds?: string[];
  questionTypeIds?: string[];
};

export type OfficialCatalogBundle = {
  schemaVersion: 1;
  source: {
    document: string;
    year: 2026;
    pdfPath: string;
    url: string;
  };
  assessmentContexts: {
    written: ["T.O.", "T.Y."];
    listeningViewing: ["T.D."];
    speaking: ["T.K."];
    speechDistinction: Array<"oral-production" | "oral-interaction" | "both" | "unclassified">;
  };
  languageStructureAssessmentRule: {
    sourcePage: 8;
    officialText: string;
    independentlyAssessed: false;
    role: "supporting-content-only";
  };
  officialLayers: {
    outcomes: OfficialGradeFiveOutcome[];
    processComponents: OfficialProcessComponent[];
    languageStructures: OfficialLanguageStructure[];
  };
  teacherDesignedLayers: {
    outcomeSkillsFile: "grade5-outcome-skills.json";
    status: "separate-from-official-source";
  };
};

export const meb2026GradeFiveCatalog = catalog as unknown as OfficialCatalogBundle;
export const officialGradeFiveOutcomes = meb2026GradeFiveCatalog.officialLayers.outcomes;
export const officialGradeFiveProcessComponents = meb2026GradeFiveCatalog.officialLayers.processComponents;
export const officialGradeFiveLanguageStructures = meb2026GradeFiveCatalog.officialLayers.languageStructures;

export function officialGradeFiveOutcome(code: string) {
  return officialGradeFiveOutcomes.find((outcome) => outcome.code === code);
}

export function officialProcessComponentsFor(code: string) {
  return officialGradeFiveOutcome(code)?.processComponents ?? [];
}

export function officialGradeFiveLanguageStructure(code: string) {
  return officialGradeFiveLanguageStructures.find((item) => item.code === code);
}