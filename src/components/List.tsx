/**
List / ListGroup / ListItem — iOS 26 设置风格列表组件，支持行级右滑/左滑操作（trailing swipe actions）。

分组模式：灰底 + 圆角白色卡片（左右内缩 16px）；平铺模式：通栏行 + 1px 内容缩进分隔线。
*/
import { isValidElement, useCallback, useEffect, useRef, useState } from "react";
import type {
CSSProperties,
MouseEvent as ReactMouseEvent,
PointerEvent as ReactPointerEvent,
ReactNode,
} from "react";
import "./List.css";

/** 列表视觉变体。 */
export type ListStyle = "grouped" | "insetGrouped" | "plain";

/** List 组件参数。 */
export interface ListProps {
/* 外观变体："grouped" / "insetGrouped" 为分组卡片，"plain" 为通栏平铺。 */
variant?: ListStyle;
/* 子节点（ListGroup 或 ListItem）。 */
children?: ReactNode;
/* 根节点附加类名。 */
className?: string;
}

/** iOS 风格列表容器，配合 ListGroup 与 ListItem 使用。 */
export function List({ variant = "grouped", children, className }: ListProps) {
const classes = ["ad-list", `ad-list--${variant}`, className]
.filter(Boolean)
.join(" ");
return <div className={classes}>{children}</div>;
}

/** ListGroup 组件参数。 */
export interface ListGroupProps {
/* 分组顶部说明文本（17px Secondary）。 */
header?: ReactNode;
/* 分组底部说明文本（13px Secondary）。 */
footer?: ReactNode;
/* 卡片内部的行节点。 */
children?: ReactNode;
/* 根节点附加类名。 */
className?: string;
}

/** 分组卡片，带可选的 header 与 footer。 */
export function ListGroup({
header,
footer,
children,
className,
}: ListGroupProps) {
const classes = ["ad-list-group", className].filter(Boolean).join(" ");
return (
<section className={classes}>
{header != null && <div className="ad-list-group__header">{header}</div>}
<div className="ad-list-group__card">{children}</div>
{footer != null && <div className="ad-list-group__footer">{footer}</div>}
</section>
);
}

/** 行尾辅助图标类型。 */
export type ListItemAccessory = "chevron" | "checkmark" | "detail" | "none";

/** 行布局变体。 */
export type ListItemVariant = "value" | "button";

/** 滑动操作项配置（仅尾侧 revealed 按钮）。 */
export interface ListItemSwipeAction {
/* 操作文案。 */
label: string;
/* 可选图标，渲染在文案上方。 */
icon?: ReactNode;
/* 是否为破坏性操作；iOS 滑动删除例外：使用 --ad-red 实色背景 + 白色文字。 */
destructive?: boolean;
/* 点击或触发全滑时回调。 */
onClick: () => void;
}

/** 行首图标：节点，或带背景色的配置对象（iconBackground 已删除并入此处）。 */
export type ListItemIcon =
  | ReactNode
  | { content: ReactNode; background?: string };

/** 滑动操作组：actions 操作数组，fullSwipe 是否允许全滑触发。 */
export interface ListItemSwipe {
  actions: ListItemSwipeAction[];
  fullSwipe?: boolean;
}

/**
ListItem 组件参数（12 个 prop 上限）。

旧 prop 删除清单：iconBackground 并入 icon 配置对象；height 删除（副标题决定 tall）；
swipeActions/fullSwipe 并入 swipe 对象。value 与 trailing 保持独立，不合并。
*/
export interface ListItemProps {
  /* 主标题。 */
  title: ReactNode;
  /* 副标题（传入时使用 tall 高度）。 */
  subtitle?: ReactNode;
  /* 右侧值文本。 */
  value?: ReactNode;
  /* 左侧图标（29×29 圆角方块），或 { content, background } 配置对象。 */
  icon?: ListItemIcon;
  /* 尾侧辅助指示图标。 */
  accessory?: ListItemAccessory;
  /* 自定义尾侧内容（位于 accessory 之前）。 */
  trailing?: ReactNode;
  /* 外观布局："value" 常规行，"button" 居中操作按钮行。 */
  variant?: ListItemVariant;
  /* 破坏性文字高亮（红色文字）。 */
  destructive?: boolean;
  /* 禁用状态，同时禁止点击与滑动。 */
  disabled?: boolean;
  /* 整行点击回调。 */
  onClick?: () => void;
  /* 根节点附加类名。 */
  className?: string;
  /* 尾侧滑动操作组。 */
  swipe?: ListItemSwipe;
}

