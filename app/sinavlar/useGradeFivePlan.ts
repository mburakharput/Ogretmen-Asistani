"use client";
import { useState } from "react";
import useAccountPreference from "./useAccountPreference";
import { validScope, yearKey, type PlanReference, type PlanScope } from "../planlama/plan-scope";

type Archive = { version: 1; plans: PlanReference[] };

// 5. sınıf Türkçe yıllık planı: yalnızca mevcut plan kayıtlarını okur, hiçbir şey yazmaz.
export default function useGradeFivePlan(year: string) {
  const archive = useAccountPreference<Archive>("annual-turkish-plans-v1");
  const [planId, setPlanId] = useState("");
  const archiveValid = archive.value === null || (archive.value?.version === 1 && Array.isArray(archive.value.plans));
  const plans = archiveValid
    ? (archive.value?.plans ?? []).filter((item) => item && typeof item.fileId === "string" && typeof item.title === "string" && typeof item.year === "string" && item.grade === 5 && item.subject === "Türkçe" && yearKey(item.year) === yearKey(year))
    : [];
  const reference = plans.find((item) => item.fileId === planId) ?? (planId === "" && plans.length === 1 ? plans[0] : undefined);
  const scope = useAccountPreference<PlanScope>("annual-plan-content-v1:" + (reference?.fileId ?? "none"));
  const plan = reference && scope.ready && validScope(scope.value) && scope.value.fileId === reference.fileId && scope.value.grade === 5 && yearKey(scope.value.year) === yearKey(year) ? scope.value : null;
  const problem = !archiveValid ? "Plan listesi okunamadı." : reference && scope.ready && !plan ? "Seçilen planın hafta/kazanım içeriği hazır değil. Yıllık Planlar ekranında kapsamı kaydedin." : "";
  return { plans, planId: reference?.fileId ?? "", setPlanId, plan, ready: archive.ready && (!reference || scope.ready), loading: !archive.ready || (!!reference && !scope.ready), problem, message: archive.message };
}
