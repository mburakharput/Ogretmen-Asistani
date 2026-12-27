"use client";

import { useEffect } from "react";

// Yerel masaüstü modu: giriş ekranı gerekmez, doğrudan Ana Panel'e yönlendirilir.
export default function GirisPage() {
  useEffect(() => {
    window.location.replace("/");
  }, []);

  return (
    <main className="flex min-h-screen items-center justify-center bg-slate-50 p-6">
      <p className="text-sm text-slate-600">Ana panele yönlendiriliyorsunuz…</p>
    </main>
  );
}