/* 模块级单例注册表：无需外部 Provider，全局保证同时最多仅有一行处于展开状态。 */
let activeSwipeClose: (() => void) | null = null;

function claimSwipeRow(closeSelf: () => void) {
if (activeSwipeClose && activeSwipeClose !== closeSelf) {
activeSwipeClose();
}
activeSwipeClose = closeSelf;
}

function releaseSwipeRow(closeSelf: () => void) {
if (activeSwipeClose === closeSelf) {
activeSwipeClose = null;
}
}

/* 滑动手势物理参数 */
const SWIPE_LOCK_PX = 8; // 8px 后锁定水平/垂直方向，避免劫持纵向滚动
const SWIPE_CLICK_GUARD_PX = 4; // 超过 4px 位移则视为拖拽，拦截本次 click
const SWIPE_VELOCITY_THRESHOLD = 0.3; // 快速轻扫判定阈值（px/ms）
const SWIPE_ACTION_FALLBACK_WIDTH = 74; // 单按钮兜底宽度（>=44px 触控热区）
const SWIPE_RUBBER_FACTOR = 0.25; // 非全滑越界阻尼系数
const SWIPE_PAUSE_RESET_MS = 80; // 停顿超过 80ms 松手，速度清零（豆包物理）
const SWIPE_EXIT_MS = 280; // 全滑退出动画时长，与 List.css transition 0.28s 一致
const SWIPE_CLICK_GUARD_CLEAR_MS = 350; // didSwipe 拦截标记的存活上限：click 没来也自动清，不吞下一次真点击
/* 全滑阈值：min(65% 行宽, 操作区宽 + 84)，且至少超出操作区 24（豆包物理）。 */
function fullSwipeThreshold(actionsWidth: number, rowWidth: number): number {
  return Math.max(actionsWidth + 24, Math.min(rowWidth * 0.65, actionsWidth + 84));
}

type GestureLock = "pending" | "horizontal" | "vertical";

interface SwipeGestureState {
pointerId: number;
startX: number;
startY: number;
startOffset: number;
currentOffset: number;
lastX: number;
lastTime: number;
velocity: number;
lock: GestureLock;
rowWidth: number;
actionsWidth: number;
moved: boolean;
armed: boolean;
}

interface UseSwipeRowOptions {
enabled: boolean;
actionsCount: number;
fullSwipe: boolean;
onFullSwipe?: () => void;
}

