/** JSONB changes object-key order; hashes must be independent of that order. */
export function stableBackupJSON(value: unknown): string {
  if (Array.isArray(value)) return `[${value.map(stableBackupJSON).join(",")}]`;
  if (value && typeof value === "object") return `{${Object.keys(value).filter(key => (value as Record<string,unknown>)[key] !== undefined).sort().map(key => `${JSON.stringify(key)}:${stableBackupJSON((value as Record<string,unknown>)[key])}`).join(",")}}`;
  return JSON.stringify(value);
}
