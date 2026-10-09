import { readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import * as pdfjs from "pdfjs-dist/legacy/build/pdf.mjs";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const sourcePath = path.join(root, "docs", "meb-2026-turkce-programi.pdf");
const outputPath = path.join(root, "app", "sinavlar", "meb-2026-grade5-official-catalog.json");
const sourceDocument = "2026 MEB Ortaokul Türkçe Dersi Öğretim Programı (5–8. sınıflar)";
const sourceUrl = "https://tymm.meb.gov.tr/assets/pdf/ortaokul-turkce-dersi_20260902_111157_977.pdf";
const assessmentContexts = { D: "listening-viewing", O: "written", K: "speaking", Y: "written" };

function lineText(items, descendingX = false) {
  return items.sort((left, right) => descendingX ? right.x - left.x : left.x - right.x)
    .map((item) => item.text).join(" ").replace(/\s+/gu, " ").trim();
}

function linesFrom(items, descending = false, descendingX = false) {
  const rows = new Map();
  for (const item of items) {
    const key = Math.round(item.y);
    const row = rows.get(key) ?? [];
    row.push(item);
    rows.set(key, row);
  }
  return [...rows].map(([y, row]) => ({ y, text: lineText(row, descendingX), items: row }))
    .sort((left, right) => descending ? right.y - left.y : left.y - right.y);
}

function joinWrappedLines(lines) {
  let value = "";
  for (const line of lines) {
    const next = line.trim();
    if (!next) continue;
    if (!value) value = next;
    else if (/-$/u.test(value) && /^[a-zçğıöşü]/u.test(next)) value = value.slice(0, -1) + next;
    else value += ` ${next}`;
  }
  return value.replace(/\s+/gu, " ").trim();
}

function pageItems(page, content, rotation = 270) {
  const viewport = page.getViewport({ scale: 1, rotation });
  return content.items.flatMap((item) => {
    if (!Object.hasOwn(item, "str") || !item.str.trim()) return [];
    const [x, y] = viewport.convertToViewportPoint(item.transform[4], item.transform[5]);
    return [{ x, y, font: item.fontName, text: item.str }];
  });
}

function outputRows(items) {
  const leftItems = items.filter((item) => item.x > 700);
  const processFonts = new Set(leftItems
    .filter((item) => /^[a-zçğıöşü]\)\s*/iu.test(item.text))
    .map((item) => item.font));
  const titleFontCounts = new Map();
  for (const item of leftItems) {
    if (
      processFonts.has(item.font) ||
      item.text.startsWith("ÖĞRENME ÇIKTISI") ||
      [...item.text].some((character) => character.codePointAt(0) === 0x2714)
    ) continue;
    titleFontCounts.set(item.font, (titleFontCounts.get(item.font) ?? 0) + 1);
  }
  const titleFont = [...titleFontCounts].sort((left, right) => right[1] - left[1])[0]?.[0];
  const rawTitleLines = linesFrom(leftItems.filter((item) => item.font === titleFont), true)
    .filter((line) => !line.text.startsWith("ÖĞRENME ÇIKTISI"));
  const titleLines = [];
  for (const line of rawTitleLines) {
    const previous = titleLines.at(-1);
    if (previous && previous.y - line.y < 20) {
      previous.text = joinWrappedLines([previous.text, line.text]);
    } else titleLines.push({ y: line.y, text: line.text });
  }
  const codeItems = items.flatMap((item) => {
    if (item.x < 450 || item.x > 510) return [];
    const match = item.text.match(/T\.([DOKY])\.5\.(\d+)\.?/u);
    return match ? [{ code: `T.${match[1]}.5.${match[2]}`, y: item.y }] : [];
  });
  const gradeMarkers = items.flatMap((item) => {
    if (item.x < 450 || item.x > 510) return [];
    const match = item.text.match(/T\.([DOKY])\.5\.(\d+)\.?/u);
    if (match) return [{ code: `T.${match[1]}.5.${match[2]}`, y: item.y }];
    return item.text.trim() === "*" ? [{ code: undefined, y: item.y }] : [];
  }).sort((left, right) => right.y - left.y);
  const remainingCodes = [...codeItems];
  const titleRows = titleLines.map((title, index) => {
    const lower = titleLines[index + 1]?.y ?? -Infinity;
    const codeIndex = remainingCodes.findIndex((item) => item.y < title.y + 20 && item.y > lower);
    if (codeIndex < 0) return { title, code: undefined, codeY: undefined };
    const [{ code, y }] = remainingCodes.splice(codeIndex, 1);
    return { title, code, codeY: y };
  });
  const speechMarks = items.flatMap((item) => {
    if (![...item.text].some((character) => character.codePointAt(0) === 0x2714)) return [];
    return [{ x: item.x, y: item.y }];
  });
  const descriptionLines = linesFrom(items.filter((item) => item.x > 413 && item.x < 553
    && !/T\.[DOKY]\./u.test(item.text)
    && item.text.trim() !== "*"
    && !/^\d+$/u.test(item.text.trim())
    && !item.text.startsWith("ALAN BECERİSİ:")
    && !item.text.startsWith("ÖĞRENME ÇIKTISI")), true, true);
  const descriptionBlocks = [];
  for (const line of descriptionLines) {
    const previous = descriptionBlocks.at(-1);
    if (previous && previous.at(-1).y - line.y <= 18) previous.push(line);
    else descriptionBlocks.push([line]);
  }
  const descriptionsByCode = new Map();
  for (const block of descriptionBlocks) {
    const center = (block[0].y + block.at(-1).y) / 2;
    const titleAnchors = titleRows.map((row) => ({ code: row.code, y: row.title.y }));
    const nearestAnchor = [...gradeMarkers, ...titleAnchors].reduce((nearest, anchor) =>
      Math.abs(anchor.y - center) < Math.abs(nearest.y - center) ? anchor : nearest);
    if (nearestAnchor.code) {
      const descriptions = descriptionsByCode.get(nearestAnchor.code) ?? [];
      descriptions.push(joinWrappedLines(block.map((line) => line.text)));
      descriptionsByCode.set(nearestAnchor.code, descriptions);
    }
  }
  const rows = titleRows.flatMap(({ title, code }, index) => {
    const nextTitle = titleLines[index + 1];
    const lower = nextTitle?.y ?? -Infinity;
    if (!code) return [];
    const communicationModes = code.startsWith("T.K.")
      ? [...new Set(speechMarks
          .filter((mark) => Math.abs(mark.y - title.y) <= 25)
          .flatMap((mark) => mark.x > 700 && mark.x < 780
            ? ["oral-production"]
            : mark.x > 650 && mark.x < 700 ? ["oral-interaction"] : []))]
      : undefined;
    const componentLines = linesFrom(leftItems.filter((item) =>
      processFonts.has(item.font) &&
      item.y < title.y &&
      item.y > lower &&
      !item.text.includes("Sözlü Üretim") &&
      !item.text.includes("Sözlü Etkileşim") &&
      ![...item.text].some((character) => character.codePointAt(0) === 0x2714)
    ), true);
    const componentText = joinWrappedLines(componentLines.map((line) => line.text));
    const components = [...componentText.matchAll(/(?:^|\s)([a-zçğıöşü])\)\s*/giu)];
    const processComponents = components.map((match, componentIndex) => {
      const start = match.index + match[0].length;
      const end = components[componentIndex + 1]?.index ?? componentText.length;
      const letter = match[1].toLocaleLowerCase("tr-TR");
      return { id: `${code}/${letter}`, letter, text: componentText.slice(start, end).trim() };
    });
    return {
      code,
      grade: 5,
      title: title.text,
      fieldSkill: "",
      assessmentContext: assessmentContexts[code?.split(".")[1]],
      communicationModes,
      processComponents,
      gradeSpecificExplanation: joinWrappedLines(descriptionsByCode.get(code) ?? []) || undefined,
      source: { document: sourceDocument, year: 2026, pdfPage: 0, url: sourceUrl },
    };
  });
  return { rows, unmatchedCodes: remainingCodes.map((item) => item.code) };
}

