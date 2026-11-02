"use client";

import { useState, type FormEvent } from "react";
import { createClient } from "../../utils/supabase/client";

export default function GirisPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [resetSent,setResetSent]=useState(false);
  async function reset(){if(!email.trim()||!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())){setError("Önce e-posta adresini yaz.");return;}setLoading(true);setError("");try{const {error}=await createClient().auth.resetPasswordForEmail(email.trim(),{redirectTo:window.location.origin+"/auth/sifre-donus"});if(error)throw error;setResetSent(true);}catch{setError("Sıfırlama e-postası gönderilemedi. Biraz sonra tekrar dene.");}finally{setLoading(false);}}

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setLoading(true);

    try {
      const supabase = createClient();
      const login = supabase.auth.signInWithPassword({
        email: email.trim(),
        password,
      });
      const { error: loginError } = await Promise.race([
        login,
        new Promise<never>((_, reject) => setTimeout(
          () => reject(new Error("LOGIN_TIMEOUT")), 15000
        )),
      ]);

      if (loginError) {
        setError("Giriş yapılamadı. E-posta ve şifreni kontrol et.");
        return;
      }

      // Full navigation lets the server read the freshly written auth cookies
      // before protected routes (including Sınav Merkezi) are rendered.
      window.location.replace("/siniflarim");
    } catch (error) {
      setError(error instanceof Error && error.message === "LOGIN_TIMEOUT"
        ? "Giriş sunucusundan 15 saniye içinde yanıt alınamadı. İnternet bağlantısını ve okul ağı erişimini kontrol et."
        : "Bağlantı kurulamadı. İnternet bağlantısını kontrol edip tekrar dene.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-slate-50 p-6">
      <section className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-8 shadow-sm">
        <div className="mb-6">
          <div className="mb-4 text-4xl">🎓</div>
          <h1 className="text-2xl font-bold text-slate-900">
            Öğretmen Asistanı
          </h1>
          <p className="mt-2 text-sm text-slate-500">
            Öğrenci işlemlerini yönetmek için hesabına giriş yap.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5">
          <div>
            <label
              htmlFor="email"
              className="mb-2 block text-sm font-semibold text-slate-700"
            >
              E-posta
            </label>
            <input
              id="email"
              type="email"
              autoComplete="username"
              required
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              className="w-full rounded-xl border border-slate-300 px-4 py-3 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
            />
          </div>

          <div>
            <label
              htmlFor="password"
              className="mb-2 block text-sm font-semibold text-slate-700"
            >
              Şifre
            </label>
            <input
              id="password"
              type="password"
              autoComplete="current-password"
              required
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              className="w-full rounded-xl border border-slate-300 px-4 py-3 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
            />
          </div>

          {error && (
            <p
              role="alert"
              className="rounded-xl bg-red-50 p-3 text-sm text-red-700"
            >
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-xl bg-blue-600 px-5 py-3 font-semibold text-white hover:bg-blue-700 disabled:cursor-wait disabled:opacity-60"
          >
            {loading ? "Giriş yapılıyor…" : "Giriş Yap"}
          </button>
        </form>
        <button type="button" disabled={loading} onClick={()=>void reset()} className="mt-4 text-sm font-semibold text-blue-700 underline">Şifremi unuttum</button>
        {resetSent&&<p role="status" className="mt-3 rounded bg-blue-50 p-3 text-sm">Bu adrese kayıtlı hesap varsa sıfırlama e-postası gönderildi. Gelen kutunu ve spam klasörünü kontrol et. Bağlantıyı e-postayı istediğin aynı tarayıcıda aç.</p>}
      </section>
    </main>
  );
}