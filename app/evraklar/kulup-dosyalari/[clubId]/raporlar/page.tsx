import {notFound} from "next/navigation";
import PageHeader from "../../../../components/PageHeader";
import ReturnLink from "../../../../components/ReturnLink";
import {officialClubs} from "../../../../data/social-activities";
import TeacherToolEditor from "../../../araclar/TeacherToolEditor";
export default async function Page({params}:{params:Promise<{clubId:string}>}){const {clubId}=await params;const club=officialClubs.find(c=>c.id===clubId);if(!club)notFound();return <main className="mx-auto max-w-6xl space-y-6 p-5 md:p-8"><PageHeader title={club.title+" · Faaliyet raporu"} icon="documents" description="Kulübe özel amaç, takvim, görev ve faaliyet sonuçlarını düzenleyin." actions={<ReturnLink className="ui-button ui-button-secondary" fallbackHref="/evraklar/kulup-dosyalari">← Kulüpler</ReturnLink>}/><TeacherToolEditor key={clubId} kind="kulup" context={clubId+"-rapor"} contextTitle={club.title+" faaliyet raporu"}/></main>;}
