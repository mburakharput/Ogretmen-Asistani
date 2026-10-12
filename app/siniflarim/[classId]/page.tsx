"use client";
import {useParams} from "next/navigation";
import PageHeader from "../../components/PageHeader";
import ReturnLink from "../../components/ReturnLink";
import {MenuOption} from "../../components/SectionMenu";
import Link from "../../components/OriginLink";
import AppIcon from "../../components/AppIcon";
import {getClassById} from "../../data/school";
import useClassData from "./useClassData";
export default function Page(){
 const {classId}=useParams<{classId:string}>(),schoolClass=getClassById(classId),base=`/siniflarim/${classId}`;
 const {students,loading,error}=useClassData(classId);
 if(!schoolClass)return <main className="p-8"><h1>Sınıf bulunamadı</h1><ReturnLink fallbackHref="/siniflarim">← Sınıflarım</ReturnLink></main>;
 const bookLinks=[
  {id:"library",title:"Sınıf kitaplığı",description:"Kitapları, kayıtları ve sınıf kitaplığını yönet.",href:base+"/kitaplar/kitaplik"},
  {id:"reading",title:"Okuma özeti ve öğrenci takibi",description:"Okunan kitapları, sayfaları ve öğrenci durumlarını gör.",href:base+"/kitaplar/okuma-ozeti"},
  {id:"distribute",title:"Kitap dağıtımı",description:"Öğrencilere kitap dağıtımını yönet.",href:base+"/kitaplar/kitaplik/dagit"},
  {id:"tracking",title:"Okuma durumlarını güncelle",description:"Dağıtılan kitapların okuma durumlarını takip et.",href:base+"/kitaplar/kitaplik/oku"},
  {id:"evaluation",title:"Kitap değerlendirme formları",description:"Okuma dosyası, özet, olay ve öğretmen değerlendirme formları.",href:base+"/kitaplar/degerlendirme"},
  {id:"period",title:"Dönem kitap dosyaları ve değerlendirme",description:"Dönem boyunca okunan kitaplar ve öğretmen değerlendirmeleri.",href:base+"/kitaplar/degerlendirme/donem"},
  {id:"library-export",title:"Kitaplığı e-Okul’a aktar",description:"Sınıf kitaplığını e-Okul paneline teslim et.",href:base+"/kitaplar/eokul?bolum=library"},
  {id:"reading-export",title:"Okunan kitapları e-Okul’a aktar",description:"Tamamlanan öğrenci okuma kayıtlarını aktar.",href:base+"/kitaplar/eokul?bolum=reading"},
 ];
 return <main className="mx-auto max-w-7xl space-y-6 p-5 md:p-8">
  <PageHeader title={`${schoolClass.name} Sınıfı`} icon="classes" meta={schoolClass.guidance?"Rehberlik sınıfım":"Ders sınıfım"} description={`${loading||error?"—":students.length} öğrenci · ${schoolClass.branch}`} actions={<ReturnLink fallbackHref="/siniflarim" className="ui-button ui-button-secondary">← Sınıflarım</ReturnLink>}/>
  <section className="ui-menu-grid">
   <MenuOption title="Öğrenciler" description="Öğrenci listesi, kayıt ekleme, Excel aktarımı ve sınıf yönetimi." icon="classes" href={`${base}/ogrenciler`}/>
   <MenuOption title="Başarı Analizi" description="Sınıfa ait sınav sonuçları, kazanım analizi ve öğrenci bazında değerlendirme." icon="exam" href={`${base}/basari-analizi`}/>
   <MenuOption title="Sınavlar" description="Sınav hazırlama, kayıtlı sınavlar ve puan işlemleri." icon="exam" href={`${base}/sinavlar`}/>
  </section>
  <details className="ui-panel group" open>
   <summary className="flex cursor-pointer list-none items-center gap-3 p-2">
    <span className="ui-menu-icon"><AppIcon name="book"/></span>
    <span className="flex-1"><span className="ui-menu-title">Kitap ve okuma</span><span className="ui-menu-description block">Sınıf kitaplığı, dağıtım, okuma takibi, değerlendirme ve e-Okul aktarımı.</span></span>
    <span className="ui-menu-end"><AppIcon name="arrow" className="h-4 w-4 transition-transform group-open:rotate-90"/></span>
   </summary>
   <div className="ui-menu-groups pt-2">
    <section className="ui-menu-group">
     <div className="ui-menu-grid">
      {bookLinks.map(item=><Link key={item.id} href={item.href} className="ui-menu-option"><span className="ui-menu-icon"><AppIcon name="book"/></span><span className="ui-menu-copy"><span className="ui-menu-title">{item.title}</span>{item.description&&<span className="ui-menu-description">{item.description}</span>}</span><span className="ui-menu-end"><AppIcon name="arrow" className="h-4 w-4"/></span></Link>)}
     </div>
    </section>
    <p className="mt-2 px-2 text-xs text-slate-500">İşlemler yalnızca <strong>{schoolClass.name}</strong> sınıfının öğrencileriyle çalışır. Tüm kitap işlemlerini tek ekranda görmek için <Link href={`${base}/kitaplar`} className="font-semibold underline">Kitap ve okuma menüsünü aç</Link>.</p>
   </div>
  </details>
 </main>;
}