async function extractOutcomes(document) {
  const outcomes = [];
  const pageCounts = new Map();
  for (let pageNumber = 32; pageNumber <= 56; pageNumber++) {
    const page = await document.getPage(pageNumber);
    const items = pageItems(page, await page.getTextContent());
    const fieldLabel = items.find((item) => item.text.startsWith("ALAN BECERİSİ:"))?.text.replace("ALAN BECERİSİ:", "").trim();
    const { rows, unmatchedCodes } = outputRows(items);
    if (!rows.length && !unmatchedCodes.length) continue;
    if (unmatchedCodes.length) throw new Error(`PDF sayfa ${pageNumber}: eşleştirilemeyen 5. sınıf kodları ${unmatchedCodes.join(", ")}.`);
    for (const row of rows) {
      row.fieldSkill = fieldLabel;
      row.source.pdfPage = pageNumber;
      if (!row.code || !row.title || !row.fieldSkill || row.processComponents.some((component) => !component.text)) {
        throw new Error(`PDF sayfa ${pageNumber}: eksik kayıt alanı ${JSON.stringify({ code: row.code, title: row.title, fieldSkill: row.fieldSkill, processComponents: row.processComponents })}.`);
      }
      outcomes.push(row);
      pageCounts.set(pageNumber, (pageCounts.get(pageNumber) ?? 0) + 1);
    }
  }
  const expectedCounts = { "T.D.": 20, "T.O.": 22, "T.K.": 21, "T.Y.": 17 };
  for (const [prefix, expected] of Object.entries(expectedCounts)) {
    const actual = outcomes.filter((outcome) => outcome.code.startsWith(prefix)).length;
    if (actual !== expected) throw new Error(`${prefix} kayıt sayısı ${actual}; beklenen ${expected}.`);
  }
  if (outcomes.length !== 80 || new Set(outcomes.map((outcome) => outcome.code)).size !== 80) {
    throw new Error(`80 benzersiz çıktı bekleniyordu; bulunan ${outcomes.length}.`);
  }
  return { outcomes, pageCounts };
}

