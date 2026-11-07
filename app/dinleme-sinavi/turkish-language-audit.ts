/**
 * Öğretmen onaylı, çevrimdışı Türkçe anlatım denetimi.
 * İlham: yucezerey/turkish-anti-ai-skill (MIT, Yüce Zerey, 2026).
 * Bu modül AI yazarlığı, okuma düzeyi veya cevap doğruluğu tespiti yapmaz.
 */
export type TurkishAuditFinding = {
  id: string;
  start: number;
  end: number;
  original: string;
  suggestion?: string;
  label: string;
  reason: string;
  category: "yazim" | "uslup";
};

type Rule = {
  pattern: RegExp;
  replacement?: string;
  label: string;
  reason: string;
  category: TurkishAuditFinding["category"];
};

const rules: Rule[] = [
  {pattern: /\bbir\s+çok\b/giu,replacement:"birçok",label:"Birleşik yazım",reason:"“Birçok” bitişik yazılır.",category:"yazim"},
  {pattern: /\bbir\s+kaç\b/giu,replacement:"birkaç",label:"Birleşik yazım",reason:"“Birkaç” bitişik yazılır.",category:"yazim"},
  {pattern: /\bherşey\b/giu,replacement:"her şey",label:"Ayrı yazım",reason:"“Her şey” ayrı yazılır.",category:"yazim"},
  {pattern: /\bhiçbirşey\b/giu,replacement:"hiçbir şey",label:"Ayrı yazım",reason:"“Hiçbir şey” ayrı yazılır.",category:"yazim"},
  {pattern: /\byada\b/giu,replacement:"ya da",label:"Ayrı yazım",reason:"“Ya da” ayrı yazılır.",category:"yazim"},
  {pattern: /\byanısıra\b/giu,replacement:"yanı sıra",label:"Ayrı yazım",reason:"“Yanı sıra” ayrı yazılır.",category:"yazim"},
  {pattern: /\bard\s+arda\b/giu,replacement:"art arda",label:"Yazım önerisi",reason:"Doğru yazım “art arda”dır.",category:"yazim"},
  {pattern: /\bbu\s+bağlamda\b/giu,label:"Ağır geçiş ifadesi",reason:"Öğrencinin ilk okumada anlaması için daha doğrudan bir cümle kurulabilir. Bağlamı kontrol edin.",category:"uslup"},
  {pattern: /\bsöz\s+konusu\b/giu,label:"Soyut ifade",reason:"Hangi olaydan ya da nesneden söz edildiğini açıkça yazmayı değerlendirin.",category:"uslup"},
  {pattern: /\bgünümüzün\s+hızla\s+değişen\b/giu,label:"Kalıplaşmış giriş",reason:"Sınav metnine doğrudan konuyla başlamak daha anlaşılır olabilir.",category:"uslup"},
  {pattern: /\bbelirtmek\s+gerekir\s+ki\b/giu,label:"Gereksiz giriş",reason:"Asıl bilgiyi doğrudan veren daha kısa bir cümle düşünülebilir.",category:"uslup"},
];

export function auditTurkish(text: string): TurkishAuditFinding[] {
  if (!text.trim() || text.length > 30000) return [];
  const hits: TurkishAuditFinding[] = [];
  for (const [ruleIndex,rule] of rules.entries()) {
    for (const match of text.matchAll(rule.pattern)) {
      const start = match.index ?? 0;
      const original = match[0];
      // Çakışan işaretlemeleri kullanıcıya iki kez sunma.
      if (hits.some(hit => start < hit.end && start + original.length > hit.start)) continue;
      hits.push({
        id: `${ruleIndex}:${start}:${original}`,
        start,end:start+original.length,original,
        suggestion:rule.replacement,
        label:rule.label,reason:rule.reason,category:rule.category
      });
    }
  }
  return hits.sort((a,b)=>a.start-b.start);
}

/** Eski sonuç yanlış metne uygulanamaz; hiçbir kaydı kendiliğinden değiştirmez. */
export function applyTurkishSuggestion(text: string, finding: TurkishAuditFinding): string | null {
  if (!finding.suggestion || text.slice(finding.start,finding.end)!==finding.original) return null;
  return text.slice(0,finding.start)+finding.suggestion+text.slice(finding.end);
}
