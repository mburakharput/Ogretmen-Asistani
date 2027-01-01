import ReturnLink from "../../components/ReturnLink";
import PageHeader from "../../components/PageHeader";
import { clubsSource, sourceChecked } from "../../data/social-activities";
import ClubCatalog from "./ClubCatalog";

export default function Page() {
  return (
    <main className="mx-auto w-full space-y-5 p-5 md:p-8">
      <PageHeader
        title="Sosyal Kulüp Dosyaları"
        icon="star"
        meta="MEB · Türkiye Yüzyılı Maarif Modeli"
        description="5 ana tema altında 48 öğrenci kulübü ve tüm okullarda kurulması zorunlu 8 kulüp için ayrı çalışma dosyası."
        actions={
          <>
            <ReturnLink fallbackHref="/evraklar" className="ui-button ui-button-secondary">
              ← Evrak Merkezi
            </ReturnLink>
            <a
              href={clubsSource}
              target="_blank"
              rel="noopener noreferrer"
              className="ui-button ui-button-secondary"
            >
              MEB TEGM ↗
            </a>
          </>
        }
      />
      <p className="text-sm leading-6 text-slate-600">
        Türkiye Yüzyılı Maarif Modeli Sosyal Etkinlikler Politika Belgesi doğrultusunda her okulda
        8 zorunlu kulübün kurulması ve her öğrencinin en az bir kulübe üye olması esastır. Kaynak
        kontrolü: {sourceChecked}.
      </p>
      <ClubCatalog />
    </main>
  );
}
