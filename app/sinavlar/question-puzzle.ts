import type { PuzzleEntry } from "./question-layout";
export type PuzzlePlacement = { index: number; row: number; col: number; vertical: boolean; word: string };
export type PuzzleGrid = { cells: string[][]; placements: PuzzlePlacement[] };
export function puzzleWord(value: string): string {
  return value.normalize("NFC").toLocaleUpperCase("tr-TR").replace(/Â/g,"A").replace(/Î/g,"İ").replace(/Û/g,"U").replace(/[\s'-]/g, "");
}
export function puzzleError(entries: PuzzleEntry[]): string {
  if (!entries.length || entries.length > 10) return "Bulmacaya 1–10 sözcük ekle.";
  if (entries.some(e => !e.clue.trim() || !/^[A-ZÇĞİÖŞÜ]{2,18}$/.test(puzzleWord(e.answer)))) {
    return "Her ipucunu ve 2–18 harfli cevap sözcüğünü doldur. Türkçe harfler kullanılabilir.";
  }
  if (new Set(entries.map(e => puzzleWord(e.answer))).size !== entries.length) return "Aynı cevap sözcüğünü iki kez ekleme.";
  return "";
}

export function crossword(entries: PuzzleEntry[]): PuzzleGrid | null {
  if (puzzleError(entries)) return null;
  const size = 35;
  const board = Array.from({ length: size }, () => Array<string>(size).fill(""));
  const directions = Array.from({ length: size }, () => Array<number>(size).fill(0));
  const placements: PuzzlePlacement[] = [];
  const ordered = entries.map((e, index) => ({ index, word: puzzleWord(e.answer) })).sort((a, b) => b.word.length - a.word.length || a.index - b.index);
  function place(item: typeof ordered[number], row: number, col: number, vertical: boolean) {
    for (let i = 0; i < item.word.length; i++) {
      const r = row + (vertical ? i : 0), c = col + (vertical ? 0 : i);
      board[r][c] = item.word[i]; directions[r][c] |= vertical ? 2 : 1;
    }
    placements.push({ ...item, row, col, vertical });
  }
  const first = ordered.shift()!;
  place(first, 17, Math.floor((size - first.word.length) / 2), false);
  function allowed(word: string, row: number, col: number, vertical: boolean) {
    const endR = row + (vertical ? word.length - 1 : 0), endC = col + (vertical ? 0 : word.length - 1);
    if (row < 1 || col < 1 || endR >= size - 1 || endC >= size - 1) return false;
    if (board[row - (vertical ? 1 : 0)][col - (vertical ? 0 : 1)] || board[endR + (vertical ? 1 : 0)][endC + (vertical ? 0 : 1)]) return false;
    let crosses = 0;
    for (let i = 0; i < word.length; i++) {
      const r = row + (vertical ? i : 0), c = col + (vertical ? 0 : i);
      if (board[r][c]) {
        if (board[r][c] !== word[i] || (directions[r][c] & (vertical ? 2 : 1))) return false;
        crosses++;
      } else if (vertical ? board[r][c - 1] || board[r][c + 1] : board[r - 1][c] || board[r + 1][c]) return false;
    }
    return crosses > 0;
  }
  while (ordered.length) {
    let placed = false;
    for (let n = 0; n < ordered.length && !placed; n++) {
      const item = ordered[n];
      const options: { row: number; col: number; vertical: boolean; cost: number }[] = [];
      for (let r = 1; r < size - 1; r++) for (let c = 1; c < size - 1; c++) {
        if (!board[r][c]) continue;
        for (let i = 0; i < item.word.length; i++) {
          if (item.word[i] !== board[r][c]) continue;
          for (const vertical of [false, true]) {
            const row = r - (vertical ? i : 0), col = c - (vertical ? 0 : i);
            if (!allowed(item.word, row, col, vertical)) continue;
            const all = [...placements, { ...item, row, col, vertical }];
            const h = Math.max(...all.map(p => p.row + (p.vertical ? p.word.length : 1))) - Math.min(...all.map(p => p.row));
            const w = Math.max(...all.map(p => p.col + (p.vertical ? 1 : p.word.length))) - Math.min(...all.map(p => p.col));
            options.push({ row, col, vertical, cost: h * w });
          }
        }
      }
      options.sort((a, b) => a.cost - b.cost || a.row - b.row || a.col - b.col);
      if (options.length) {
        const option = options[0]; place(item, option.row, option.col, option.vertical);
        ordered.splice(n, 1); placed = true;
      }
    }
    if (!placed) return null;
  }
  const minR = Math.min(...placements.map(p => p.row)), minC = Math.min(...placements.map(p => p.col));
  const maxR = Math.max(...placements.map(p => p.row + (p.vertical ? p.word.length : 1)));
  const maxC = Math.max(...placements.map(p => p.col + (p.vertical ? 1 : p.word.length)));
  if (maxR - minR > 25 || maxC - minC > 25) return null;
  return {
    cells: board.slice(minR, maxR).map(row => row.slice(minC, maxC)),
    placements: placements.map(p => ({ ...p, row: p.row - minR, col: p.col - minC })),
  };
}