/** 内部滑动手势 Hook（不对外导出）。 */
function useSwipeRow({
enabled,
actionsCount,
fullSwipe,
onFullSwipe,
}: UseSwipeRowOptions) {
const [offsetX, setOffsetX] = useState(0);
const [dragging, setDragging] = useState(false);
const [isOpen, setIsOpen] = useState(false);
const [fullSwipeArmed, setFullSwipeArmed] = useState(false);
const [exiting, setExiting] = useState(false);

const containerRef = useRef<HTMLDivElement | null>(null);
const actionsRef = useRef<HTMLDivElement | null>(null);
const gestureRef = useRef<SwipeGestureState | null>(null);
const didSwipeRef = useRef(false);
const fullSwipeCbRef = useRef(onFullSwipe);
const baseActionsWidthRef = useRef(actionsCount * SWIPE_ACTION_FALLBACK_WIDTH);
const exitTimerRef = useRef<number | null>(null);
const didSwipeTimerRef = useRef<number | null>(null);

fullSwipeCbRef.current = onFullSwipe;

const closeSelf = useCallback(() => {
setExiting(false);
setOffsetX(0);
setDragging(false);
setIsOpen(false);
setFullSwipeArmed(false);
releaseSwipeRow(closeSelf);
}, []);

const openTo = useCallback(
(width: number) => {
setOffsetX(-width);
setDragging(false);
setIsOpen(true);
setFullSwipeArmed(false);
claimSwipeRow(closeSelf);
},
[closeSelf]
);

// 禁用或操作项清空时立即收起
useEffect(() => {
if (!enabled) {
gestureRef.current = null;
didSwipeRef.current = false;
if (didSwipeTimerRef.current !== null) window.clearTimeout(didSwipeTimerRef.current);
didSwipeTimerRef.current = null;
closeSelf();
}
}, [enabled, closeSelf]);

// 卸载时清理全局注册表引用
useEffect(() => {
return () => {
releaseSwipeRow(closeSelf);
if (exitTimerRef.current !== null) window.clearTimeout(exitTimerRef.current);
if (didSwipeTimerRef.current !== null) window.clearTimeout(didSwipeTimerRef.current);
};
}, [closeSelf]);

// 手势处理（集成重写：员工段中段被截取吃掉，保留其 API/CSS 与物理参数）
const onPointerDown = useCallback(
(event: ReactPointerEvent<HTMLDivElement>) => {
if (!enabled) return;
/* 新一次按下即清掉上轮残留的 didSwipe 拦截标记（上轮 click 可能没派发，
   如松手在行外），避免吞掉这次的真点击。 */
didSwipeRef.current = false;
if (didSwipeTimerRef.current !== null) window.clearTimeout(didSwipeTimerRef.current);
didSwipeTimerRef.current = null;
if (event.pointerType === "mouse" && event.button !== 0) return;
const rowWidth = containerRef.current?.clientWidth ?? 0;
const actionsWidth = actionsRef.current?.scrollWidth || actionsCount * SWIPE_ACTION_FALLBACK_WIDTH;
baseActionsWidthRef.current = actionsWidth;
gestureRef.current = {
pointerId: event.pointerId, startX: event.clientX, startY: event.clientY,
startOffset: offsetX, currentOffset: offsetX, lastX: event.clientX,
lastTime: performance.now(), velocity: 0, lock: "pending",
rowWidth, actionsWidth, moved: false, armed: false,
};
},
[enabled, actionsCount, offsetX]
);

const onPointerMove = useCallback(
(event: ReactPointerEvent<HTMLDivElement>) => {
const g = gestureRef.current;
if (!g || g.pointerId !== event.pointerId || g.lock === "vertical") return;
const dx = event.clientX - g.startX;
const dy = event.clientY - g.startY;
if (g.lock === "pending") {
if (Math.abs(dx) < SWIPE_LOCK_PX && Math.abs(dy) < SWIPE_LOCK_PX) return;
g.lock = Math.abs(dx) > Math.abs(dy) ? "horizontal" : "vertical";
if (g.lock === "vertical") return;
event.currentTarget.setPointerCapture(event.pointerId);
setDragging(true);
claimSwipeRow(closeSelf);
}
const now = performance.now();
if (now > g.lastTime) {
const instant = (event.clientX - g.lastX) / (now - g.lastTime);
/* 速度指数平滑：0.6 旧值 + 0.4 瞬时值（豆包物理）。 */
g.velocity = g.velocity === 0 ? instant : g.velocity * 0.6 + instant * 0.4;
}
g.lastX = event.clientX; g.lastTime = now;
let next = g.startOffset + dx;
const limit = fullSwipe ? -g.rowWidth : -g.actionsWidth;
if (next < limit) next = limit + (next - limit) * SWIPE_RUBBER_FACTOR;
if (next > 0) next = next * SWIPE_RUBBER_FACTOR;
g.currentOffset = next;
g.moved = Math.abs(dx) > SWIPE_CLICK_GUARD_PX;
g.armed = fullSwipe && -next > fullSwipeThreshold(g.actionsWidth, g.rowWidth);
setFullSwipeArmed(g.armed);
setOffsetX(next);
},
[fullSwipe, closeSelf]
);

const settle = useCallback(
(event: ReactPointerEvent<HTMLDivElement>, cancelled: boolean) => {
const g = gestureRef.current;
if (!g || g.pointerId !== event.pointerId) return;
gestureRef.current = null;
setDragging(false);
setFullSwipeArmed(false);
if (g.moved) {
didSwipeRef.current = true;
/* 兜底清理：紧随的 click 会先消费标记；若 click 没来，超时自动清。 */
if (didSwipeTimerRef.current !== null) window.clearTimeout(didSwipeTimerRef.current);
didSwipeTimerRef.current = window.setTimeout(() => {
didSwipeTimerRef.current = null;
didSwipeRef.current = false;
}, SWIPE_CLICK_GUARD_CLEAR_MS);
}
/* 停顿超过 80ms 再松手，速度视为 0（豆包物理）。 */
const velocity = performance.now() - g.lastTime > SWIPE_PAUSE_RESET_MS ? 0 : g.velocity;
if (!cancelled && g.armed) {
/* 全滑：先播退出动画，reset 定时器到点复位后才回调（豆包物理）。 */
setExiting(true);
setOffsetX(-Math.max(g.rowWidth, g.actionsWidth, 1));
if (exitTimerRef.current !== null) window.clearTimeout(exitTimerRef.current);
exitTimerRef.current = window.setTimeout(() => {
exitTimerRef.current = null;
closeSelf();
fullSwipeCbRef.current?.();
}, SWIPE_EXIT_MS);
return;
}
/* 右滑轻扫（正速度）直接关闭已展开行（豆包物理）。 */
if (!cancelled && velocity > SWIPE_VELOCITY_THRESHOLD) {
closeSelf();
return;
}
const shouldOpen = !cancelled && (velocity < -SWIPE_VELOCITY_THRESHOLD || -g.currentOffset > g.actionsWidth / 2);
if (shouldOpen) openTo(g.actionsWidth);
else closeSelf();
},
[closeSelf, openTo]
);

const onPointerUp = useCallback(
(event: ReactPointerEvent<HTMLDivElement>) => settle(event, false),
[settle]
);

const onPointerCancel = useCallback(
(event: ReactPointerEvent<HTMLDivElement>) => settle(event, true),
[settle]
);

const onLostPointerCapture = useCallback(
(event: ReactPointerEvent<HTMLDivElement>) => settle(event, true),
[settle]
);

// 点击已展开行或刚刚发生拖拽时，拦截业务 onClick 并收起行
const onClickCapture = useCallback(
(event: ReactMouseEvent<HTMLDivElement>) => {
if (didSwipeRef.current) {
didSwipeRef.current = false;
if (didSwipeTimerRef.current !== null) window.clearTimeout(didSwipeTimerRef.current);
didSwipeTimerRef.current = null;
event.preventDefault();
event.stopPropagation();
return;
}
if (isOpen) {
event.preventDefault();
event.stopPropagation();
closeSelf();
}
},
[closeSelf, isOpen]
);

return {
containerRef,
actionsRef,
offsetX,
dragging,
isOpen,
fullSwipeArmed,
exiting,
baseActionsWidth: baseActionsWidthRef.current,
closeSelf,
onPointerDown,
onPointerMove,
onPointerUp,
onPointerCancel,
onLostPointerCapture,
onClickCapture,
};
}

