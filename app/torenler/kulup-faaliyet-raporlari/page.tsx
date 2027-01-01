import ReturnLink from "../../components/ReturnLink";
import PageHeader from "../../components/PageHeader";
import ClubCatalog from "../../evraklar/kulup-dosyalari/ClubCatalog";

export default function Page() {
  return (
    <main className="mx-auto w-full space-y-5 p-5 md:p-8">
      <PageHeader
        title="Sosyal Kulüp Faaliyet Raporları"
        icon="chart"
        meta="MEB · Türkiye Yüzyılı Maarif Modeli"
        description="5 tema ve 8 zorunlu kulüp yapısına göre faaliyet raporu hazırlamak istediğin kulübü seç."
        actions={
          <ReturnLink fallbackHref="/torenler" className="ui-button ui-button-secondary">
            ← Tören &amp; Etkinlikler
          </ReturnLink>
        }
      />
      <ClubCatalog reports />
    </main>
  );
}
