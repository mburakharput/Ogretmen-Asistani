import ReturnLink from "../../components/ReturnLink";
import {notFound} from "next/navigation";
import PageHeader from "../../components/PageHeader";
const types:Record<string,string>={yillik:"Yıllık planlar",haftalik:"Haftalık planlar",gunluk:"Günlük planlar"};
export default async function Page({params}:{params:Promise<{tur:string}>}){const {tur}=await params;const title=types[tur];if(!title)notFound();return <main className="mx-auto max-w-6xl space-y-6 p-5 md:p-8"><PageHeader title={title} icon="plan" description="Türkçe dersi planlama alanı" actions={<ReturnLink fallbackHref="/planlama" className="ui-button ui-button-secondary">← Planlama</ReturnLink>}/><section className="ui-panel"><h2 className="font-semibold">Plan taslağı hazırlanıyor</h2><p className="mt-2 text-sm text-slate-500">Bu bölümün plan ekleme, düzenleme ve indirme araçları henüz hazırlanmadı.</p></section></main>;}
