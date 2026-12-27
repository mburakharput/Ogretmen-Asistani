import PageHeader from "../../components/PageHeader";
import ReturnLink from "../../components/ReturnLink";
import MaarifReportWorkspace from "../MaarifReportWorkspace";
import { resolveMaarifRouteParams } from "../maarif-list";

export default async function Page({
  searchParams,
}: {
  searchParams: Promise<{ ay?: string | string[]; id?: string | string[] }>;
}) {
  const params = await searchParams;
  const { startLegacy, initialDocumentId } = resolveMaarifRouteParams(params);

  return (
    <main className="mx-auto max-w-7xl space-y-6 p-5 md:p-8">
      <PageHeader
        title="Aylık Maarif Raporu"
        icon="maarif"
        description="Sınıf, yıl ve ayı seç; rapor yıllık plan ve kayıtlarından hazırlansın. Düzenle, bu bilgisayara kaydet, indir veya yazdır."
        actions={<ReturnLink fallbackHref="/maarif" className="ui-button ui-button-secondary">← Maarif Modeli</ReturnLink>}
      />
      <MaarifReportWorkspace startLegacy={startLegacy} initialDocumentId={initialDocumentId} />
    </main>
  );
}