function ChevronIcon() {
return (
<svg
className="ad-list-item__accessory-icon"
width="8"
height="14"
viewBox="0 0 8 14"
fill="none"
>
<path
d="M1.5 1.5 6.5 7l-5 5.5"
stroke="currentColor"
strokeWidth="2"
strokeLinecap="round"
strokeLinejoin="round"
/>
</svg>
);
}

function CheckmarkIcon() {
return (
<svg
className="ad-list-item__accessory-icon ad-list-item__accessory-icon--check"
width="17"
height="13"
viewBox="0 0 17 13"
fill="none"
>
<path
d="M1.5 7.5 6 12 15.5 1.5"
stroke="currentColor"
strokeWidth="2.2"
strokeLinecap="round"
strokeLinejoin="round"
/>
</svg>
);
}

function DetailIcon() {
return (
<svg
className="ad-list-item__accessory-icon ad-list-item__accessory-icon--detail"
width="22"
height="22"
viewBox="0 0 22 22"
fill="none"
>
<circle cx="11" cy="11" r="10" stroke="currentColor" strokeWidth="1.4" />
<circle cx="11" cy="6.6" r="1.3" fill="currentColor" />
<path
d="M11 10v5.4"
stroke="currentColor"
strokeWidth="1.8"
strokeLinecap="round"
/>
</svg>
);
}

