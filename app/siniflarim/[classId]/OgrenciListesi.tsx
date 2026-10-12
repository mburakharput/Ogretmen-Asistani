"use client";
import {useParams} from "next/navigation";
import PageHeader from "../../components/PageHeader";
import ReturnLink from "../../components/ReturnLink";
import OriginLink from "../../components/OriginLink";
import {getClassById} from "../../data/school";
import useClassData from "./useClassData";
import StudentList from "./StudentList";
import DirectRosterPull from "../../e-okul/DirectRosterPull";
export default function OgrenciListesi(){
 const {classId}=useParams<{classId:string}>(),schoolClass=getClassById(classId);
 const {students,archivedStudents,loading,error,reload}=useClassData(classId);
 if(!schoolClass)return <main className="p-8">Sınıf bulunamadı.</main>;
 return <main className="mx-auto max-w-7xl space-y-6 p-5 md:p-8"><PageHeader title={`${schoolClass.name} · Öğrenci Listesi`} icon="classes" actions={<ReturnLink fallbackHref={`/siniflarim/${classId}/ogrenciler`} className="ui-button ui-button-secondary">← Öğrenciler</ReturnLink>}/>
 <section className="ui-panel"><div className="mb-5 flex flex-wrap gap-3"><OriginLink href={`/siniflarim/${classId}/ekle`} className="ui-button ui-button-primary">Öğrenci ekle</OriginLink><OriginLink href={`/siniflarim/${classId}/aktar`} className="ui-button ui-button-secondary">Excel’den aktar</OriginLink>{schoolClass.grade===5&&<DirectRosterPull classId={classId} onChanged={()=>void reload()}/>}<button type="button" className="ui-button ui-button-secondary" disabled={loading} onClick={()=>void reload()}>Listeyi yenile</button></div>
 {loading?<p>Öğrenciler yükleniyor…</p>:error?<p role="alert">{error}</p>:!students.length?<p>Bu sınıfta henüz öğrenci yok.</p>:<StudentList students={students} classId={classId} onChanged={reload}/>}
 {archivedStudents.length>0&&<details className="mt-5"><summary>Arşivlenen öğrenciler · {archivedStudents.length}</summary><p>Kitap, değerlendirme ve BEP kayıtları korunur. e-Okul listesine aynı kimlikle dönen öğrenci güncelleme sırasında yeniden etkinleşir.</p>{archivedStudents.map(s=><OriginLink key={s.id} href={`/siniflarim/${classId}/ogrenciler/${s.id}`} className="block py-2">{s.student_no} · {s.first_name} {s.last_name} · Öğrenci kartını aç</OriginLink>)}</details>}
 </section></main>;
}