async function extractLanguageStructures(document) {
  const page = await document.getPage(198);
  const rows = linesFrom(pageItems(page, await page.getTextContent(), 0));
  const structures = [];
  for (const category of [
    { prefix: "DYS.DO.5.", kind: "understanding", minX: 60, maxX: 290 },
    { prefix: "DYS.KY.5.", kind: "expression", minX: 300, maxX: 580 },
  ]) {
    const codeRows = rows.filter((row) => row.text.includes(category.prefix));
    for (let index = 0; index < codeRows.length; index++) {
      const current = codeRows[index];
      const number = current.text.match(new RegExp(`${category.prefix.replaceAll(".", "\\.")}(\\d+)`))?.[1];
      const nextY = codeRows[index + 1]?.y ?? Infinity;
      const contentLines = rows.filter((row) => row.y >= current.y && row.y < nextY)
        .map((row) => lineText(row.items.filter((item) => item.x >= category.minX && item.x < category.maxX && !item.text.includes("DYS."))))
        .filter(Boolean);
      const firstLine = contentLines[0]?.replace(new RegExp(`^${category.prefix.replaceAll(".", "\\.")}\\d+\\.?\\s*`), "") ?? "";
      const officialText = joinWrappedLines([firstLine, ...contentLines.slice(1)]);
      structures.push({
        code: `${category.prefix}${number}`,
        grade: 5,
        category: category.kind,
        officialText,
        source: { document: sourceDocument, year: 2026, pdfPage: 198, url: sourceUrl },
        assessmentPolicy: "supporting-content-only",
        independentlyAssessed: false,
      });
    }
  }
  if (structures.length !== 17 || new Set(structures.map((item) => item.code)).size !== 17) {
    throw new Error(`Ek 1'de 17 benzersiz madde bekleniyordu; bulunan ${structures.length}.`);
  }
  if (structures.some((item) => !item.officialText)) throw new Error("Ek 1'de boş resmî metin bulundu.");
  return structures;
}

