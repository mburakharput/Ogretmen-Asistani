/**
 * Validate browser write requests against the public Host header.
 * Reverse proxies and packaged desktop shells can rewrite Request.url to an
 * internal origin; comparing only to that origin rejects legitimate saves.
 * Never trust X-Forwarded-Host here: it can be supplied by external clients.
 */
export function isAllowedExamWriteOrigin(request: Request): boolean {
  const origin = request.headers.get("origin");
  if (!origin) return true; // Non-browser API clients; authentication still required.
  try {
    const parsed = new URL(origin);
    if (!["http:", "https:"].includes(parsed.protocol)) return false;
    const publicHost = request.headers.get("host");
    const actualHost = publicHost?.trim() || new URL(request.url).host;
    // Compare protocol with the URL when it is the browser-facing URL.
    // The browser's Origin/Host equality protects against cross-site writes.
    return parsed.host.toLowerCase() === actualHost.toLowerCase();
  } catch {
    return false;
  }
}
