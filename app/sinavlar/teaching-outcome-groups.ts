import { calendarEvents, verifiedSchoolYear } from "../data/work-calendar";
import { planTimeRanges, yearKey, type PlanScope, type PlanWeek } from "../planlama/plan-scope";
export type OutcomeGroup = { id: string; term: 1 | 2 | null; title: string; codes: string[]; dates: string; verified: boolean };
export function teachingOutcomeGroups(codes: string[], plan: PlanScope | null, year: string): OutcomeGroup[] {
  const visible = new Set(codes), grouped = new Set<string>();
  const groups = new Map<string, OutcomeGroup & { weeks: PlanWeek[] }>();
  const knownCalendar = yearKey(year) === yearKey(verifiedSchoolYear);
  const ranges = [1, 2].map(term => ({ term: term as 1 | 2, start: calendarEvents.find(e => e.id === `term${term}-start`)?.start, end: calendarEvents.find(e => e.id === (term === 2 ? "year-end" : "term1-end"))?.end }));
  if (plan && plan.grade === 5 && yearKey(plan.year) === yearKey(year)) {
    for (const week of [...plan.weeks].sort((a, b) => a.start.localeCompare(b.start))) {
      const terms = knownCalendar ? ranges.filter(r => r.start && r.end && week.start <= r.end && week.end >= r.start).map(r => r.term) : [];
      const actualTerms: Array<1 | 2 | null> = terms.length ? terms : [null];
      const themes = plan.themes.filter(t => week.themeIds.includes(t.id));
      const sources = themes.length ? themes.map(t => ({ id: t.id, title: t.title, codes: week.explicit ? week.outcomes : t.outcomes, verified: week.explicit || t.verified })) : week.explicit ? [{ id: "weekly", title: "Haftaya özel çıktılar · tema belirtilmemiş", codes: week.outcomes, verified: true }] : [];
      for (const term of actualTerms) for (const source of sources) {
        const matching = source.codes.filter(code => visible.has(code));
        if (!matching.length) continue;
        const id = `${term ?? "unknown"}:${source.id}`;
        const group = groups.get(id) ?? { id, term, title: source.title, codes: [], dates: "", verified: true, weeks: [] };
        group.codes = [...new Set([...group.codes, ...matching])]; group.verified &&= source.verified;
        if (!group.weeks.some(w => w.id === week.id)) group.weeks.push(week);
        groups.set(id, group); matching.forEach(code => grouped.add(code));
      }
    }
  }
  const result: OutcomeGroup[] = [...groups.values()].map(({ weeks, ...group }) => ({ ...group, dates: planTimeRanges(weeks) }));
  const unmapped = codes.filter(code => !grouped.has(code));
  if (unmapped.length) result.push({ id: "unmapped", term: null, title: plan ? "Planda dönem/tema eşleşmesi bulunmayan çıktılar" : "Dönem ve temaları görmek için yıllık plan seçin", codes: unmapped, dates: "", verified: false });
  return result;
}
