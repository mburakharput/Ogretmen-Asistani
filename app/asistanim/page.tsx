import AsistanimTabs from "./AsistanimTabs";
import PageHeader from "../components/PageHeader";
import Link from "../components/OriginLink";

export default function Page() {
  const month = new Intl.DateTimeFormat("sv-SE", {
    timeZone: "Europe/Istanbul",
    year: "numeric",
    month: "2-digit",
  }).format(new Date());

  return (
    <main className="mx-auto max-w-7xl space-y-5 p-4 md:p-6">
      <PageHeader
        title="Asistanım"
        icon="calendar"
        description="Derslerin, görevlerin, hatırlatıcıların ve takvimin tek sekmede düzenli."
        actions={
          <Link href="/" className="ui-button ui-button-secondary">
            ← Ana panel
          </Link>
        }
      />
      <AsistanimTabs month={month} />
    </main>
  );
}
