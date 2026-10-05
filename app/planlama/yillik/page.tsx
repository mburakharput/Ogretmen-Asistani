import PageHeader from "../../components/PageHeader";
import ReturnLink from "../../components/ReturnLink";
import YillikPlanlar from "../YillikPlanlar";
export default function Page(){return <main className="mx-auto max-w-7xl space-y-6 p-5 md:p-8"><PageHeader title="Yıllık Planlar" icon="plan" description="Türkçe yıllık planlarını öğretim yılına göre hesabında sakla ve indir." actions={<ReturnLink fallbackHref="/planlama" className="ui-button ui-button-secondary">← Planlama</ReturnLink>}/><YillikPlanlar/></main>;}
