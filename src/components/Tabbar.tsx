/** Tabbar 底部标签栏：玻璃胶囊，角标走 Badge。 */
/**
 * Tabbar — iOS 27 浮动 Liquid Glass 标签栏。
 * 玻璃胶囊距屏边 21、高 62、全圆角；标签高 54、选中内嵌胶囊半径 27。
 * 可选独立圆形搜索按钮在胶囊右侧。图标由调用方传 ReactNode（通常 26pt SVG），
 * 只有搜索放大镜内置。标签可纯图标（kit Tab - Symbol）或纯文字（kit Tab - Label）。
 */
import { useState, type CSSProperties, type ReactNode } from "react";
import "./Tabbar.css";

/** Tabbar 的一个标签；label 与 icon 至少传一个。 */
export interface TabItem {
  /** 图标下方 10pt 标签文字；纯图标标签可不传。 */
  label?: string;
  /** 图标节点（SVG），未选中时显示；纯文字标签可不传。 */
  icon?: ReactNode;
  /** 选中时显示的实心图标，不传沿用 icon。 */
  iconSelected?: ReactNode;
  /** 角标：红色胶囊里的数字或短字符串。 */
  badge?: string | number;
}

/** TabItem 别名。 */
export type TabbarLink = TabItem;

/** Tabbar 属性。 */
export interface TabbarProps {
  /** 2–5 个标签（kit Tabs 2/3/4/5）。 */
  tabs: TabItem[];
  /** 选中标签下标（受控）；searchSelected 时视觉上忽略。 */
  value?: number;
  /** 非受控初始选中下标，默认 0。 */
  defaultValue?: number;
  /** 点击回调，参数为标签下标。 */
  onChange?: (index: number) => void;
  /** 在胶囊右侧渲染独立圆形玻璃搜索按钮（kit Tabs - Search）。 */
  separateSearch?: boolean;
  /** 独立搜索按钮点击回调。 */
  onSearch?: () => void;
  /** 独立搜索按钮是否为当前目的地（kit Search Selected）。 */
  searchSelected?: boolean;
  /** 收起形态：胶囊只剩选中标签，图标与文字并排（kit 选中标签 200×54 宽胶囊）。 */
  minimized?: boolean;
  /** 附加 className，落在根元素。 */
  className?: string;
  /** 附加内联样式，落在根元素。 */
  style?: CSSProperties;
}

/** 内置搜索放大镜，按 SF Symbol magnifyingglass 绘制。 */
function SearchIcon(): ReactNode {
  return (
    <svg
      width="20"
      height="20"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.4"
      strokeLinecap="round"
    >
      <circle cx="10.5" cy="10.5" r="6.5" />
      <path d="m15.5 15.5 5 5" />
    </svg>
  );
}

/** iOS 27 浮动玻璃标签栏；自带边距与底部安全区间距。 */
export function Tabbar({
  tabs,
  value: valueProp,
  defaultValue = 0,
  onChange,
  separateSearch = false,
  onSearch,
  searchSelected = false,
  minimized = false,
  className,
  style,
}: TabbarProps): ReactNode {
  // 备注: 受控/非受控一对，不传 value 时内部状态切换
  const [innerValue, setInnerValue] = useState(defaultValue);
  const value = valueProp ?? innerValue;
  const select = (index: number) => {
    if (valueProp === undefined) setInnerValue(index);
    onChange?.(index);
  };
  const visibleTabs = minimized
    ? tabs
        .map((tab, index) => ({ tab, index }))
        .filter(({ index }) => index === value)
    : tabs.map((tab, index) => ({ tab, index }));

  return (
    <div
      className={`ad-tabbar${minimized ? " ad-tabbar-minimized" : ""}${
        className ? ` ${className}` : ""
      }`}
      style={style}
    >
      <nav className="ad-tabbar-capsule ad-glass">
        {visibleTabs.map(({ tab, index }) => {
          const selected = index === value && !searchSelected;
          const hasIcon = tab.icon != null || tab.iconSelected != null;
          const badge =
            tab.badge != null && tab.badge !== "" ? (
              <span className="ad-tabbar-badge">{tab.badge}</span>
            ) : null;
          return (
            <button
              key={index}
              type="button"
              className={`ad-tabbar-tab${selected ? " ad-tabbar-tab-selected" : ""}${
                tab.label == null ? " ad-tabbar-tab-icon-only" : ""
              }${tab.icon == null && tab.iconSelected == null ? " ad-tabbar-tab-label-only" : ""}`}
              onClick={() => select(index)}
            >
              <span className="ad-tabbar-pill">
                {hasIcon && (
                  <span className="ad-tabbar-icon">
                    {selected && tab.iconSelected ? tab.iconSelected : tab.icon}
                    {badge}
                  </span>
                )}
                {tab.label != null &&
                  (hasIcon || badge == null ? (
                    <span className="ad-tabbar-label">{tab.label}</span>
                  ) : (
                    /* 纯文字标签没有图标可挂角标：角标锚在文字右上角，照样渲染。 */
                    <span className="ad-tabbar-label-wrap">
                      <span className="ad-tabbar-label">{tab.label}</span>
                      {badge}
                    </span>
                  ))}
              </span>
            </button>
          );
        })}
      </nav>
      {separateSearch && (
        <button
          type="button"
          className={`ad-tabbar-search ad-glass${
            searchSelected ? " ad-tabbar-search-selected" : ""
          }`}
          onClick={onSearch}
        >
          <span className="ad-tabbar-search-pill">
            <SearchIcon />
          </span>
        </button>
      )}
    </div>
  );
}
