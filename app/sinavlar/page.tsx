import Link from "../components/OriginLink";

export default function Page() {
  return <section className="mx-auto max-w-6xl px-5 pb-8">
    <Link href="/dinleme-sinavi" className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-indigo-200 bg-indigo-50 p-5 text-indigo-950 hover:bg-indigo-100">
      <span><strong className="block text-lg">🎧 Dinleme Sınavı Oluştur</strong><span className="mt-1 block text-sm">Metin, Türkçe seslendirme önizlemesi ve düzenlenebilir soru taslakları</span></span>
      <span className="font-semibold">Başla →</span>
    </Link>
  </section>;
}
