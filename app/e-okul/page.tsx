"use client";
import ReturnLink from "../components/ReturnLink";
import PageHeader from "../components/PageHeader";
import SectionMenu from "../components/SectionMenu";

import Link from "../components/OriginLink";
import {teacher,getClassById} from "../data/school";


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

const GUIDANCE_CLASS_ID = teacher.guidanceClassId;

export default function EOkulCenterPage() {
  const selectedClass = GUIDANCE_CLASS_ID;
  const label = getClassById(selectedClass)?.name ?? selectedClass;
  return (
    <main className="min-h-screen bg-slate-50 p-5 md:p-8">
      <div className="mx-auto max-w-6xl space-y-6">
        <PageHeader actions={<ReturnLink fallbackHref="/" className="ui-button ui-button-secondary">← Geri</ReturnLink>} title="e-Okul Merkezi" icon="transfer" meta={"Rehberlik sınıfım · " + label}
 description="Sınıfının e-Okul işlemlerine buradan ulaş. Aktarılacak verileri gözden geçir, hedef sınıfı doğrula ve işlem sonuçlarını takip et."/>


        <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <h2 className="text-lg font-bold text-slate-900">Rehberlik sınıfım</h2>
          <div className="mt-4 flex flex-wrap items-center justify-between gap-2 rounded-xl bg-emerald-50 p-3 text-sm text-emerald-900">
            <p>İşlem yapılacak sınıf: <strong>{label}</strong></p>
            <Link href={`/siniflarim/${selectedClass}/kitaplar`} className="font-semibold underline">Kitap & Okuma ekranını aç →</Link>
          </div>
          <p className="mt-3 text-xs text-slate-500">Bu merkezde işlemler rehberlik sınıfın {label} için hazırlanır. e-Okul’daki hedef sınıf aktarım sırasında ayrıca doğrulanır.</p>
        </section>

        <SectionMenu label="e-Okul Merkezi alt menüsü" groups={groups.map(group=>({title:group.title,items:group.items.map(item=>({id:item.title,title:item.title,description:item.description,icon:"transfer",unavailable:!item.path,href:item.path==="sync"?"/e-okul/esitle":item.path==="report-remarks"?"/e-okul/karne-gorusleri":item.path==="activity-grades"?"/e-okul/ders-ici-etkinlik":item.path==="exam-grades"?"/e-okul/not-girisi":item.path?`/siniflarim/${selectedClass}/kitaplar/${item.path}`:undefined}))}))}/>
        <p className="pb-4 text-sm leading-6 text-slate-500">Kitaplık aktarımında kayıt, e-Okul panelindeki sınıf onayı ve tek kitap denemesiyle başlar. Diğer bölümlerin gönderme ve kaydetme bağlantıları sonraki geliştirmelerde eklenecek.</p>
      </div>
    </main>
  );
}



