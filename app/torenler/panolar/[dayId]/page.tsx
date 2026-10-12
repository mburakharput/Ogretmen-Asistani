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
  <PageHeader title={day.title+" · Pano seti"} icon="board" meta={day.date}
   description="Hazır pano kartları, slogan, şiir ve öğrenci etkinliği; doğrudan indir veya isteğe göre düzenle."
   actions={<ReturnLink className="ui-button ui-button-secondary" fallbackHref="/torenler/panolar">← Gün ve hafta listesi</ReturnLink>}/>
  <div className="flex flex-wrap gap-2 items-center">
   <OriginLink href={`/torenler/kutlama-ve-torenler/${dayId}`} className="ui-button ui-button-secondary">
    Bu günün tören programı →
   </OriginLink>
  </div>
  <TeacherToolEditor key={dayId} kind="pano" context={dayId} contextTitle={day.title}/>
 </main>;
}
