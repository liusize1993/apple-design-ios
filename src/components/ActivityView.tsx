/** ActivityView 分享面板：函数式 showActivityView 优先。 */
/**
 * ActivityView — iOS 27 share sheet (UIActivityViewController).
 * Presented as a Sheet: a horizontally scrolling row of apps (66pt
 * circular icon + 11pt name, 78 wide, 14 gap) above grouped action
 * cards (radius 26, #ededed) whose 52pt rows put the symbol leading
 * (32pt slot at x16) and the label at x56. An item with
 * `separator: true` ends the current card and starts a new one.
 */
import type { ReactNode } from "react";
import { Sheet } from "./Sheet";
import type { MenuItem } from "./Menu";
import "./ActivityView.css";

/** One app in the top row of an {@link ActivityView}. */
export interface ActivityApp {
  /** Name under the icon, 11pt. */
  label: string;
  /** Icon content, centered in the 60pt circle. */
  icon: ReactNode;
  /** Circle background. Default `--ad-gray5`. */
  iconBackground?: string;
  /** Called on tap, before the sheet closes. */
  onClick?: () => void;
}

/** Props for {@link ActivityView}. */
export interface ActivityViewProps {
  /** Whether the share sheet is presented. */
  open: boolean;
  /** Called when the sheet should dismiss. */
  onClose: () => void;
  /** Optional centered title above the app row. */
  title?: ReactNode;
  /** Apps in the horizontally scrolling top row. */
  apps?: ActivityApp[];
  /** Action rows, same item shape as Menu; `separator` splits cards. */
  actions?: MenuItem[];
  /** 形态：kit Card - Half Height / Card - Full Height。默认 halfHeight。 */
  variant?: "halfHeight" | "fullHeight";
  /** 标题下副标题（kit Headers Title + Subtitle）。 */
  subtitle?: ReactNode;
  /** Extra class on the sheet card. */
  className?: string;
  /**
   * Portal target. Default `document.body`. The imperative show*
   * functions pass their mount slot so appearance attributes and
   * stacking order inherit into the portal.
   */
  container?: HTMLElement | null;
}

/** Share sheet built on {@link Sheet}. */
export function ActivityView({
  open,
  onClose,
  title,
  apps = [],
  actions = [],
  variant = "halfHeight",
  subtitle,
  className,
  container,
}: ActivityViewProps) {
  // Split actions into grouped cards at separator items.
  const groups: MenuItem[][] = [];
  let current: MenuItem[] = [];
  for (const item of actions) {
    if (item.label != null) current.push(item);
    if (item.separator) {
      if (current.length) groups.push(current);
      current = [];
    }
  }
  if (current.length) groups.push(current);

  return (
    <Sheet
      open={open}
      onClose={onClose}
      detents={{ values: ["medium", "large"], initial: variant === "fullHeight" ? "large" : "medium" }}
      title={subtitle != null ? <span className="ad-activityview-header"><span>{title}</span><span className="ad-activityview-subtitle">{subtitle}</span></span> : title}
      className={className}
      container={container}
    >
      <div className="ad-activityview">
        {apps.length > 0 && (
          <div className="ad-activityview-apps">
            {apps.map((app, i) => (
              <button
                key={i}
                type="button"
                className="ad-activityview-app"
                onClick={() => {
                  app.onClick?.();
                  onClose();
                }}
              >
                <span
                  className="ad-activityview-app-icon"
                  style={
                    app.iconBackground
                      ? { background: app.iconBackground }
                      : undefined
                  }
                >
                  {app.icon}
                </span>
                <span className="ad-activityview-app-label">{app.label}</span>
              </button>
            ))}
          </div>
        )}
        {groups.map((group, gi) => (
          <div key={gi} className="ad-activityview-group">
            {group.map((item, i) => (
              <div key={i}>
                {item.sectionTitle != null && (
                  <div className="ad-activityview-section">
                    {item.sectionTitle}
                  </div>
                )}
                <button
                  type="button"
                  disabled={item.disabled}
                  className={[
                    "ad-activityview-row",
                    item.role === "destructive"
                      ? "ad-activityview-row-destructive"
                      : "",
                  ]
                    .filter(Boolean)
                    .join(" ")}
                  onClick={() => {
                    item.onClick?.();
                    onClose();
                  }}
                >
                  {item.icon != null && (
                    <span className="ad-activityview-row-icon">
                      {item.icon}
                    </span>
                  )}
                  <span className="ad-activityview-row-label">
                    {item.label}
                  </span>
                </button>
              </div>
            ))}
          </div>
        ))}
      </div>
    </Sheet>
  );
}
