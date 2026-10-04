import {notFound} from "next/navigation";
import ReturnLink from "../../../components/ReturnLink";
import PageHeader from "../../../components/PageHeader";
import {officialDays} from "../../../data/social-activities";
export function generateStaticParams(){return officialDays.map(day=>({dayId:String(day.id)}));}
export default async function Page({params}:{params:Promise<{dayId:string}>}){const {dayId}=await params;const day=officialDays.find(item=>String(item.id)===dayId);if(!day)notFound();const title=day.title;return <main className="mx-auto max-w-6xl space-y-6 p-5 md:p-8"><PageHeader title={title+" · Pano"} icon="documents" meta={day.date} actions={<ReturnLink fallbackHref="/torenler/panolar" className="ui-button ui-button-secondary">← Panolar</ReturnLink>}/><section className="ui-panel"><h2 className="font-semibold">Pano hazırlama alanı</h2><p className="mt-2 text-sm text-slate-500">Bu günün pano metinleri, görselleri ve yazdırılabilir düzeni henüz hazırlanmadı.</p></section></main>;}
