import type { Question } from "./model";

export function writingLast(questions: Question[]): Question[] {
  const groups: Question[][] = [];
  const shared = new Map<string, Question[]>();

  for (const question of questions) {
    const legacy = question.text.match(
      /^Ortak okuma metni:\s*\n([\s\S]+?)\n\s*\n([\s\S]+)$/iu
    );

    const passage =
      question.sharedPassage?.text.trim() ||
      legacy?.[1]?.trim();

    const key = passage
      ? JSON.stringify([
          question.sharedPassage?.id || "legacy",
          passage.replace(/\s+/g, " "),
        ])
      : undefined;

    let group = key ? shared.get(key) : undefined;

    if (!group) {
      group = [];
      groups.push(group);
      if (key) shared.set(key, group);
    }

    group.push(question);
  }

  function writing(question: Question): boolean {
    const legacy = question.text.match(
      /^Ortak okuma metni:\s*\n([\s\S]+?)\n\s*\n([\s\S]+)$/iu
    );

    const text = (legacy?.[2] || question.text)
      .toLocaleLowerCase("tr-TR");

    const code = question.outcome.trim();

    // Yazma yöntemi ve yaratıcı yazma kazanımları.
    if (/^T\.Y\.\d+\.(2|5)$/.test(code)) return true;

    // “Cevabı yazınız” gibi kısa cevapları sona taşımaz.
    return /(?:metin|hikâye|hikaye|öykü|masal|şiir|paragraf|yazı|kompozisyon)[\s\S]{0,100}(?:yazınız|yazın\b|oluşturunuz|oluşturun\b|tamamlayınız|tamamlayın\b|devam ettir)/u.test(text);
  }

  const normal = groups.filter(
    (group) => !group.some(writing)
  );

  const final = groups.filter(
    (group) => group.some(writing)
  );

  return [...normal, ...final].flat();
}