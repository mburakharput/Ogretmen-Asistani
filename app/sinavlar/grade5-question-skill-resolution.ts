import legacyProfiles from "./grade5-outcome-skills.json";
import {reviewedReadingSkills,reviewedReadingTasks} from './reviewed-reading-catalog';
import {
  teacherDesignedGradeFiveSkills,
  teacherDesignedGradeFiveTaskDesigns,
  type QuestionTaskDesign,
  type TeacherDesignedOutcomeSkill,
} from "./grade5-question-variety-catalog";
import {
  gradeFivePilotSkills as pilotBatchSkills,
  gradeFivePilotTaskDrafts as pilotBatchTaskDrafts,
  pilotLegacySkillRelations as pilotBatchRelations,
  type LegacySkillRelation,
  type PilotSkill,
  type PilotTaskDraft,
} from "./grade5-question-variety-pilot";
import {
  gradeFiveReadingProcessSkills,
  gradeFiveReadingProcessTaskDrafts,
  readingProcessLegacySkillRelations,
} from "./grade5-question-variety-reading-process";

// Ayrıntılı katmanlar (pilot + okuma süreci) tek kaynak gibi çözülür; temel katmanla çift seçim engellenir.
const gradeFivePilotSkills: PilotSkill[] = [...pilotBatchSkills, ...gradeFiveReadingProcessSkills];
const gradeFivePilotTaskDrafts: PilotTaskDraft[] = [...pilotBatchTaskDrafts, ...gradeFiveReadingProcessTaskDrafts];
const pilotLegacySkillRelations: LegacySkillRelation[] = [...pilotBatchRelations, ...readingProcessLegacySkillRelations];

export type SkillResolutionLayer = "pilot" | "base" | "legacy" | "none";
export type ResolvedSkill = PilotSkill | TeacherDesignedOutcomeSkill | {
  id: string;
  outcomeCode: string;
  layer: "legacy";
  name: string;
  measurableBehavior: string;
  status: "teacher-draft";
  sourceTemplateExamples: string[];
};
export type ResolvedTaskTemplate =
  | {
      layer: "pilot";
      template: PilotTaskDraft;
      requestedSkillId?: string;
      scopeRelation?: LegacySkillRelation["relation"];
      scopeConstraint?: string;
    }
  | { layer: "base"; template: QuestionTaskDesign };

export type SkillResolution = {
  requestedId?: string;
  outcomeCode: string;
  layer: SkillResolutionLayer;
  relation?: LegacySkillRelation["relation"];
  selectedSkills: ResolvedSkill[];
  relatedPilotSkillIds: string[];
  suppressedBaseSkillIds: string[];
  reason: "pilot-preferred" | "pilot-direct" | "equivalent" | "refined-into" | "legacy-scope-preserved" | "base-fallback" | "not-found";
};

const legacySkills = legacyProfiles.flatMap((entry) => entry.skills.map((skill) => ({
  ...skill,
  outcomeCode: entry.outcomeCode,
  layer: "legacy" as const,
  status: "teacher-draft" as const,
})));

function relationFor(skillId: string) {
  return pilotLegacySkillRelations.find((relation) => relation.legacySkillId === skillId);
}

function pilotSkillsForIds(ids: string[]) {
  const idSet = new Set(ids);
  return gradeFivePilotSkills.filter((skill) => idSet.has(skill.id));
}

export function resolveSkillsForOutcome(outcomeCode: string): SkillResolution {
  // The reviewed written-reading catalog replaces earlier reading templates only where it actually has components.
  // T.O.5.2 is reading fluency assessed by observation; keep its performance/process pilot tasks.
  const reviewed = reviewedReadingSkills.filter(skill => skill.outcomeCode === outcomeCode);
  if (reviewed.length) return {
    outcomeCode, layer: 'pilot', selectedSkills: reviewed,
    relatedPilotSkillIds: reviewed.map(skill => skill.id),
    suppressedBaseSkillIds: teacherDesignedGradeFiveSkills.filter(skill => skill.outcomeCode === outcomeCode).map(skill => skill.id),
    reason: 'pilot-preferred',
  };
  const pilot = gradeFivePilotSkills.filter((skill) => skill.outcomeCode === outcomeCode);
  const base = teacherDesignedGradeFiveSkills.filter((skill) => skill.outcomeCode === outcomeCode);
  if (pilot.length) {
    return {
      outcomeCode,
      layer: "pilot",
      selectedSkills: pilot,
      relatedPilotSkillIds: pilot.map((skill) => skill.id),
      suppressedBaseSkillIds: base.map((skill) => skill.id),
      reason: "pilot-preferred",
    };
  }
  if (base.length) {
    return {
      outcomeCode,
      layer: "base",
      selectedSkills: base,
      relatedPilotSkillIds: [],
      suppressedBaseSkillIds: [],
      reason: "base-fallback",
    };
  }
  return {
    outcomeCode,
    layer: "none",
    selectedSkills: [],
    relatedPilotSkillIds: [],
    suppressedBaseSkillIds: [],
    reason: "not-found",
  };
}

