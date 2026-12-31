import { useState } from 'react';
import type { CSSProperties, ReactNode } from 'react';
// 备注: 无 kit 源码；侧边栏宽 260，头部 54，行高 44，选中底色 --ad-panel-selection，图标色 --ad-panel-icon
import './Panel.css';

export interface PanelProps {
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

export interface PanelSectionProps {
  title?: string;
  children?: ReactNode;
  className?: string;
  style?: CSSProperties;
}

export type PanelTrailing = 'toggle' | 'symbol' | 'info' | 'submenu' | 'checkmark' | 'detail';

export interface PanelItemProps {
  title: string;
  icon?: ReactNode;
  selected?: boolean;
  disabled?: boolean;
  level?: 0 | 1 | 2;
  trailing?: PanelTrailing;
  onClick?: () => void;
  children?: ReactNode;
  className?: string;
  style?: CSSProperties;
}

export function Panel({ variant = 'fullscreen', header, footer, search, children, className, style }: PanelProps) {
  const [query, setQuery] = useState('');
  // 备注: 提供占位符或回调时渲染搜索区域
  const showSearch = search !== undefined;
  const rootClass = ['ad-panel', `ad-panel--${variant}`, className].filter(Boolean).join(' ');
  return (
    <aside className={rootClass} style={style}>
      {header ? <div className="ad-panel__header">{header}</div> : null}
      {showSearch ? (
        <div className="ad-panel__search">
          <input
            className="ad-panel__search-input"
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
      <div className="ad-panel__body">{children}</div>
      {footer ? <div className="ad-panel__footer">{footer}</div> : null}
    </aside>
  );
}

export function PanelSection({ title, children, className, style }: PanelSectionProps) {
  const rootClass = ['ad-panel-section', className].filter(Boolean).join(' ');
  return (
    <div className={rootClass} style={style}>
      {title ? <div className="ad-panel-section__title">{title}</div> : null}
      <div className="ad-panel-section__list">{children}</div>
    </div>
  );
}

export function PanelItem({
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
}: PanelItemProps) {
  const [expanded, setExpanded] = useState(true);
  const [toggleOn, setToggleOn] = useState(false);
  const hasChildren = children != null;
  const wrapClass = ['ad-panel-item-wrap', className].filter(Boolean).join(' ');
  const rowClass = [
    'ad-panel-item',
    `ad-panel-item--level-${level}`,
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
        {icon ? <span className="ad-panel-item__icon">{icon}</span> : null}
        <span className="ad-panel-item__title">{title}</span>
        {trailing === 'toggle' ? (
          <button
            type="button"
            className={`ad-panel-switch${toggleOn ? ' is-on' : ''}`}
            disabled={disabled}
            onClick={(event) => {
              event.stopPropagation();
              setToggleOn((prev) => !prev);
            }}
          >
            <span className="ad-panel-switch__track">
              <span className="ad-panel-switch__knob" />
            </span>
          </button>
        ) : null}
        {trailing === 'symbol' ? <span className="ad-panel-item__trailing">◆</span> : null}
        {trailing === 'info' ? <span className="ad-panel-item__trailing">ⓘ</span> : null}
        {trailing === 'checkmark' ? <span className="ad-panel-item__trailing">✓</span> : null}
        {trailing === 'detail' ? <span className="ad-panel-item__trailing">›</span> : null}
        {trailing === 'submenu' || hasChildren ? (
          <span className={`ad-panel-item__trailing ad-panel-item__chevron${expanded ? ' is-open' : ''}`}>›</span>
        ) : null}
      </div>
      {hasChildren && expanded ? <div className="ad-panel-item__sub">{children}</div> : null}
    </div>
  );
}