/** 列表中的单行组件。 */
export function ListItem({
title,
subtitle,
value,
icon,
accessory = "none",
trailing,
variant = "value",
destructive = false,
disabled = false,
onClick,
className,
swipe: swipeConfig,
}: ListItemProps) {
const resolvedHeight = subtitle != null ? "tall" : "regular";
const interactive = onClick != null && !disabled;
const actions = swipeConfig?.actions ?? [];
const fullSwipe = swipeConfig?.fullSwipe ?? false;
/* icon 配置对象拆解：{ content, background }，普通节点直接用。 */
const iconNode =
icon != null && typeof icon === "object" && !Array.isArray(icon) && !isValidElement(icon) && "content" in icon
? (icon as { content: ReactNode; background?: string })
: null;
const iconContent = iconNode ? iconNode.content : (icon as ReactNode);
const hasSwipe = !disabled && actions.length > 0;

// 全滑目标：优先取 destructive 操作，否则取首项
const destructiveIndex = actions.findIndex((item) => item.destructive);
const fullSwipeIndex = hasSwipe
? destructiveIndex >= 0
? destructiveIndex
: 0
: -1;

// 找到最后一个非破坏性操作索引，用于着 tint 主色，其余非破坏性操作用 gray 区分
let lastNonDestructiveIndex = -1;
for (let i = actions.length - 1; i >= 0; i -= 1) {
if (!actions[i].destructive) {
lastNonDestructiveIndex = i;
break;
}
}

const swipe = useSwipeRow({
enabled: hasSwipe,
actionsCount: actions.length,
fullSwipe,
onFullSwipe:
fullSwipeIndex >= 0 ? () => actions[fullSwipeIndex]?.onClick() : undefined,
});

const rowClasses = [
"ad-list-item",
`ad-list-item--${variant}`,
`ad-list-item--${resolvedHeight}`,
iconContent != null ? "ad-list-item--has-icon" : null,
destructive ? "ad-list-item--destructive" : null,
disabled ? "ad-list-item--disabled" : null,
interactive ? "ad-list-item--interactive" : null,
!hasSwipe ? className : null,
]
.filter(Boolean)
.join(" ");

const iconStyle: CSSProperties | undefined =
iconNode?.background != null ? { background: iconNode.background } : undefined;

const rowNode = (
<div
className={rowClasses}
onClick={interactive ? onClick : undefined}
>
{variant === "button" ? (
<span className="ad-list-item__button-title">{title}</span>
) : (
<>
{iconContent != null && (
<span className="ad-list-item__icon" style={iconStyle}>
{iconContent}
</span>
)}
<span className="ad-list-item__text">
<span className="ad-list-item__title">{title}</span>
{subtitle != null && (
<span className="ad-list-item__subtitle">{subtitle}</span>
)}
</span>
{value != null && <span className="ad-list-item__value">{value}</span>}
{trailing != null && (
<span
className="ad-list-item__trailing"
onClick={(event) => event.stopPropagation()}
>
{trailing}
</span>
)}
{accessory === "chevron" && (
<span className="ad-list-item__accessory">
<ChevronIcon />
</span>
)}
{accessory === "checkmark" && (
<span className="ad-list-item__accessory">
<CheckmarkIcon />
</span>
)}
{accessory === "detail" && (
<span className="ad-list-item__accessory">
<DetailIcon />
</span>
)}
</>
)}
</div>
);

// 未启用滑动或处于禁用态时，直接渲染原始行节点
if (!hasSwipe) {
return rowNode;
}

const isRevealed = swipe.dragging || swipe.offsetX < 0 || swipe.isOpen;
const revealedWidth = Math.max(
swipe.baseActionsWidth,
Math.ceil(-swipe.offsetX)
);
const actionsStyle: CSSProperties = {
visibility: isRevealed ? "visible" : "hidden",
inlineSize: isRevealed ? revealedWidth : undefined,
};
const contentStyle: CSSProperties = {
transform: `translate3d(${swipe.offsetX}px, 0, 0)`,
};
const contentClasses = [
"ad-list-item-swipe__content",
swipe.dragging ? "ad-list-item-swipe__content--dragging" : null,
swipe.exiting ? "ad-list-item-swipe__content--exiting" : null,
]
.filter(Boolean)
.join(" ");

return (
<div
ref={swipe.containerRef}
className={["ad-list-item-swipe", className].filter(Boolean).join(" ")}
>
<div
ref={swipe.actionsRef}
className="ad-list-item-swipe__actions"
style={actionsStyle}
>
{actions.map((action, index) => {
const isArmed = swipe.fullSwipeArmed && index === fullSwipeIndex;
const isHidden = swipe.fullSwipeArmed && index !== fullSwipeIndex;
const toneClass = action.destructive
? "ad-list-item-swipe__action--destructive"
: index === lastNonDestructiveIndex
? "ad-list-item-swipe__action--primary"
: "ad-list-item-swipe__action--secondary";
const actionClasses = [
"ad-list-item-swipe__action",
toneClass,
isArmed ? "ad-list-item-swipe__action--armed" : null,
isHidden ? "ad-list-item-swipe__action--hidden" : null,
]
.filter(Boolean)
.join(" ");
return (
<button
key={index}
type="button"
className={actionClasses}
onClick={() => { swipe.closeSelf(); action.onClick(); }}
>
{action.icon != null && (
<span className="ad-list-item-swipe__action-icon">{action.icon}</span>
)}
<span className="ad-list-item-swipe__action-label">{action.label}</span>
</button>
);
})}
</div>
<div
className={contentClasses}
style={contentStyle}
onPointerDown={swipe.onPointerDown}
onPointerMove={swipe.onPointerMove}
onPointerUp={swipe.onPointerUp}
onPointerCancel={swipe.onPointerCancel}
onLostPointerCapture={swipe.onLostPointerCapture}
onClickCapture={swipe.onClickCapture}
>
{rowNode}
</div>
</div>
);
}
