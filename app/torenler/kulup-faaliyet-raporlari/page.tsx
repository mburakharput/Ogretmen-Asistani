import ReturnLink from "../../components/ReturnLink";
import PageHeader from "../../components/PageHeader";
import ClubCatalog from "../../evraklar/kulup-dosyalari/ClubCatalog";
export default function Page(){return <main className="mx-auto max-w-6xl space-y-6 p-5 md:p-8"><PageHeader title="Sosyal Kulüp Faaliyet Raporları" icon="documents" description="Faaliyet raporu hazırlamak istediğin kulübü seç." actions={<ReturnLink fallbackHref="/torenler" className="ui-button ui-button-secondary">← Tören & Etkinlikler</ReturnLink>}/><ClubCatalog reports/></main>;}
