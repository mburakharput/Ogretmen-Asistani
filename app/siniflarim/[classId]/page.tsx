"use client";
import {useParams} from "next/navigation";
import PageHeader from "../../components/PageHeader";
import ReturnLink from "../../components/ReturnLink";
import {MenuOption} from "../../components/SectionMenu";
import {getClassById} from "../../data/school";
import useClassData from "./useClassData";
export default function Page(){
 const {classId}=useParams<{classId:string}>(),schoolClass=getClassById(classId);
 const {students,loading,error}=useClassData(classId);
 if(!schoolClass)return <main className="p-8"><h1>Sınıf bulunamadı</h1><ReturnLink fallbackHref="/siniflarim">← Sınıflarım</ReturnLink></main>;
 return <main className="mx-auto max-w-7xl space-y-6 p-5 md:p-8">
  <PageHeader title={`${schoolClass.name} Sınıfı`} icon="classes" meta={schoolClass.guidance?"Rehberlik sınıfım":"Ders sınıfım"} description={`${loading||error?"—":students.length} öğrenci · ${schoolClass.branch}`} actions={<ReturnLink fallbackHref="/siniflarim" className="ui-button ui-button-secondary">← Sınıflarım</ReturnLink>}/>
  <section className="ui-menu-grid">
   <MenuOption title="Öğrenciler" description="Öğrenci listesi, kayıt ekleme, Excel aktarımı ve sınıf yönetimi." icon="classes" href={`/siniflarim/${classId}/ogrenciler`}/>
   <MenuOption title="Başarı Analizi" description="Sınıfa ait sınav sonuçları, kazanım analizi ve öğrenci bazında değerlendirme." icon="exam" href={`/siniflarim/${classId}/basari-analizi`}/>
   <MenuOption title="Kitap & Okuma" description="Sınıf kitaplığı, dağıtım, okuma takibi ve e-Okul aktarımı." icon="book" href={`/siniflarim/${classId}/kitaplar`}/>
   <MenuOption title="Sınavlar" description="Sınav hazırlama, kayıtlı sınavlar ve puan işlemleri." icon="exam" href={`/siniflarim/${classId}/sinavlar`}/>
  </section>
 </main>;
}
