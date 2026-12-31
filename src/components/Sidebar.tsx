import { useState } from 'react';
import type { CSSProperties, ReactNode } from 'react';
// 备注: 无 kit 源码；侧边栏宽 260，头部 54，行高 44，选中底色 --ad-sidebar-selection，图标色 --ad-sidebar-icon
import './Sidebar.css';

export interface SidebarProps {
  /** 形态：kit BG Fullscreen / Floating Window。默认 fullscreen。 */
  variant?: "fullscreen" | "floating";
  header?: ReactNode;
  footer?: ReactNode;
  /** 搜索区：占位文字与 onChange(value)；不传不渲染。 */
  search?: { placeholder?: string; onChange?: (value: string) => void };
  children?: ReactNode;
  className?: string;
  style?: CSSProperties;
}

export interface SidebarSectionProps {
  title?: string;
  children?: ReactNode;
  className?: string;
  style?: CSSProperties;
}

export type SidebarTrailing = 'toggle' | 'symbol' | 'info' | 'submenu' | 'checkmark' | 'detail';

export interface SidebarItemProps {
  title: string;
  icon?: ReactNode;
  selected?: boolean;
  disabled?: boolean;
  level?: 0 | 1 | 2;
  trailing?: SidebarTrailing;
  onClick?: () => void;
  children?: ReactNode;
  className?: string;
  style?: CSSProperties;
}

export function Sidebar({ variant = 'fullscreen', header, footer, search, children, className, style }: SidebarProps) {
  const [query, setQuery] = useState('');
  // 备注: 提供占位符或回调时渲染搜索区域
  const showSearch = search !== undefined;
  const rootClass = ['ad-sidebar', `ad-sidebar--${variant}`, className].filter(Boolean).join(' ');
  return (
    <aside className={rootClass} style={style}>
      {header ? <div className="ad-sidebar__header">{header}</div> : null}
      {showSearch ? (
        <div className="ad-sidebar__search">
          <input
            className="ad-sidebar__search-input"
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
      <div className="ad-sidebar__body">{children}</div>
      {footer ? <div className="ad-sidebar__footer">{footer}</div> : null}
    </aside>
  );
}

export function SidebarSection({ title, children, className, style }: SidebarSectionProps) {
  const rootClass = ['ad-sidebar-section', className].filter(Boolean).join(' ');
  return (
    <div className={rootClass} style={style}>
      {title ? <div className="ad-sidebar-section__title">{title}</div> : null}
      <div className="ad-sidebar-section__list">{children}</div>
    </div>
  );
}

export function SidebarItem({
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
}: SidebarItemProps) {
  const [expanded, setExpanded] = useState(true);
  const [toggleOn, setToggleOn] = useState(false);
  const hasChildren = children != null;
  const wrapClass = ['ad-sidebar-item-wrap', className].filter(Boolean).join(' ');
  const rowClass = [
    'ad-sidebar-item',
    `ad-sidebar-item--level-${level}`,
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
        {icon ? <span className="ad-sidebar-item__icon">{icon}</span> : null}
        <span className="ad-sidebar-item__title">{title}</span>
        {trailing === 'toggle' ? (
          <button
            type="button"
            className={`ad-sidebar-switch${toggleOn ? ' is-on' : ''}`}
            disabled={disabled}
            onClick={(event) => {
              event.stopPropagation();
              setToggleOn((prev) => !prev);
            }}
          >
            <span className="ad-sidebar-switch__track">
              <span className="ad-sidebar-switch__knob" />
            </span>
          </button>
        ) : null}
        {trailing === 'symbol' ? <span className="ad-sidebar-item__trailing">◆</span> : null}
        {trailing === 'info' ? <span className="ad-sidebar-item__trailing">ⓘ</span> : null}
        {trailing === 'checkmark' ? <span className="ad-sidebar-item__trailing">✓</span> : null}
        {trailing === 'detail' ? <span className="ad-sidebar-item__trailing">›</span> : null}
        {trailing === 'submenu' || hasChildren ? (
          <span className={`ad-sidebar-item__trailing ad-sidebar-item__chevron${expanded ? ' is-open' : ''}`}>›</span>
        ) : null}
      </div>
      {hasChildren && expanded ? <div className="ad-sidebar-item__sub">{children}</div> : null}
    </div>
  );
}
