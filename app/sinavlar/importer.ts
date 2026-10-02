export type ExtractedQuestion = {
  text: string;
  points: number | null;
  outcome: string;
  hint: string;
  sourceQuestionNumber?: number;
  sharedPassage?: {
    id: string;
    text: string;
  };
};const labels: [RegExp,string][] = [
  [/ana (?:fikir|düşünce)|ana duygu|verilmek istenen mesaj/i,'Ana düşünce / ana duygu'],
  [/başlık|başlığı/i,'Metne uygun başlık'],
  [/eş anlam|zıt anlam|mecaz|gerçek anlam|terim anlam/i,'Sözcükte anlam'],
  [/noktalama|virgül|kesme işareti/i,'Noktalama'],
  [/yazım|imla|büyük harf/i,'Yazım kuralları'],
  [/hikâye unsurları|olay örgüsü|yer.*zaman.*kiş/i,'Hikâye unsurları'],
  [/karşılaştır|çıkarım|çıkarılabilir|çıkarılamaz/i,'Metni yorumlama / çıkarım'],
];
export function splitQuestions(raw: string, knownCodes: string[] = []): ExtractedQuestion[] {
  const text = raw.replace(/\r\n?/g,'\n');
  // Only line-start numbered headings are boundaries; no semantic AI inference.
  const structured = /\[\[SORU:\d+\]\]/.test(text);
  const heading = structured ? /^\s*\[\[SORU:(\d+)\]\]/gm : /^\s*(?:(?:SORU|S\s*\.)\s*(\d{1,2})\s*[:.)-]?|(?:\d{1,2})\s*\.\s*SORU\b|(?:\d{1,2})\s*[.)-]\s+(?!SINIF\b|Sınıf\b|ve\s+\d))/gim;
  const matches = [...text.matchAll(heading)].filter(m => !/^\s*(?:SINIF|Sınıf)\b/iu.test(text.slice((m.index??0)+m[0].length)));
  if (!matches.length) return [];
  const end = text.search(/^\s*(?:CEVAP ANAHTARI|YANIT ANAHTARI|PUANLAMA ANAHTARI)\s*$/im);
  const usable = matches.filter(m => end < 0 || (m.index ?? 0) < end);
  const shared = new Map<number,string>();
  const bodies = usable.map((match,index) => {
    const start = (match.index ?? 0) + match[0].length;
    const stop = usable[index+1]?.index ?? (end < 0 ? text.length : end);
    let body = text.slice(start,stop).trim();
    // Shared reading passage is often placed before "2. ve 3. soruyu...".
    const reference = /(?:^|\n)\s*(\d+)\.\s*ve\s*(\d+)\.\s*soruyu[^\n]*/iu.exec(body);
    if(reference) {
      const before=body.slice(0,reference.index).trimEnd();
      const split=before.lastIndexOf('\n\n');
      if(split>=0) {
        const context=before.slice(split+2).trim();
        if(context.length>80) {
          shared.set(Number(reference[1]),context);shared.set(Number(reference[2]),context);
          body=before.slice(0,split).trim()+'\n'+body.slice(reference.index+reference[0].length).trim();
        }
      }
    }
    return body;
  });
  return bodies.map((original,index) => {
    const questionNumber=structured ? Number(usable[index][1]) : index+1;
    const context=shared.get(questionNumber);
    const body = original;
    const pointMatch = body.match(/(?:\(\s*|\b)(\d{1,3})\s*(?:puan|p\s*\.)/i);
    const points = pointMatch ? Number(pointMatch[1]) : null;
    const explicit=body.match(/(?:Öğrenme Çıktısı|Kazanım)\s*:\s*(T\.(?:[A-ZÇĞİÖŞÜ]\.)?\d+\.\d+)\.?/iu)?.[1];
    const found = knownCodes.filter(code => {
      const escaped = code.replace(/[.*+?^${}()|[\]\\]/g,'\\$&');
      return new RegExp(`(?<![\\w.])${escaped}(?![\\w.])`,'u').test(body);
    });
    return {
      text: body,
      points:
        points !== null && points > 0 && points <= 100
          ? points
          : null,
      outcome:
        explicit ?? (found.length === 1 ? found[0] : ""),
      hint:
        labels.find(([pattern]) => pattern.test(body))?.[1] ?? "",
      sourceQuestionNumber: questionNumber,
      sharedPassage: context
        ? {
            id: `shared-${[...shared.entries()]
              .filter(([, passage]) => passage === context)
              .map(([number]) => number)
              .sort((a, b) => a - b)
              .join("-")}`,
            text: context,
          }
        : undefined,
    };  }).filter(q => q.text.length>5).slice(0,100);
}
