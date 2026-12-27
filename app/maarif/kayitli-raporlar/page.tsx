import PageHeader from "../../components/PageHeader";
import ReturnLink from "../../components/ReturnLink";
import KayitliRaporlar from "../KayitliRaporlar";
export default function Page(){return <main className="mx-auto max-w-7xl space-y-6 p-5 md:p-8"><PageHeader title="Kayıtlı Maarif Raporları" icon="bookmark" description="Bu bilgisayara kaydettiğin raporları aç, düzenle, indir veya yazdır." actions={<ReturnLink fallbackHref="/maarif" className="ui-button ui-button-secondary">← Maarif Modeli</ReturnLink>}/><KayitliRaporlar/></main>;}
