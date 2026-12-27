export function escHtml(value: string): string {
  return String(value || "").replace(/[&<>"']/g, (c) =>
    ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]!),
  );
}

export function formatTrDate(value: string): string {
  const s = (value || "").trim();
  if (/^\d{4}-\d{2}-\d{2}$/.test(s)) {
    return s.split("-").reverse().join(".");
  }
  return s;
}

export function todayIso(): string {
  return new Intl.DateTimeFormat("sv-SE", {
    timeZone: "Europe/Istanbul",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(new Date());
}

export function todayTr(): string {
  return new Date().toLocaleDateString("tr-TR", { timeZone: "Europe/Istanbul" });
}

export function teacherRoleTitle(branch?: string): string {
  const b = (branch || "Türkçe").trim();
  return /öğretmen/i.test(b) ? b : `${b} Öğretmeni`;
}
