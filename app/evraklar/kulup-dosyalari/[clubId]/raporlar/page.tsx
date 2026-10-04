import {notFound} from "next/navigation";
import ReturnLink from "../../../../components/ReturnLink";
import PageHeader from "../../../../components/PageHeader";
import {officialClubs} from "../../../../data/social-activities";
export function generateStaticParams(){return officialClubs.map(club=>({clubId:club.id}));}
export default async function Page({params}:{params:Promise<{clubId:string}>}){const {clubId}=await params;const club=officialClubs.find(item=>item.id===clubId);if(!club)notFound();return <main className="mx-auto max-w-6xl space-y-6 p-5 md:p-8"><PageHeader title="Sosyal Kulüp Faaliyet Raporları" icon="documents" meta={club.title} description="Bu kulübün faaliyet raporlarının hazırlanacağı alan." actions={<ReturnLink fallbackHref={`/evraklar/kulup-dosyalari/${club.id}`} className="ui-button ui-button-secondary">← Kulüp Dosyası</ReturnLink>}/><section className="ui-panel"><h2 className="font-semibold">Faaliyet raporu taslağı</h2><p className="mt-2 text-sm text-slate-500">Bu kulübe özel rapor taslağı ve rapor hazırlama araçları henüz hazırlanmadı.</p></section></main>;}
