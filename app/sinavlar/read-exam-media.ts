import { makeQuestionImage } from "./question-layout";
import type { QuestionImage } from "./question-layout";
import { blocksToExamText, documentBlocks } from "./docx-extraction";

export type MediaDocument = { text: string; images: Record<string, QuestionImage>; note: string };

export async function readWordMedia(file: File): Promise<MediaDocument> {
  const mammoth = await import("mammoth");
  const images: Record<string, QuestionImage> = {};
  let count = 0;
  let text = "";
  await mammoth.convertToHtml({ arrayBuffer: await file.arrayBuffer() }, {
    transformDocument: document => {
      type MediaNode = { type: string; children?: MediaNode[]; altText?: string };
      function mark(node: MediaNode) {
        if (node.type === "image") node.altText = `[[GORSEL:${crypto.randomUUID()}]]`;
        node.children?.forEach(mark);
      }
      mark(document as MediaNode);
      text = blocksToExamText(documentBlocks(document));
      return document;
    },
    convertImage: mammoth.images.imgElement(async image => {
      if (++count > 40) throw new Error("Belgede 40'tan fazla görsel var. Sınav bölümünü ayrı yükle.");
      const base64 = await image.read("base64");
      const picture = await makeQuestionImage(`data:${image.contentType};base64,${base64}`, `Word görseli ${count}`);
      const id = (image as typeof image & { altText?: string }).altText?.match(/\[\[GORSEL:([a-zA-Z0-9-]+)\]\]/)?.[1];
      if (id) picture.id = id;
      images[picture.id] = picture;
      return { src: picture.src, alt: `[[GORSEL:${picture.id}]]` };
    }),
  });
  text = text.replace(/^\s*(\d{1,2})[.)]\s+(?!(?:SINIF|Sınıf|ve\s+\d)\b)/gm, "[[SORU:$1]]\n");
  return { text, images,
    note: "Word metni ve gömülü görseller alındı. Soru sayısını ve görsellerin bağlandığı soruları kontrol et. Çok sütunlu tablolardaki metinleri gerekirse soru görünümünde ayır." };
}

type Matrix = number[];
const identity = [1, 0, 0, 1, 0, 0];
function multiply(a: Matrix, b: Matrix): Matrix {
  return [a[0]*b[0]+a[2]*b[1],a[1]*b[0]+a[3]*b[1],a[0]*b[2]+a[2]*b[3],a[1]*b[2]+a[3]*b[3],a[0]*b[4]+a[2]*b[5]+a[4],a[1]*b[4]+a[3]*b[5]+a[5]];
}
function point(m: Matrix, x: number, y: number) { return [m[0]*x+m[2]*y+m[4],m[1]*x+m[3]*y+m[5]]; }

export async function readPdfMedia(file: File): Promise<MediaDocument> {
  const pdfjs = await import("pdfjs-dist");
  pdfjs.GlobalWorkerOptions.workerSrc = "/exam-pdf.worker.min.mjs";
  const task = pdfjs.getDocument({ data: new Uint8Array(await file.arrayBuffer()) });
  const images: Record<string, QuestionImage> = {};
  const text: string[] = [];
  let skipped = 0;
  try {
    const pdf = await task.promise;
    if (pdf.numPages > 40) throw new Error("En fazla 40 sayfalık sınav yükle.");
    for (let number = 1; number <= pdf.numPages; number++) {
      const page = await pdf.getPage(number);
      const viewport = page.getViewport({ scale: 1.5 });
      const content = await page.getTextContent();
      const events: { y: number; x: number; text: string }[] = [];
      for (const item of content.items) if ("str" in item && item.str.trim()) {
        const p = point(viewport.transform, item.transform[4], item.transform[5]);
        events.push({ y: p[1], x: p[0], text: item.str });
      }
      const operators = await page.getOperatorList();
      let matrix = [...identity];
      const stack: Matrix[] = [];
      const regions: { x: number; y: number; w: number; h: number }[] = [];
      for (let i = 0; i < operators.fnArray.length; i++) {
        const fn = operators.fnArray[i];
        const args = operators.argsArray[i] as number[];
        if (fn === pdfjs.OPS.save) stack.push([...matrix]);
        else if (fn === pdfjs.OPS.restore) matrix = stack.pop() || [...identity];
        else if (fn === pdfjs.OPS.transform) matrix = multiply(matrix, args);
        else if (fn === pdfjs.OPS.paintImageXObject || fn === pdfjs.OPS.paintInlineImageXObject || fn === pdfjs.OPS.paintImageMaskXObject) {
          const m = multiply(viewport.transform, matrix);
          const corners = [[0,0],[0,1],[1,0],[1,1]].map(([x,y]) => point(m,x,y));
          const x = Math.max(0, Math.floor(Math.min(...corners.map(p => p[0]))));
          const y = Math.max(0, Math.floor(Math.min(...corners.map(p => p[1]))));
          const right = Math.min(viewport.width, Math.ceil(Math.max(...corners.map(p => p[0]))));
          const bottom = Math.min(viewport.height, Math.ceil(Math.max(...corners.map(p => p[1]))));
          const w = right-x, h = bottom-y;
          if (w < 15 || h < 15 || w*h > viewport.width*viewport.height*0.85) { skipped++; continue; }
          if (!regions.some(r => Math.abs(r.x-x)<2 && Math.abs(r.y-y)<2 && Math.abs(r.w-w)<2 && Math.abs(r.h-h)<2)) regions.push({ x,y,w,h });
        }
      }
      if (regions.length) {
        const canvas = document.createElement("canvas");
        canvas.width = Math.ceil(viewport.width); canvas.height = Math.ceil(viewport.height);
        const context = canvas.getContext("2d");
        if (!context) throw new Error("PDF görseli hazırlanamadı.");
        await page.render({ canvas, canvasContext: context, viewport }).promise;
        for (const region of regions) {
          if (Object.keys(images).length >= 40) throw new Error("40 görsel sınırı aşıldı; sınav bölümünü ayrı yükle.");
          const crop = document.createElement("canvas");
          crop.width = region.w; crop.height = region.h;
          crop.getContext("2d")!.drawImage(canvas, region.x,region.y,region.w,region.h,0,0,region.w,region.h);
          const picture = await makeQuestionImage(crop.toDataURL("image/png"), `PDF ${number}. sayfa görseli`);
          images[picture.id] = picture;
          events.push({ y: region.y, x: region.x, text: `[[GORSEL:${picture.id}]]` });
        }
      }
      events.sort((a,b) => a.y-b.y || a.x-b.x);
      let previous: number | null = null;
      for (const event of events) {
        text.push(previous === null || Math.abs(event.y-previous)>5 ? "\n"+event.text : " "+event.text);
        previous = event.y;
      }
      text.push("\n\n"); page.cleanup();
    }
  } finally { await task.destroy(); }
  return { text: text.join(""), images,
    note: `PDF metni ve algılanabilen gömülü görseller alındı. Çok sütunlu sayfalarda görsel-soru eşleşmesini kontrol et. Vektör çizimleri ve taranmış sayfalar için görseli ayrıca ekle.${skipped ? " Bazı çok küçük veya tam sayfa görseller aktarılmadı." : ""}` };
}