const source = new Uint8Array(await readFile(sourcePath));
const document = await pdfjs.getDocument({ data: source, useSystemFonts: true }).promise;
const { outcomes, pageCounts } = await extractOutcomes(document);
const officialTextCorrections = {
  "T.K.5.9": null,
  "T.K.5.10": "Öğrenci; dinlediği/izlediği içerikler, okuduğu metinler veya günlük yaşantısından yola çıkarak karşılaştırma yapar.",
  "T.O.5.20": "Belirlenen söz varlığı unsurlarının metnin bağlamındaki anlamı; sözlük, ansiklopedi veya erişilebilir diğer kaynaklardaki anlamları üzerinde durulur. Kelime ve/veya kelime grubunun kavram alanına (eş, yakın, zıt, terim, gerçek, mecaz anlamlı kelimeler; eş sesli, çağrıştırdığı kelimeler, atasözü, deyim, kalıp sözler, ikileme, pekiştirme) giren kelime veya kelime grupları üzerinde durulur. Varsa kelime ve/veya kelime grubunun görsel karşılığının (resim, işaret, emoji vb.) tespit edilmesi sağlanır. Yabancı dillerden alınan ve dilimizde henüz yaygınlaşmamış kelimelerin Türkçelerini belirlemesi sağlanır.\nEş, yakın, zıt anlamlı ve eş sesli kelimeler; çağrıştırdığı kelimeler, atasözü, deyim, kalıp sözler, ikileme, pekiştirme.",
  "T.O.5.21": "Özetleme sürecinde öğrenci, metnin içeriğini oluşturan bilgileri dikkatle inceler. Bu bilgiler arasından, içeriğin özünü taşıyanları belirler; ayrıntı, örnek, açıklama gibi yardımcı unsurları eleyerek yalnızca metnin ana içeriğini yansıtan bilgileri seçer. Seçtiği bilgileri kronolojik sıraya ya da düşünce akışına uygun biçimde düzenler. Son olarak bu bilgileri kendi ifadeleriyle, açık, sade ve özgün bir biçimde konuşmasına veya yazısına aktarır. Böylece içerik, anlam bütünlüğü korunarak kısaltılır ve yeniden ifade edilir.",
  "T.K.5.8": "Öğrencinin sesini bilinçli ve etkili biçimde kullanma becerisini geliştirmesi beklenir. Bu doğrultuda öğrenci; nefes kontrolü, doğru telaffuz, sesin şiddetini ayarlama ve doğru vurgu-tonlama gibi temel alt becerileri yapılandırır.\nNefes kontrolünü diyafram aracılığıyla sağlar. Sesleri doğru boğumlayarak anlaşılır konuşma çalışmaları yapar. Kelimeleri doğru telaffuz eder. İşitilebilir bir ses düzeyinde, dinleyici kitlesinin büyüklüğüne ve mekâna göre sesini alçaltıp, yükselterek konuşur. Duraklayarak veya ses tonuna duygu katarak konuşma alıştırmaları yapar.",
};
for (const outcome of outcomes) {
  if (Object.hasOwn(officialTextCorrections, outcome.code)) {
    if (officialTextCorrections[outcome.code] === null) delete outcome.gradeSpecificExplanation;
    else outcome.gradeSpecificExplanation = officialTextCorrections[outcome.code];
  }
}
const languageStructures = await extractLanguageStructures(document);
const bundle = {
  schemaVersion: 1,
  source: { document: sourceDocument, year: 2026, pdfPath: "docs/meb-2026-turkce-programi.pdf", url: sourceUrl },
  assessmentContexts: {
    written: ["T.O.", "T.Y."],
    listeningViewing: ["T.D."],
    speaking: ["T.K."],
    speechDistinction: ["oral-production", "oral-interaction", "both", "unclassified"],
  },
  languageStructureAssessmentRule: {
    sourcePage: 8,
    officialText: "Bu sebeple \"işlev temelli dil yapıları ve söz varlığı\" ölçme ve değerlendirme süreçlerine dâhil edilmeyecektir.",
    independentlyAssessed: false,
    role: "supporting-content-only",
  },
  officialLayers: { outcomes, processComponents: outcomes.flatMap((outcome) => outcome.processComponents), languageStructures },
  teacherDesignedLayers: { outcomeSkillsFile: "grade5-outcome-skills.json", status: "separate-from-official-source" },
};
if (process.argv.includes("--check")) {
  const saved = JSON.parse(await readFile(outputPath, "utf8"));
  if (JSON.stringify(saved) !== JSON.stringify(bundle)) throw new Error("Katalog PDF kaynağından yeniden üretildiğinde kayıtlarla eşleşmiyor.");
  console.log("Official catalog matches the 2026 PDF source.");
} else {
  await writeFile(outputPath, `${JSON.stringify(bundle, null, 2)}\n`, "utf8");
  console.log(`Generated ${outcomes.length} outcomes, ${bundle.officialLayers.processComponents.length} components and ${languageStructures.length} language structures.`);
  console.log(`Pages: ${[...pageCounts].map(([page, count]) => `${page}:${count}`).join(", ")}`);
}