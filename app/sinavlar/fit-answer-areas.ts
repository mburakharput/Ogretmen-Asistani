import {paginatePaperRows} from "./paper-pagination";
import {paperRows} from "./paper-rows";
export type FitItem = {
  id: string;
  minimum: number;
  maximum: number;
  weight: number;
};

export function fitAnswerAreas(
  probe: HTMLElement,
  items: FitItem[],
  columns: number,
  smart = false
): Record<string, number> | null {
  const front = probe.querySelector<HTMLElement>(".draft-height-ruler");
  const back = probe.querySelector<HTMLElement>(".draft-back-ruler");
  if (!front) return null;
  const frontHeight = front.getBoundingClientRect().height - 2;
  const backHeight = (back || front).getBoundingClientRect().height - 2;
  if (frontHeight <= 0 || backHeight <= 0) return null;

  const clone = probe.cloneNode(true) as HTMLElement;
  clone.removeAttribute("id");
  clone.style.width = "180mm";
  if(columns===2)clone.classList.add("draft-two-columns");
  clone.setAttribute("aria-hidden", "true");
  probe.parentElement!.appendChild(clone);

  try {
    const blocks = Array.from(clone.querySelectorAll<HTMLElement>(".draft-measure-block"));
    blocks.forEach(block=>{block.style.width=columns===2&&block.dataset.fullWidth!=="true"?"87.5mm":"180mm";});
    const articles = Array.from(clone.querySelectorAll<HTMLElement>("[data-question-id]"));
    const containers = new Map<string, HTMLElement[]>();
    for (const article of articles) {
      containers.set(article.dataset.questionId!, Array.from(article.querySelectorAll<HTMLElement>("[data-answer-slot]")));
    }
    const lines: Record<string, number> = {};
    for (const item of items) {
      const slots = containers.get(item.id);
      if (!slots || (!slots.length && item.maximum > 0)) return null;
      lines[item.id] = item.minimum;
      slots.forEach(slot => slot.replaceChildren());
      for (let i = 0; i < item.minimum; i++) {
        const line = document.createElement("div"); line.className = "draft-answer-line";
        slots[i % slots.length].appendChild(line);
      }
    }

    function fits(): boolean {
      if(smart){const heights=blocks.map(block=>block.getBoundingClientRect().height);return heights.every(h=>h<=Math.max(frontHeight,backHeight))&&paginatePaperRows(heights,frontHeight,backHeight,blocks.map(b=>b.dataset.pageBreak==="true")).length<=2;}
      if(columns===2){const result=paperRows(blocks.map(block=>({height:block.getBoundingClientRect().height,full:block.dataset.fullWidth=== "true"})),frontHeight,backHeight);return !result.tooTall&&result.pages.length<=2;}
      let column = 0;
      let used = 0;
      for (const block of blocks) {
        const height = block.getBoundingClientRect().height;
        let limit = column < columns ? frontHeight : backHeight;
        while (used + height > limit) {
          column++;
          used = 0;
          if (column >= columns * 2) return false;
          limit = column < columns ? frontHeight : backHeight;
        }
        used += height;
      }
      return true;
    }

    if (!fits()) return null;
    const blocked = new Set<string>();
    while (true) {
      const candidate = items
        .filter(item => !blocked.has(item.id) && lines[item.id] < item.maximum)
        .sort((a, b) => lines[a.id] / a.weight - lines[b.id] / b.weight)[0];
      if (!candidate) break;
      const slots = containers.get(candidate.id)!;
      const container = slots[lines[candidate.id] % slots.length];
      const line = document.createElement("div");
      line.className = "draft-answer-line";
      container.appendChild(line);
      if (fits()) lines[candidate.id]++;
      else {
        line.remove();
        blocked.add(candidate.id);
      }
    }
    return lines;
  } finally {
    clone.remove();
  }
}
