import { notFound } from "next/navigation";
import PageHeader from "../../../components/PageHeader";
import ReturnLink from "../../../components/ReturnLink";
import { clubThemes, officialClubs } from "../../../data/social-activities";
import TeacherToolEditor from "../../araclar/TeacherToolEditor";

export default async function Page({
  params,
}: {
  params: Promise<{ clubId: string }>;
}) {
  const { clubId } = await params;
  const club = officialClubs.find((c) => c.id === clubId);
  if (!club) notFound();
  const theme = clubThemes.find((t) => t.id === club.theme);
  return (
    <main className="mx-auto w-full space-y-5 p-5 md:p-8">
      <PageHeader
        title={`${club.title} · Çalışma dosyası`}
        icon={club.mandatory ? "star" : "documents"}
        meta={`${theme ? `${theme.code} · ${theme.title}` : "Sosyal Kulüp"}${club.mandatory ? " · Zorunlu Kulüp" : ""}`}
        description="Türkiye Yüzyılı Maarif Modeli kapsamında kulübe özel amaç, takvim, görev ve faaliyet sonuçlarını düzenleyin."
        actions={
          <ReturnLink
            className="ui-button ui-button-secondary"
            fallbackHref="/evraklar/kulup-dosyalari"
          >
            ← Kulüpler
          </ReturnLink>
        }
      />
      <TeacherToolEditor
        key={clubId}
        kind="kulup"
        context={clubId}
        contextTitle={`${club.title} çalışma dosyası`}
      />
    </main>
  );
}
