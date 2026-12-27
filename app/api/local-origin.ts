/**
 * Yerel masaüstü API isteklerinde Origin kontrolü.
 * Next.js standalone/start sunucusu `request.url` içinde `localhost` veya `127.0.0.1`
 * kullanabildiği için yalnızca `request.url.origin` ile kıyaslamak 403 üretebilir.
 * Gerçek `Host` başlığı ve yerel loopback eşleşmesi kontrol edilir.
 */
export function isSameLocalOrigin(request: Request): boolean {
  const origin = request.headers.get("origin");
  if (!origin) return true;
  try {
    const originUrl = new URL(origin);
    const reqUrl = new URL(request.url);
    const hostHeader = request.headers.get("host") || reqUrl.host;
    if (originUrl.host === hostHeader || originUrl.origin === reqUrl.origin) {
      return true;
    }
    const isLoopback = (h: string) => h === "localhost" || h === "127.0.0.1" || h === "[::1]";
    const [reqHost, reqPort = originUrl.protocol === "https:" ? "443" : "80"] = hostHeader.split(":");
    const originPort = originUrl.port || (originUrl.protocol === "https:" ? "443" : "80");
    return isLoopback(originUrl.hostname) && isLoopback(reqHost) && originPort === reqPort;
  } catch {
    return false;
  }
}
