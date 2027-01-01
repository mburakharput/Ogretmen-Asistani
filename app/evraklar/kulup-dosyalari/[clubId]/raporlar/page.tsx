import { notFound } from "next/navigation";
import PageHeader from "../../../../components/PageHeader";
import ReturnLink from "../../../../components/ReturnLink";
import { clubThemes, officialClubs } from "../../../../data/social-activities";
import TeacherToolEditor from "../../../araclar/TeacherToolEditor";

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
        title={`${club.title} · Faaliyet raporu`}
        icon={club.mandatory ? "star" : "documents"}
        meta={`${theme ? `${theme.code} · ${theme.title}` : "Sosyal Kulüp"}${club.mandatory ? " · Zorunlu Kulüp" : ""}`}
        description="Türkiye Yüzyılı Maarif Modeli kapsamında kulübe özel faaliyet sonuçlarını ve yıl sonu raporunu düzenleyin."
        actions={
          <ReturnLink
            className="ui-button ui-button-secondary"
            fallbackHref="/torenler/kulup-faaliyet-raporlari"
          >
            ← Kulüp Raporları
          </ReturnLink>
        }
      />
      <TeacherToolEditor
        key={clubId}
        kind="kulup"
        context={`${clubId}-rapor`}
        contextTitle={`${club.title} faaliyet raporu`}
      />
    </main>
  );
}
