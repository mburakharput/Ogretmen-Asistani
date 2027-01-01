import Link from "next/link";
import PageHeader from "../../components/PageHeader";
import AccountFileArchive from "../../sinavlar/AccountFileArchive";

export default function Page() {
  return (
    <main className="mx-auto w-full space-y-5 p-6">
      <PageHeader
        title="Okuma Dosyaları Arşivi"
        icon="book"
        description="Rehberlik ve okuma çalışmalarına ait kayıtlı dosyalarınızı yönetin."
        actions={<Link href="/rehberlik" className="ui-button ui-button-secondary">← Rehberlik</Link>}
      />
      <AccountFileArchive scope="reading" />
    </main>
  );
}
