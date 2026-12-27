import Link from "./OriginLink";
import ReturnLink from "./ReturnLink";
import PageHeader from "./PageHeader";
import SectionMenu from "./SectionMenu";
import AppIcon, { iconTone } from "./AppIcon";

export type MenuHubItem = {
  title: string;
  description: string;
  href?: string;
  icon?: string;
  group?: string;
};

export type MenuQuickAction = {
  title: string;
  description: string;
  href: string;
  icon: string;
};

export default function BelgeMenusu({
  title,
  description,
  items,
  quickActions,
  allToolsLabel,
  allToolsHref,
  backHref = "/",
  backLabel = "← Ana Panel",
  icon = "documents",
}: {
  title: string;
  description: string;
  items: MenuHubItem[];
  quickActions?: MenuQuickAction[];
  allToolsLabel?: string;
  allToolsHref?: string;
  backHref?: string;
  backLabel?: string;
  icon?: string;
}) {
  const names = [...new Set(items.map((item) => item.group ?? ""))];
  const groups = names.map((name) => ({
    title: name || undefined,
    items: items
      .filter((item) => (item.group ?? "") === name)
      .map((item, index) => ({
        id: name + index,
        title: item.title,
        description: item.description,
        href: item.href,
        unavailable: !item.href,
        icon: item.icon ?? "documents",
      })),
  }));

  const sectionMenu = <SectionMenu label={title + " alt menüsü"} groups={groups} />;

  return (
    <main className="mx-auto max-w-6xl space-y-5 p-5 md:p-8">
      <PageHeader
        actions={
          <ReturnLink fallbackHref={backHref} className="ui-button ui-button-secondary">
            {backLabel}
          </ReturnLink>
        }
        title={title}
        description={description}
        icon={icon}
      />

      {quickActions && quickActions.length > 0 && allToolsHref ? (
        <>
          <section aria-label="Hızlı başlangıç" className="ui-panel space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-base font-semibold text-slate-800">Ne yapmak istiyorsun?</h2>
              <span className="text-xs text-slate-500">En sık kullanılan {quickActions.length} işlem</span>
            </div>
            <div className={`grid gap-3 sm:grid-cols-2 ${quickActions.length >= 4 ? "lg:grid-cols-4" : "lg:grid-cols-3"}`}>
              {quickActions.map((action) => (
                <Link key={action.href + action.title} href={action.href} className="ui-menu-option">
                  <span className="ui-menu-icon" style={iconTone(action.icon)}>
                    <AppIcon name={action.icon} />
                  </span>
                  <span className="ui-menu-copy">
                    <span className="ui-menu-title">{action.title}</span>
                    <span className="ui-menu-description">{action.description}</span>
                  </span>
                </Link>
              ))}
            </div>
          </section>

          <Link
            href={allToolsHref}
            className="ui-menu-option flex items-center justify-between"
            style={{ minHeight: 68 }}
          >
            <span className="flex items-center gap-3">
              <span className="ui-menu-icon" style={iconTone("toolbox")}>
                <AppIcon name="toolbox" />
              </span>
              <span className="ui-menu-copy">
                <span className="ui-menu-title">
                  {allToolsLabel || `Tüm ${title.toLocaleLowerCase("tr-TR")} araçları`} ({items.length})
                </span>
                <span className="ui-menu-description">
                  Ayrı sayfada kategorilere ayrılmış ve aranabilir tam liste.
                </span>
              </span>
            </span>
            <span className="ui-menu-end">
              <AppIcon name="arrow" className="ui-menu-arrow h-5 w-5" />
            </span>
          </Link>
        </>
      ) : (
        sectionMenu
      )}
    </main>
  );
}
