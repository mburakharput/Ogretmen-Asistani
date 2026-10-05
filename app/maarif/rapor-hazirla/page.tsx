import PageHeader from "../../components/PageHeader";
import ReturnLink from "../../components/ReturnLink";
import MaarifEditor from "../MaarifEditor";
export default function Page(){return <main className="mx-auto max-w-7xl space-y-6 p-5 md:p-8"><PageHeader title="Aylık Maarif Raporu" icon="book" description="Ayı seç, raporu düzenle, hesabına kaydet, indir veya yazdır." actions={<ReturnLink fallbackHref="/maarif" className="ui-button ui-button-secondary">← Maarif Modeli</ReturnLink>}/><MaarifEditor/></main>;}
