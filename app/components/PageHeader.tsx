import type { ReactNode } from "react";
import AppIcon, { iconTone } from "./AppIcon";
import NavGroupLabel from "./NavGroupLabel";
export default function PageHeader({title, description, icon = "documents", meta, actions, corner}: {
 title: ReactNode; description?: ReactNode; icon?: string; meta?: ReactNode; actions?: ReactNode; corner?: ReactNode;
}) {
 return <header className="ui-page-header">
  <div className="flex flex-wrap items-start justify-between gap-4">
  <div className="ui-page-header-main">
   <span className="ui-page-header-icon" style={iconTone(icon)}><AppIcon name={icon} className="h-6 w-6"/></span>
   <div className="min-w-0"><p className="ui-page-meta">{meta ?? <NavGroupLabel/>}</p><h1 className="ui-page-title">{title}</h1></div>
  </div>
  {corner && <div className="ml-auto shrink-0">{corner}</div>}
  </div>
  {description && <p className="ui-page-description">{description}</p>}
  {actions && <div className="ui-page-actions">{actions}</div>}
 </header>;
}
