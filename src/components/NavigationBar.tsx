/** NavigationBar 导航栏：大标题随滚动折叠为内联标题（CSS 滚动驱动动画优先，JS 滚动监听兜底）。 */
import { useEffect, useRef } from "react";
import type { CSSProperties, ReactNode } from "react";
import "./NavigationBar.css";

/** 尾侧单个操作按钮。 */
export interface NavigationBarAction {
  /** 图标节点（SVG），通常 20pt。 */
  icon: ReactNode;
  /** 点击回调。 */
  onClick?: () => void;
}

/** NavigationBar 组件参数（9 个 prop）。旧 size 已删除，由 variant 取代。 */
export interface NavigationBarProps {
  /** 屏幕标题：大标题形态 34pt 粗体；inline 形态 17pt 半粗体居中。 */
  title: string;
  /** 形态变体：large（默认，滚动折叠）或 inline（内联收起形态）。 */
  variant?: "large" | "inline";
  /**
   * 设置后返回按钮变为带箭头与文案的玻璃胶囊；不设时为 40pt 玻璃圆形按钮。
   */
  backLabel?: string;
  /** 返回点击回调；仅当传入时渲染返回按钮。 */
  onBack?: () => void;
  /** 尾侧玻璃圆形操作按钮数组。 */
  actions?: NavigationBarAction[];
  /** 追加在 actions 之后的尾侧自定义内容。 */
  trailing?: ReactNode;
  /**
   * transparent（默认）：大标题下透出内容，折叠时渐变出常规材质；
   * material：始终使用常规材质并带下方发丝线。
   */
  background?: "transparent" | "material";
  /** 根节点附加类名。 */
  className?: string;
  /** 根节点附加内联样式。 */
  style?: CSSProperties;
}

/** 折叠行程（px）：大标题栏总高 105 − 标准栏高 54 = 大标题高 41 + 底部留白 10。 */
const COLLAPSE_DISTANCE_PX = 51;

/** 向上查找最近的可滚动祖先；找不到时回退到 window（整页滚动）。 */
function findScrollParent(node: HTMLElement): HTMLElement | Window {
  let parent = node.parentElement;
  while (parent) {
    const style = window.getComputedStyle(parent);
    const overflowY = style.overflowY;
    const scrollable =
      overflowY === "auto" || overflowY === "scroll" || overflowY === "overlay";
    if (scrollable && parent.scrollHeight > parent.clientHeight) {
      return parent;
    }
    parent = parent.parentElement;
  }
  return window;
}

/** 检测浏览器是否原生支持 CSS 滚动驱动动画（animation-timeline: scroll()）。 */
function supportsScrollDrivenAnimation(): boolean {
  return (
    typeof CSS !== "undefined" &&
    typeof CSS.supports === "function" &&
    CSS.supports("animation-timeline", "scroll()")
  );
}

/** 内置返回箭头，造型对应 SF Symbol chevron.backward。 */
function ChevronIcon(): ReactNode {
  return (
    <svg
      width="20"
      height="20"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.6"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="m14.5 4.5-7 7.5 7 7.5" />
    </svg>
  );
}

/** iOS 26 导航栏：大标题随滚动折叠为内联标题，玻璃返回/操作按钮。 */
export function NavigationBar({
  title,
  variant = "large",
  backLabel,
  onBack,
  actions,
  trailing,
  background = "transparent",
  className,
  style,
}: NavigationBarProps): ReactNode {
  const rootRef = useRef<HTMLElement | null>(null);

  // 大标题折叠：优先 CSS 滚动驱动动画；不支持时用被动 scroll 监听写 CSS 变量兜底
  useEffect(() => {
    if (variant !== "large") return;
    const root = rootRef.current;
    if (!root) return;

    // 原生支持 animation-timeline: scroll() 时交给 CSS，不挂 JS 监听
    if (supportsScrollDrivenAnimation()) return;

    const scrollParent = findScrollParent(root);
    const scrollTarget: EventTarget = scrollParent;

    const writeProgress = () => {
      const el = rootRef.current;
      if (!el) return;
      const scrollTop =
        scrollParent === window
          ? window.scrollY ||
            document.documentElement.scrollTop ||
            document.body.scrollTop
          : (scrollParent as HTMLElement).scrollTop;
      const progress = Math.min(
        1,
        Math.max(0, scrollTop / COLLAPSE_DISTANCE_PX)
      );
      // 每帧只写 CSS 自定义属性，不触发 React 状态更新
      el.style.setProperty("--ad-navbar-collapse", progress.toFixed(4));
    };

    writeProgress();
    scrollTarget.addEventListener("scroll", writeProgress, { passive: true });
    window.addEventListener("resize", writeProgress, { passive: true });

    return () => {
      scrollTarget.removeEventListener("scroll", writeProgress);
      window.removeEventListener("resize", writeProgress);
    };
  }, [variant]);

  const backButton = onBack ? (
    <button
      type="button"
      className={`ad-navbar-back ad-glass${
        backLabel ? " ad-navbar-back-labeled" : ""
      }`}
      onClick={onBack}
    >
      <ChevronIcon />
      {backLabel && <span className="ad-navbar-back-label">{backLabel}</span>}
    </button>
  ) : null;

  const trailingContent =
    (actions && actions.length > 0) || trailing != null ? (
      <div className="ad-navbar-actions">
        {actions?.map((action, index) => (
          <button
            key={index}
            type="button"
            className="ad-navbar-action ad-glass"
            onClick={action.onClick}
          >
            <span className="ad-navbar-action-icon">{action.icon}</span>
          </button>
        ))}
        {trailing}
      </div>
    ) : null;

  if (variant === "inline") {
    const inlineRootClass = `ad-navbar ad-navbar-inline${
      background === "material"
        ? " ad-navbar-material ad-material-regular"
        : ""
    }${className ? ` ${className}` : ""}`;

    return (
      <header className={inlineRootClass} style={style}>
        <div className="ad-navbar-row">
          <div className="ad-navbar-side ad-navbar-side-leading">
            {backButton}
          </div>
          <h1 className="ad-navbar-title-inline">{title}</h1>
          <div className="ad-navbar-side ad-navbar-side-trailing">
            {trailingContent}
          </div>
        </div>
      </header>
    );
  }

  const largeRootClass = `ad-navbar ad-navbar-large${
    className ? ` ${className}` : ""
  }`;
  const barClass = `ad-navbar-bar${
    background === "material"
      ? " ad-navbar-material ad-material-regular"
      : ""
  }`;

  return (
    <header ref={rootRef} className={largeRootClass} style={style}>
      <div className={barClass}>
        {background === "transparent" && (
          <div className="ad-navbar-backdrop ad-material-regular" />
        )}
        <div className="ad-navbar-row">
          <div className="ad-navbar-side ad-navbar-side-leading">
            {backButton}
          </div>
          <h1 className="ad-navbar-title-inline">{title}</h1>
          <div className="ad-navbar-side ad-navbar-side-trailing">
            {trailingContent}
          </div>
        </div>
      </div>
      <h1 className="ad-navbar-title-large">{title}</h1>
    </header>
  );
}
