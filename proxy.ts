import { NextResponse, type NextRequest } from "next/server";

// Yerel masaüstü modu: Supabase oturum duvarı kaldırıldı.
// Uygulama çevrimdışı ve hesap gerektirmeden doğrudan açılır.
export async function proxy(_request: NextRequest) {
  return NextResponse.next();
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp|js|mjs|css|woff|woff2)$).*)"],
};
