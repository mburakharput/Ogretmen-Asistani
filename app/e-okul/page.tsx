"use client";

import Link from "next/link";
import { useState } from "react";
import EOkulExamGrades from "./EOkulExamGrades";
import TransferPanel from "../siniflarim/[classId]/kitaplar/eokul/TransferPanel";


const groupStyles: Record<string, {icon: string; color: string}> = {
 "Bilgi Giriş İşlemleri": {icon: "👤", color: "bg-blue-100 text-blue-700"},
 "Not İşlemleri": {icon: "📝", color: "bg-violet-100 text-violet-700"},
 "Sosyal Etkinlikler": {icon: "🤝", color: "bg-rose-100 text-rose-700"},
 "Okuduğu Kitaplar": {icon: "📚", color: "bg-amber-100 text-amber-800"},
};
type MenuItem = {title: string; description: string; path?: string};
const groups: {title: string; items: MenuItem[]}[] = [
  {title: "Bilgi Giriş İşlemleri", items: [
    {title: "Öğrenci Fotoğrafı Güncelleme", description: "Öğrenci ve fotoğraf eşleşmesini kontrol ederek güncelleme."},
  ]},
  {title: "Not İşlemleri", items: [
    {title: "Sınav Tarihleri", description: "Derslerin sınav tarihlerini hazırlama."},
    {title: "Davranış Notları", description: "Öğrencilerin dönemlik davranış değerlendirmeleri."},
    {title: "Hızlı Ders Notu Girişi", description: "Sınav Merkezi’ndeki yazılı puanları ile dinleme ve konuşma puanlarını hazırlama.", path: "exam-grades"},
    {title: "Karne Bilgileri Öğretmen Görüşü", description: "Öğrenciye özel karne görüşlerini hazırlama ve düzenleme."},
    {title: "Gelişim Düzeyleri Girişi", description: "Öğrenci gelişim değerlendirmeleri ve gelişim raporları."},
    {title: "Sosyal Duygusal Öğrenme Becerileri ve Göstergeleri", description: "İlgili beceri ve gösterge değerlendirmeleri."},
  ]},
  {title: "Sosyal Etkinlikler", items: [
    {title: "Sosyal Etkinlik Girişi", description: "Sosyal kulüp etkinlikleri ve değerlendirmeleri."},
  ]},
  {title: "Okuduğu Kitaplar", items: [
    {title: "Sınıf Kitaplığı Oluşturma", description: "Kitap listesini e-Okul paneline teslim et ve aktarım sonuçlarını takip et.", path: "eokul?bolum=library"},
    {title: "Öğrenci Kitap Bilgileri", description: "Tamamlanan öğrenci okuma kayıtlarını seç ve mevcut eklenti motoruna doğrudan teslim et.", path: "eokul?bolum=reading"},
  ]},
];

const GUIDANCE_CLASS_ID = "5-d";

