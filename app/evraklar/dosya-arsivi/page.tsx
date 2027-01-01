import Link from "next/link";
import PageHeader from "../../components/PageHeader";
import AccountFileArchive from "../../sinavlar/AccountFileArchive";

export default function Page() {
  return (
    <main className="mx-auto w-full space-y-5 p-6">
      <PageHeader
        title="Evrak Dosya Arşivi"
        icon="documents"
        description="Bilgisayarınıza yüklediğiniz ve kaydettiğiniz evrak dosyalarını tek yerden yönetin."
        actions={<Link href="/evraklar" className="ui-button ui-button-secondary">← Evrak Merkezi</Link>}
      />
      <AccountFileArchive scope="document" />
    </main>
  );
}
