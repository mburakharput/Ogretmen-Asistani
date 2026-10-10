import PageHeader from "../../components/PageHeader";
import ReturnLink from "../../components/ReturnLink";
import AnnualOutcomePanel from "./AnnualOutcomePanel";
export default function Page(){return <main className="mx-auto max-w-6xl space-y-6 p-5 md:p-8"><PageHeader title="Tüm yıl öğrenme çıktıları" icon="outcomes" description="Türkçe yıllık planını hafta, tema, çıktı ve süreç bileşenleriyle birlikte inceleyin." actions={<ReturnLink className="ui-button ui-button-secondary" fallbackHref="/planlama">← Planlama</ReturnLink>}/><AnnualOutcomePanel/></main>;}