export function resolveSkillId(skillId: string): SkillResolution {
  const reviewed = reviewedReadingSkills.find(s=>s.id===skillId);
  if(reviewed) return {requestedId:skillId,outcomeCode:reviewed.outcomeCode,layer:'pilot',selectedSkills:[reviewed],relatedPilotSkillIds:[reviewed.id],suppressedBaseSkillIds:[],reason:'pilot-direct'};
  const directPilot = gradeFivePilotSkills.find((skill) => skill.id === skillId);
  if (directPilot) {
    return {
      requestedId: skillId,
      outcomeCode: directPilot.outcomeCode,
      layer: "pilot",
      selectedSkills: [directPilot],
      relatedPilotSkillIds: [directPilot.id],
      suppressedBaseSkillIds: directPilot.priorVarietySkillIds,
      reason: "pilot-direct",
    };
  }

  const relation = relationFor(skillId);
  if (relation?.relation === "subset-of") {
    const legacy = legacySkills.find((skill) => skill.id === skillId);
    const outcomeCode = legacy?.outcomeCode
      ?? teacherDesignedGradeFiveSkills.find((skill) => skill.id === skillId)?.outcomeCode
      ?? "";
    if (legacy) {
      return {
        requestedId: skillId,
        outcomeCode,
        layer: "legacy",
        relation: relation.relation,
        selectedSkills: [legacy],
        relatedPilotSkillIds: relation.pilotSkillIds,
        suppressedBaseSkillIds: [],
        reason: "legacy-scope-preserved",
      };
    }
  }

  if (relation && (relation.relation === "equivalent" || relation.relation === "refined-into")) {
    const pilots = pilotSkillsForIds(relation.pilotSkillIds);
    const outcomeCode = pilots[0]?.outcomeCode
      ?? teacherDesignedGradeFiveSkills.find((skill) => skill.id === skillId)?.outcomeCode
      ?? legacySkills.find((skill) => skill.id === skillId)?.outcomeCode
      ?? "";
    if (pilots.length) {
      return {
        requestedId: skillId,
        outcomeCode,
        layer: "pilot",
        relation: relation.relation,
        selectedSkills: pilots,
        relatedPilotSkillIds: pilots.map((skill) => skill.id),
        suppressedBaseSkillIds: [skillId],
        reason: relation.relation,
      };
    }
  }

  const base = teacherDesignedGradeFiveSkills.find((skill) => skill.id === skillId);
  if (base) {
    return {
      requestedId: skillId,
      outcomeCode: base.outcomeCode,
      layer: "base",
      selectedSkills: [base],
      relatedPilotSkillIds: [],
      suppressedBaseSkillIds: [],
      reason: "base-fallback",
    };
  }

  const legacy = legacySkills.find((skill) => skill.id === skillId);
  if (legacy) {
    return {
      requestedId: skillId,
      outcomeCode: legacy.outcomeCode,
      layer: "legacy",
      selectedSkills: [legacy],
      relatedPilotSkillIds: [],
      suppressedBaseSkillIds: [],
      reason: "legacy-scope-preserved",
    };
  }

  return {
    requestedId: skillId,
    outcomeCode: "",
    layer: "none",
    selectedSkills: [],
    relatedPilotSkillIds: [],
    suppressedBaseSkillIds: [],
    reason: "not-found",
  };
}

export function resolveTaskTemplatesForOutcome(outcomeCode: string): ResolvedTaskTemplate[] {
  const reviewed = reviewedReadingTasks.filter(task => task.outcomeCode === outcomeCode);
  if (reviewed.length) return reviewed.map(template => ({ layer: 'pilot' as const, template }));
  const pilotSkills = gradeFivePilotSkills.filter((skill) => skill.outcomeCode === outcomeCode);
  if (pilotSkills.length) {
    const skillIds = new Set(pilotSkills.map((skill) => skill.id));
    return gradeFivePilotTaskDrafts
      .filter((template) => skillIds.has(template.pilotSkillId))
      .map((template) => ({ layer: "pilot" as const, template }));
  }
  return teacherDesignedGradeFiveTaskDesigns
    .filter((template) => template.outcomeCode === outcomeCode)
    .map((template) => ({ layer: "base" as const, template }));
}

export function resolveTaskTemplatesForSkill(skillId: string): ResolvedTaskTemplate[] {
  if(skillId.startsWith('reviewed-reading-skill:')) return reviewedReadingTasks.filter(t=>t.pilotSkillId===skillId).map(template=>({layer:'pilot' as const,template}));
  const resolution = resolveSkillId(skillId);
  if (resolution.layer === "legacy" && resolution.relation === "subset-of") {
    const legacy = legacySkills.find((skill) => skill.id === skillId);
    const pilotIds = new Set(resolution.relatedPilotSkillIds);
    if (!legacy) return [];
    return gradeFivePilotTaskDrafts
      .filter((template) => pilotIds.has(template.pilotSkillId))
      .map((template) => ({
        layer: "pilot" as const,
        template,
        requestedSkillId: skillId,
        scopeRelation: "subset-of" as const,
        scopeConstraint: legacy.measurableBehavior,
      }));
  }
  if (resolution.layer === "pilot") {
    const skillIds = new Set(resolution.selectedSkills.map((skill) => skill.id));
    return gradeFivePilotTaskDrafts
      .filter((template) => skillIds.has(template.pilotSkillId))
      .map((template) => ({ layer: "pilot" as const, template }));
  }
  if (resolution.layer === "base") {
    return teacherDesignedGradeFiveTaskDesigns
      .filter((template) => template.skillId === skillId)
      .map((template) => ({ layer: "base" as const, template }));
  }
  return [];
}

// Compatibility lookup for reading old account records only; never a generation fallback.
export function historicalTaskBinding(outcomeCode:string,taskId:string):ResolvedTaskTemplate|undefined {
  const pilot=gradeFivePilotTaskDrafts.find(t=>t.outcomeCode===outcomeCode&&t.id===taskId);
  if(pilot)return {layer:'pilot',template:pilot};
  const base=teacherDesignedGradeFiveTaskDesigns.find(t=>t.outcomeCode===outcomeCode&&t.id===taskId);
  return base?{layer:'base',template:base}:undefined;
}
