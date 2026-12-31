import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import type { CSSProperties, ReactNode } from 'react';
// 备注: 无 kit 源码；侧边栏宽 260，头部 54，行高 44，选中底色 --ad-drawer-selection，图标色 --ad-drawer-icon
import './Drawer.css';

/** Drawer 退出动画时长（ms）：照 Konsta UI（MIT）浮层 duration-400 口径。 */
export const DRAWER_EXIT_MS = 400;

/** 是否要求减少动态效果（此时退出动画直接跳过）。 */
function prefersReducedMotion(): boolean {
  return (
    typeof window !== "undefined" &&
    typeof window.matchMedia === "function" &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches
  );
}


export interface DrawerProps {
  /** 形态：kit BG Fullscreen / Floating Window。默认 fullscreen。 */
  variant?: "fullscreen" | "floating";
  /** 弹出模式开关：传 open/defaultOpen 才启用浮层滑入，不传为静态侧边栏。 */
  open?: boolean;
  /** 非受控初始开关（弹出模式）。 */
  defaultOpen?: boolean;
  /** 开关变化回调 onChange(open)：遮罩/Esc 关闭时触发。 */
  onChange?: (open: boolean) => void;
  /** 弹出侧：默认 left。 */
  side?: "left" | "right";
  /** 点遮罩是否关闭，默认 true。 */
  maskClosable?: boolean;
  header?: ReactNode;
  footer?: ReactNode;
  /** 搜索区：占位文字与 onChange(value)；不传不渲染。 */
  search?: { placeholder?: string; onChange?: (value: string) => void };
  children?: ReactNode;
  className?: string;
  style?: CSSProperties;
}

export interface DrawerSectionProps {
  title?: string;
  children?: ReactNode;
  className?: string;
  style?: CSSProperties;
}

export type DrawerTrailing = 'toggle' | 'symbol' | 'info' | 'submenu' | 'checkmark' | 'detail';

export interface DrawerItemProps {
  title: string;
  icon?: ReactNode;
  selected?: boolean;
  disabled?: boolean;
  level?: 0 | 1 | 2;
  trailing?: DrawerTrailing;
  onClick?: () => void;
  children?: ReactNode;
  className?: string;
  style?: CSSProperties;
}

export function Drawer({ variant = 'fullscreen', open, defaultOpen, onChange, side = 'left', maskClosable = true, header, footer, search, children, className, style }: DrawerProps) {
  const [query, setQuery] = useState('');
  // 备注: 弹出模式受控/非受控一对，不传 open/defaultOpen 时静态渲染
  const overlayMode = open !== undefined || defaultOpen !== undefined;
  const [innerOpen, setInnerOpen] = useState(defaultOpen ?? false);
  const isOpen = open ?? innerOpen;
  // 退出保留挂载（仅弹出模式）：关闭后先播 400ms 滑出+遮罩淡出再卸载；
  // 退出中重开取消卸载计时。静态侧边栏不受影响。
  const [rendered, setRendered] = useState(overlayMode && isOpen);
  const exiting = overlayMode && rendered && !isOpen;
  useEffect(() => {
    if (!overlayMode) return;
    if (isOpen) {
      setRendered(true);
      return;
    }
    if (!rendered) return;
    const timer = setTimeout(
      () => setRendered(false),
      prefersReducedMotion() ? 0 : DRAWER_EXIT_MS,
    );
    return () => clearTimeout(timer);
    // rendered 只作门闩，不参与依赖重跑。
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [overlayMode, isOpen]);
  const close = () => {
    if (!isOpen) return;
    if (open === undefined) setInnerOpen(false);
    onChange?.(false);
  };
  useEffect(() => {
    if (!overlayMode || !isOpen) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") close();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });
  // 备注: 提供占位符或回调时渲染搜索区域
  const showSearch = search !== undefined;
  const rootClass = ['ad-drawer', `ad-drawer--${variant}`, className].filter(Boolean).join(' ');
  const inner = (
    <>
      {header ? <div className="ad-drawer__header">{header}</div> : null}
      {showSearch ? (
        <div className="ad-drawer__search">
          <input
            className="ad-drawer__search-input"
            type="search"
            value={query}
            placeholder={search?.placeholder ?? '搜索'}
            onChange={(event) => {
              setQuery(event.target.value);
              search?.onChange?.(event.target.value);
            }}
          />
        </div>
      ) : null}
      <div className="ad-drawer__body">{children}</div>
      {footer ? <div className="ad-drawer__footer">{footer}</div> : null}
    </>
  );
  if (!overlayMode) return <aside className={rootClass} style={style}>{inner}</aside>;
  if (!rendered) return null;
  return createPortal(
    <div className={`ad-drawer-overlay${exiting ? " ad-drawer-overlay--closed" : ""}`}>
      <div className="ad-drawer__mask" onClick={() => maskClosable && close()} />
      <aside className={`${rootClass} ad-drawer--overlay ad-drawer--side-${side}`} style={style}>{inner}</aside>
    </div>,
    document.body,
  );
}

export function DrawerSection({ title, children, className, style }: DrawerSectionProps) {
  const rootClass = ['ad-drawer-section', className].filter(Boolean).join(' ');
  return (
    <div className={rootClass} style={style}>
      {title ? <div className="ad-drawer-section__title">{title}</div> : null}
      <div className="ad-drawer-section__list">{children}</div>
    </div>
  );
}

export function DrawerItem({
  title,
  icon,
  selected = false,
  disabled = false,
  level = 0,
  trailing,
  onClick,
  children,
  className,
  style,
}: DrawerItemProps) {
  const [expanded, setExpanded] = useState(true);
  const [toggleOn, setToggleOn] = useState(false);
  const hasChildren = children != null;
  const wrapClass = ['ad-drawer-item-wrap', className].filter(Boolean).join(' ');
  const rowClass = [
    'ad-drawer-item',
    `ad-drawer-item--level-${level}`,
    selected ? 'is-selected' : '',
    disabled ? 'is-disabled' : '',
  ]
    .filter(Boolean)
    .join(' ');
  const handleClick = () => {
    if (disabled) return;
    if (hasChildren) setExpanded((prev) => !prev);
    onClick?.();
  };
  return (
    <div className={wrapClass} style={style}>
      <div
        className={rowClass}
        onClick={handleClick}
      >
        {icon ? <span className="ad-drawer-item__icon">{icon}</span> : null}
        <span className="ad-drawer-item__title">{title}</span>
        {trailing === 'toggle' ? (
          <button
            type="button"
            className={`ad-drawer-switch${toggleOn ? ' is-on' : ''}`}
            disabled={disabled}
            onClick={(event) => {
              event.stopPropagation();
              setToggleOn((prev) => !prev);
            }}
          >
            <span className="ad-drawer-switch__track">
              <span className="ad-drawer-switch__knob" />
            </span>
          </button>
        ) : null}
        {trailing === 'symbol' ? <span className="ad-drawer-item__trailing">◆</span> : null}
        {trailing === 'info' ? <span className="ad-drawer-item__trailing">ⓘ</span> : null}
        {trailing === 'checkmark' ? <span className="ad-drawer-item__trailing">✓</span> : null}
        {trailing === 'detail' ? <span className="ad-drawer-item__trailing">›</span> : null}
        {trailing === 'submenu' || hasChildren ? (
          <span className={`ad-drawer-item__trailing ad-drawer-item__chevron${expanded ? ' is-open' : ''}`}>›</span>
        ) : null}
      </div>
      {hasChildren && expanded ? <div className="ad-drawer-item__sub">{children}</div> : null}
    </div>
  );
}
