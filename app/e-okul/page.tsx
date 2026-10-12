"use client";
import ReturnLink from "../components/ReturnLink";
import PageHeader from "../components/PageHeader";
import {eokulMenuHref} from "./menu-navigation";
import SectionMenu from "../components/SectionMenu";

import Link from "../components/OriginLink";
import {useState} from "react";
import {classes,teacher,getClassById} from "../data/school";


type MenuItem = {title: string; description: string; path?: string};
const groups: {title: string; items: MenuItem[]}[] = [
  {title: "Bilgi Giriş İşlemleri", items: [
    {title: "Öğrenci Fotoğrafı Güncelleme", description: "Öğrenci ve fotoğraf eşleşmesini kontrol ederek güncelleme."},
  ]},
  {title: "Not İşlemleri", items: [
    {title: "Sınav Tarihleri", description: "Sınav ve proje tarihlerini e-Okul ile iki yönde aktar.", path: "sync"},
    {title: "Davranış Notları", description: "Öğrencilerin dönemlik davranış değerlendirmeleri."},
    {title: "Hızlı Ders Notu Girişi", description: "Sınav Merkezi’ndeki yazılı puanları ile dinleme ve konuşma puanlarını hazırlama.", path: "sync"},
    {title: "Ders Etkinliklerine Katılım", description: "Değerlendirme ölçeği, üç katılım puanı ve e-Okul aktarımı.", path: "activity-grades"},
    {title: "Karne Bilgileri Öğretmen Görüşü", description: "Güncel puan ve öğretmen gözlemlerine göre dönemlik görüş önerileri.", path: "report-remarks"},
    {title: "Gelişim Düzeyleri Girişi", description: "Tema ve çıktı analizinden öneri al veya kendin değerlendir; e-Okul’a elle işle.", path: "development"},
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

const GUIDANCE_CLASS_ID = teacher.guidanceClassId;

export default function EOkulCenterPage() {
  const [selectedClass,setSelectedClass] = useState(GUIDANCE_CLASS_ID);
  const label = getClassById(selectedClass)?.name ?? selectedClass;
  return (
    <main className="min-h-screen bg-slate-50 p-5 md:p-8">
      <div className="mx-auto max-w-6xl space-y-6">
        <PageHeader actions={<ReturnLink fallbackHref="/" className="ui-button ui-button-secondary">← Geri</ReturnLink>} title="e-Okul Merkezi" icon="transfer" meta={"İşlem yapılacak sınıf · " + label}
 description="Sınıfının e-Okul işlemlerine buradan ulaş. Aktarılacak verileri gözden geçir, hedef sınıfı doğrula ve işlem sonuçlarını takip et."/>


        <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <h2 className="text-lg font-bold text-slate-900">İşlem yapılacak sınıf</h2><label className="mt-3 block text-sm">Sınıf<select className="mt-1 w-full" value={selectedClass} onChange={e=>setSelectedClass(e.target.value)}>{classes.map(c=><option key={c.id} value={c.id}>{c.name}</option>)}</select></label>
          <div className="mt-4 flex flex-wrap items-center justify-between gap-2 rounded-xl bg-emerald-50 p-3 text-sm text-emerald-900">
            <p>İşlem yapılacak sınıf: <strong>{label}</strong></p>
            <Link href={`/siniflarim/${selectedClass}/kitaplar`} className="font-semibold underline">Kitap & Okuma ekranını aç →</Link>
          </div>
          <p className="mt-3 text-xs text-slate-500">Seçtiğiniz sınıf ilgili işlem ekranına aktarılır. e-Okul’daki hedef sınıf aktarım sırasında ayrıca doğrulanır.</p>
        </section>

        <SectionMenu label="e-Okul Merkezi alt menüsü" groups={groups.map(group=>({title:group.title,items:group.items.map(item=>({id:item.title,title:item.title,description:item.description,icon:"transfer",unavailable:!item.path,href:eokulMenuHref(item.path,selectedClass)}))}))}/>
        <p className="pb-4 text-sm leading-6 text-slate-500">Kitaplık aktarımında kayıt, e-Okul panelindeki sınıf onayı ve tek kitap denemesiyle başlar. Not, tarih ve değerlendirme işlemleri ilgili ekrandan hazırlanır; son kontrol ve kaydetme e-Okul’da yapılır.</p>
      </div>
    </main>
  );
}



