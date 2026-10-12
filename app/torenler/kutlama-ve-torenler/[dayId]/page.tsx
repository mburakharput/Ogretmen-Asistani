import {notFound} from "next/navigation";
import PageHeader from "../../../components/PageHeader";
import ReturnLink from "../../../components/ReturnLink";
import OriginLink from "../../../components/OriginLink";
import {officialDays} from "../../../data/social-activities";
import TeacherToolEditor from "../../../evraklar/araclar/TeacherToolEditor";
export function generateStaticParams(){return officialDays.map(day=>({dayId:String(day.id)}));}
export default async function Page({params}:{params:Promise<{dayId:string}>}){
 const {dayId}=await params;
 const day=officialDays.find(d=>String(d.id)===dayId);
 if(!day)notFound();
 return <main className="mx-auto max-w-6xl space-y-6 p-5 md:p-8">
  <PageHeader title={day.title+" · Program"} icon="flag" meta={day.date}
   description="Hazır sunucu metinleri ve program akışı; yer, saat ve görevleri okul programına göre tamamla."
   actions={<ReturnLink className="ui-button ui-button-secondary" fallbackHref="/torenler/kutlama-ve-torenler">← Gün ve hafta listesi</ReturnLink>}/>
  <div className="flex flex-wrap gap-2 items-center">
   <OriginLink href={`/torenler/panolar/${dayId}`} className="ui-button ui-button-secondary">
    Bu günün pano seti →
   </OriginLink>
  </div>
  <TeacherToolEditor key={dayId} kind="kutlama" context={dayId} contextTitle={day.title}/>
 </main>;
}
