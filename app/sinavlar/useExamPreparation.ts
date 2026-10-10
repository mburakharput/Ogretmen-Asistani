"use client";
import useAccountPreference from "./usePreparationPreference";
import { preparationCheck, type PreparationContext } from "./exam-preparation";
import { scenarioCatalogKey, validScenarioCatalog, eligibleScenarios, type ScenarioCatalog } from "./meb-scenario-catalog-model";
import { teachingKey, type ClassTeachingRecords } from "./teaching-outcomes-model";
export default function useExamPreparation(context: PreparationContext, enabled = true) {
  const catalog = useAccountPreference<ScenarioCatalog>(enabled ? scenarioCatalogKey : null);
  const teaching = useAccountPreference<ClassTeachingRecords>(enabled ? teachingKey(context.classId) : null);
  const scenarios = catalog.ready && validScenarioCatalog(catalog.value) ? eligibleScenarios(catalog.value, context) : [];
  let problem = "Hazırlık kayıtları yükleniyor…";
  let checked: ReturnType<typeof preparationCheck> | null = null;
  if (catalog.ready && teaching.ready) {
    try { checked = preparationCheck(context, catalog.value, teaching.value); problem = ""; }
    catch (error) { problem = error instanceof Error ? error.message : "Kapsam doğrulanamadı."; }
  }
  return { scenarios, checked, problem: !enabled ? "" : catalog.message && !catalog.ready ? catalog.message : teaching.message && !teaching.ready ? teaching.message : problem };
}
