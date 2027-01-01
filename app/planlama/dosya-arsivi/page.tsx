import Link from "next/link";
import PageHeader from "../../components/PageHeader";
import AccountFileArchive from "../../sinavlar/AccountFileArchive";

export default function Page() {
  return (
    <main className="mx-auto w-full space-y-5 p-6">
      <PageHeader
        title="Plan Dosya Arşivi"
        icon="plan"
        description="Kaydedilmiş yıllık, günlük ve çalışma planı dosyalarınızı görüntüleyin."
        actions={<Link href="/planlama" className="ui-button ui-button-secondary">← Planlama</Link>}
      />
      <AccountFileArchive scope="plan" />
    </main>
  );
}
