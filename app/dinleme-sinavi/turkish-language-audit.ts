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
  category: "yazim" | "uslup" | "soru";
};

type Rule = {
  pattern: RegExp;
  replacement?: string;
  label: string;
  reason: string;
  category: TurkishAuditFinding["category"];
};

const rules: Rule[] = [
  {pattern: /(?<![\p{L}\p{N}_])bir\s+çok(?![\p{L}\p{N}_])/giu,replacement:"birçok",label:"Birleşik yazım",reason:"“Birçok” bitişik yazılır.",category:"yazim"},
  {pattern: /(?<![\p{L}\p{N}_])bir\s+kaç(?![\p{L}\p{N}_])/giu,replacement:"birkaç",label:"Birleşik yazım",reason:"“Birkaç” bitişik yazılır.",category:"yazim"},
  {pattern: /(?<![\p{L}\p{N}_])herşey(?![\p{L}\p{N}_])/giu,replacement:"her şey",label:"Ayrı yazım",reason:"“Her şey” ayrı yazılır.",category:"yazim"},
  {pattern: /(?<![\p{L}\p{N}_])hiçbirşey(?![\p{L}\p{N}_])/giu,replacement:"hiçbir şey",label:"Ayrı yazım",reason:"“Hiçbir şey” ayrı yazılır.",category:"yazim"},
  {pattern: /(?<![\p{L}\p{N}_])yada(?![\p{L}\p{N}_])/giu,replacement:"ya da",label:"Ayrı yazım",reason:"“Ya da” ayrı yazılır.",category:"yazim"},
  {pattern: /(?<![\p{L}\p{N}_])yanısıra(?![\p{L}\p{N}_])/giu,replacement:"yanı sıra",label:"Ayrı yazım",reason:"“Yanı sıra” ayrı yazılır.",category:"yazim"},
  {pattern: /(?<![\p{L}\p{N}_])ard\s+arda(?![\p{L}\p{N}_])/giu,replacement:"art arda",label:"Yazım önerisi",reason:"Doğru yazım “art arda”dır.",category:"yazim"},
  // Sınırlı, yüksek güvenli sık görülen yazım hataları. Genel sözlük denetimi değildir.
  {pattern: /(?<![\p{L}\p{N}_])herkez(?![\p{L}\p{N}_])/giu,replacement:"herkes",label:"Yazım yanlışı",reason:"Doğru yazım “herkes”tir.",category:"yazim"},
  {pattern: /(?<![\p{L}\p{N}_])yalnış(?![\p{L}\p{N}_])/giu,replacement:"yanlış",label:"Yazım yanlışı",reason:"Doğru yazım “yanlış”tır.",category:"yazim"},
  {pattern: /(?<![\p{L}\p{N}_])yanlız(?![\p{L}\p{N}_])/giu,replacement:"yalnız",label:"Yazım yanlışı",reason:"Doğru yazım “yalnız”dır.",category:"yazim"},
  {pattern: /(?<![\p{L}\p{N}_])şöför(?![\p{L}\p{N}_])/giu,replacement:"şoför",label:"Yazım yanlışı",reason:"Doğru yazım “şoför”dür.",category:"yazim"},
  {pattern: /(?<![\p{L}\p{N}_])malesef(?![\p{L}\p{N}_])/giu,replacement:"maalesef",label:"Yazım yanlışı",reason:"Doğru yazım “maalesef”tir.",category:"yazim"},
  {pattern: /(?<![\p{L}\p{N}_])şuan(?![\p{L}\p{N}_])/giu,replacement:"şu an",label:"Ayrı yazım",reason:"“Şu an” ayrı yazılır.",category:"yazim"},
  {pattern: /(?<![\p{L}\p{N}_])birşey(?![\p{L}\p{N}_])/giu,replacement:"bir şey",label:"Ayrı yazım",reason:"“Bir şey” ayrı yazılır.",category:"yazim"},
  {pattern: /(?<![\p{L}\p{N}_])hiçkimse(?![\p{L}\p{N}_])/giu,replacement:"hiç kimse",label:"Ayrı yazım",reason:"“Hiç kimse” ayrı yazılır.",category:"yazim"},
  {pattern: /(?<![\p{L}\p{N}_])pekçok(?![\p{L}\p{N}_])/giu,replacement:"pek çok",label:"Ayrı yazım",reason:"“Pek çok” ayrı yazılır.",category:"yazim"},
  {pattern: /(?<![\p{L}\p{N}_])bu\s+bağlamda(?![\p{L}\p{N}_])/giu,label:"Ağır geçiş ifadesi",reason:"Öğrencinin ilk okumada anlaması için daha doğrudan bir cümle kurulabilir. Bağlamı kontrol edin.",category:"uslup"},
  {pattern: /(?<![\p{L}\p{N}_])söz\s+konusu(?![\p{L}\p{N}_])/giu,label:"Soyut ifade",reason:"Hangi olaydan ya da nesneden söz edildiğini açıkça yazmayı değerlendirin.",category:"uslup"},
  {pattern: /(?<![\p{L}\p{N}_])günümüzün\s+hızla\s+değişen(?![\p{L}\p{N}_])/giu,label:"Kalıplaşmış giriş",reason:"Sınav metnine doğrudan konuyla başlamak daha anlaşılır olabilir.",category:"uslup"},
  {pattern: /(?<![\p{L}\p{N}_])belirtmek\s+gerekir\s+ki(?![\p{L}\p{N}_])/giu,label:"Gereksiz giriş",reason:"Asıl bilgiyi doğrudan veren daha kısa bir cümle düşünülebilir.",category:"uslup"},
];

function matchCasing(original: string, suggestion?: string): string | undefined {
  if (!suggestion) return undefined;
  const letters=original.replace(/[^\p{L}]/gu,"");
  if (!letters) return suggestion;
  if (letters===letters.toLocaleUpperCase("tr-TR")) return suggestion.toLocaleUpperCase("tr-TR");
  const first=original[0];
  if (first===first.toLocaleUpperCase("tr-TR") && first!==first.toLocaleLowerCase("tr-TR")) {
    return suggestion[0].toLocaleUpperCase("tr-TR")+suggestion.slice(1);
  }
  return suggestion;
}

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
        suggestion:matchCasing(original,rule.replacement),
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
