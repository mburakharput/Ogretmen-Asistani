import ReturnLink from "../../components/ReturnLink";
import PageHeader from "../../components/PageHeader";
import ObservanceCatalog from "../ObservanceCatalog";
export default function Page(){return <main className="mx-auto max-w-6xl space-y-6 p-5 md:p-8"><PageHeader title="Belirli Gün ve Hafta Panoları" icon="events" description="MEB çizelgesindeki her gün ve hafta için ayrı pano alanı." actions={<ReturnLink fallbackHref="/torenler" className="ui-button ui-button-secondary">← Tören & Etkinlikler</ReturnLink>}/><ObservanceCatalog mode="pano"/></main>;}