export default function EOkulCenterPage() {
  const [activeSection, setActiveSection] = useState<string | null>(null);
  const selectedClass = GUIDANCE_CLASS_ID;
  const label = "5/D";
  return (
    <main className="min-h-screen bg-slate-50 p-5 md:p-8">
      <div className="mx-auto max-w-6xl space-y-6">
        <header className="rounded-3xl border border-slate-200 bg-gradient-to-r from-blue-50 via-white to-white p-6 shadow-sm md:p-8">
          <p className="text-sm font-semibold text-blue-600">Öğretmen Asistanı</p>
          <div className="mt-3 flex items-center gap-4"><span className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-blue-600 text-3xl text-white shadow-sm" aria-hidden="true">🏫</span><div><h1 className="text-2xl font-bold text-slate-900 md:text-3xl">e-Okul Merkezi</h1><p className="mt-1 text-sm font-medium text-blue-600">Rehberlik sınıfım · {label}</p></div></div>
          <p className="mt-3 max-w-2xl text-sm leading-6 text-slate-600">Sınıfının e-Okul işlemlerine buradan ulaş. Aktarılacak verileri gözden geçir, hedef sınıfı doğrula ve işlem sonuçlarını takip et.</p>
        </header>

        <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <h2 className="text-lg font-bold text-slate-900">Rehberlik sınıfım</h2>
          <div className="mt-4 flex flex-wrap items-center justify-between gap-2 rounded-xl bg-emerald-50 p-3 text-sm text-emerald-900">
            <p>İşlem yapılacak sınıf: <strong>{label}</strong></p>
            <Link href={`/siniflarim/${selectedClass}/kitaplar`} className="font-semibold underline">Kitap & Okuma ekranını aç →</Link>
          </div>
          <p className="mt-3 text-xs text-slate-500">Bu merkezde işlemler rehberlik sınıfın 5/D için hazırlanır. e-Okul'daki hedef sınıf aktarım sırasında ayrıca doğrulanır.</p>
        </section>

        <details className="group rounded-2xl border border-slate-200 bg-white shadow-sm">
          <summary className="cursor-pointer rounded-2xl bg-slate-900 px-6 py-5 text-xl font-bold text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-emerald-700">
            e-Okul İşlemleri <span className="ml-2 text-xs font-normal text-slate-300">İşlem gruplarını göster / gizle</span>
          </summary>
          <div className="space-y-3 border-t border-slate-100 p-4 md:p-6">
            <p className="mb-4 text-sm text-slate-500">İşlem grubunu açıp ilgili bölüme ulaş. Kitap işlemleri {label} rehberlik sınıfı içindir; not hazırlığında tüm ders sınıflarının sınavları kullanılabilir.</p>
            {groups.map(group => <details open key={group.title} className="overflow-hidden rounded-2xl border border-slate-200 shadow-sm">
              <summary className="cursor-pointer bg-gradient-to-r from-slate-50 to-white px-5 py-4 font-semibold text-slate-800 focus-visible:outline focus-visible:outline-2 focus-visible:outline-emerald-700"><span className="ml-2 inline-flex items-center gap-3"><span aria-hidden="true" className={"inline-flex h-10 w-10 items-center justify-center rounded-xl text-xl " + groupStyles[group.title].color}>{groupStyles[group.title].icon}</span>{group.title}<span className="rounded-full bg-white px-2 py-1 text-xs text-slate-500">{group.items.length}</span></span></summary>
              <ul className="divide-y divide-slate-100">
                {group.items.map(item => <li key={item.title} className="flex flex-wrap items-center justify-between gap-3 px-5 py-4 transition hover:bg-blue-50/50">
                  <div className="min-w-0 flex-1">
                    <h3 className="font-semibold text-slate-900">{item.title}</h3>
                    <p className="mt-1 text-sm text-slate-500">{item.description}</p>
                  </div>
                  {item.path ? <button type="button" onClick={() => setActiveSection(item.path!)}
                    aria-controls={item.path === "exam-grades" ? "exam-grades-panel" : "book-operation-panel"} aria-expanded={activeSection === item.path}
                    className="rounded-lg bg-emerald-700 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-800 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-700">{activeSection === item.path ? "Açık" : "Aç ↓"}</button> :
                    <span className="rounded-full bg-amber-50 px-3 py-1 text-xs font-medium text-amber-800">Bağlantı hazırlanacak</span>}
                  {item.path === "exam-grades" && activeSection === item.path && <div id="exam-grades-panel" className="mt-3 w-full min-w-0 basis-full"><EOkulExamGrades /></div>}
                </li>)}
              </ul>
            </details>)}
          </div>
        </details>
        
        {activeSection && activeSection !== "exam-grades" && <section id="book-operation-panel" className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b p-4">
            <h2 className="text-lg font-bold text-slate-900">{activeSection.includes("reading") ? "Öğrenci Kitap Bilgileri" : "Sınıf Kitaplığı Oluşturma"} · {label}</h2>
            <Link href={"/siniflarim/" + selectedClass + "/kitaplar/" + activeSection} className="text-sm font-semibold text-emerald-700 underline">Ayrı sayfada aç →</Link>
          </div>
          <TransferPanel key={activeSection} classId={selectedClass} initialType={activeSection.includes("reading") ? "reading" : "library"} embedded />
        </section>}
        <p className="pb-4 text-sm leading-6 text-slate-500">Kitaplık aktarımında kayıt, e-Okul panelindeki sınıf onayı ve tek kitap denemesiyle başlar. Diğer bölümlerin gönderme ve kaydetme bağlantıları sonraki geliştirmelerde eklenecek.</p>
      </div>
    </main>
  );
}
