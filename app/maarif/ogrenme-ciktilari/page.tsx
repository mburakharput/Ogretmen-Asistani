import PageHeader from "../../components/PageHeader";
import ReturnLink from "../../components/ReturnLink";
import OutcomeBrowser from "./OutcomeBrowser";

export default function Page() {
  return <main className="mx-auto max-w-6xl space-y-6 p-5 md:p-8">
    <PageHeader title="2026 Öğrenme Çıktıları" icon="maarif"
      description="5. sınıf Türkçe programının dinleme/izleme, konuşma, okuma ve yazma çıktıları ile resmî süreç bileşenleri."
      actions={<ReturnLink fallbackHref="/maarif" className="ui-button ui-button-secondary">← Maarif Modeli</ReturnLink>} />
    <OutcomeBrowser />
  </main>;
}
