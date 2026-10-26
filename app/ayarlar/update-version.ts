function numbers(value: string): number[] | null {
  return /^\d+\.\d+\.\d+$/.test(value) ? value.split(".").map(Number) : null;
}
export function isNewerVersion(candidate: string, current: string): boolean {
  const next = numbers(candidate), previous = numbers(current);
  if (!next || !previous) return false;
  for(let i=0;i<3;i++){ if(next[i]!==previous[i]) return next[i]>previous[i]; }
  return false;
}
