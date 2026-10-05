"use client";
import {useParams} from "next/navigation";
import PageHeader from "../../components/PageHeader";
import ReturnLink from "../../components/ReturnLink";
import SavedExamResults from "../../sinavlar/SavedExamResults";
import {getClassById} from "../../data/school";
import useClassData from "./useClassData";
export default function SinifSonuclari(){
 const {classId}=useParams<{classId:string}>(),schoolClass=getClassById(classId);
 const {students,loading,error}=useClassData(classId);
 if(!schoolClass)return <main className="p-8">Sınıf bulunamadı.</main>;
 return <main className="mx-auto max-w-7xl space-y-6 p-5 md:p-8"><PageHeader title={`${schoolClass.name} · Sınav ve Kazanım Sonuçları`} icon="exam" actions={<ReturnLink fallbackHref={`/siniflarim/${classId}/basari-analizi`} className="ui-button ui-button-secondary">← Başarı Analizi</ReturnLink>}/>{loading?<section className="ui-panel">Öğrenciler yükleniyor…</section>:error?<section className="ui-panel" role="alert">Öğrenci listesi açılamadı: {error}</section>:<SavedExamResults classId={classId} roster={students} className={schoolClass.name}/>}</main>;
}
