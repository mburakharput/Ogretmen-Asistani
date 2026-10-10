import PageHeader from "../../components/PageHeader";
import SectionMenu from "../../components/SectionMenu";
import ReturnLink from "../../components/ReturnLink";
import { teacherTools } from "./tool-catalog";

const items = (group: string) => Object.entries(teacherTools)
  .filter(([id, tool]) => tool.group === group && !["pano", "kutlama"].includes(id))
  .map(([id, tool]) => ({
    id, title: tool.title, description: tool.description,
    href: `/evraklar/araclar/${id}`, icon: tool.icon ?? "documents",
  }));

export default function Page() {
  return (
    <main className="mx-auto max-w-6xl space-y-6 p-5 md:p-8">
      <PageHeader title="Evrak ve plan araçları" icon="toolbox"
        description="Hazır içerikleri kullanın; belge, plan ve raporları çalışma alanına göre oluşturun."
        actions={<ReturnLink fallbackHref="/evraklar" className="ui-button ui-button-secondary">← Evraklar</ReturnLink>}
      />
      <SectionMenu groups={[
        { title: "Hazır panolar ve tören programları", items: [
          { id: "panolar", title: "Hazır pano setleri", description: "Gün ve haftaya göre kartlar, sloganlar, şiir ve öğrenci etkinliği.", href: "/torenler/panolar", icon: "board" },
          { id: "programlar", title: "Hazır kutlama ve anma metinleri", description: "Sunucu metinleri ve akış hazır; programın yerini, saatini ve görevlilerini tamamla.", href: "/torenler/kutlama-ve-torenler", icon: "events" },
        ] },
        { title: "Dilekçeler, tutanaklar ve öğretmen dosyası", items: items("Evraklar") },
        { title: "Ders ve çalışma planları", items: items("Planlama") },
        { title: "Rehberlik, öğrenci desteği ve veli iletişimi", items: items("Rehberlik") },
        { title: "Maarif raporları", items: items("Maarif") },
        { title: "Kulüp, gezi ve sosyal etkinlikler", items: items("Etkinlikler") },
        { title: "Katılım ve değerlendirme ölçekleri", items: items("Ölçme ve değerlendirme") },
      ]} />
    </main>
  );
}