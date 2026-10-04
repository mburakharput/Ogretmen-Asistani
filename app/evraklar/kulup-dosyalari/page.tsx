import ReturnLink from "../../components/ReturnLink";
import PageHeader from "../../components/PageHeader";
import {clubsSource,sourceChecked} from "../../data/social-activities";
import ClubCatalog from "./ClubCatalog";
export default function Page(){return <main className="mx-auto max-w-6xl space-y-6 p-5 md:p-8"><PageHeader title="Sosyal Kulüp Dosyaları" icon="documents" meta="MEB · EK-4" description="Her sosyal kulüp için ayrı dosya sayfası." actions={<><ReturnLink fallbackHref="/evraklar" className="ui-button ui-button-secondary">← Evrak Merkezi</ReturnLink><a href={clubsSource+"#page=11"} target="_blank" rel="noopener noreferrer" className="ui-button ui-button-secondary">MEB kulüp çizelgesini aç ↗</a></>}/><p className="text-sm leading-6 text-slate-500">EK-4 seçenek havuzudur; tüm kulüplerin her ortaokulda açılması zorunlu değildir. Okulunda açılan kulübün dosyasını seç. Kaynak kontrolü: {sourceChecked}.</p><ClubCatalog/></main>;}
